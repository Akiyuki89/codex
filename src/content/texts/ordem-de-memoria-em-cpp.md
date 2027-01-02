> [!definicao]
>
> Para ganhar tempo, o compilador e o processador **mudam a ordem** das leituras e escritas, desde que a própria thread não perceba. Outra thread pode perceber. A **ordem de memória** é o que você escreve em uma operação [atômica](/conceitos/atomic-em-cpp) para dizer o que não pode ser trocado de lugar.

> [!analogia] A bandeirinha da caixa de correio
>
> Nas caixas de correio antigas há uma **bandeirinha**. O combinado: ponha a carta **e só então** levante a bandeira. O carteiro, ao ver a bandeira levantada, abre e encontra a carta. Se alguém levantar a bandeira primeiro, "porque dá no mesmo", ele abre uma **caixa vazia**. Para quem está dentro de casa, a ordem não fazia diferença. Para o carteiro, fazia toda.

```animacao
bandeirinha-do-correio-cpp
```

## Ver a ordem trocada

Duas threads. Cada uma escreve na sua variável e depois lê a da outra. Alguma das duas escreveu primeiro, então é impossível as **duas** lerem zero. Será?

```cpp trocado.cpp
#include <atomic>
#include <barrier>
#include <print>
#include <thread>

std::atomic<int> x, y;
int lidoA, lidoB;

template <std::memory_order Escrita, std::memory_order Leitura>
int impossiveis() {
  const int vezes = 200'000;
  int quantas = 0;
  std::barrier juntos(2);
  {
    std::jthread a([&] {
      for (int i = 0; i < vezes; ++i) {
        juntos.arrive_and_wait();
        x.store(1, Escrita);
        lidoA = y.load(Leitura);
        juntos.arrive_and_wait();
        juntos.arrive_and_wait();
      }
    });
    std::jthread b([&] {
      for (int i = 0; i < vezes; ++i) {
        juntos.arrive_and_wait();
        y.store(1, Escrita);
        lidoB = x.load(Leitura);
        juntos.arrive_and_wait();
        if (lidoA == 0 && lidoB == 0) ++quantas;       // as duas leram zero
        x = 0; y = 0;
        juntos.arrive_and_wait();
      }
    });
  }
  return quantas;
}

int main() {
  using enum std::memory_order;
  std::println("relaxed: aconteceu? {}", impossiveis<relaxed, relaxed>() > 0);
  std::println("seq_cst: aconteceu? {}", impossiveis<seq_cst, seq_cst>() > 0);
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra trocado.cpp -o trocado && ./trocado
```

```text saída
relaxed: aconteceu? true
seq_cst: aconteceu? false
```

O impossível aconteceu, ao menos uma vez em duzentas mil tentativas. O processador guardou a escrita em um **rascunho** e fez a leitura antes de passá-la a limpo. Cada thread, sozinha, não tinha como notar. Com `seq_cst`, essa troca é proibida.

Como depende de coincidência, pode ser que na sua máquina a primeira linha precise de mais tentativas.

## Carta e bandeira

O caso do dia a dia é o da bandeira. Ele tem um par próprio:

```cpp carta.cpp
#include <atomic>
#include <print>
#include <string>
#include <thread>

std::string carta;
std::atomic<bool> bandeira = false;

int main() {
  std::jthread remetente([] {
    carta = "Faísca, volte para jantar";
    bandeira.store(true, std::memory_order_release);       // "tudo acima já está feito"
  });
  std::jthread carteiro([] {
    while (!bandeira.load(std::memory_order_acquire)) {}   // "vejo tudo o que veio antes"
    std::println("{}", carta);
  });
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra carta.cpp -o carta && ./carta
```

```text saída
Faísca, volte para jantar
```

- **release**, na escrita: nada do que veio **antes** pode escorregar para depois.
- **acquire**, na leitura: nada do que vem **depois** pode escorregar para antes.

Quando o acquire lê o valor que o release escreveu, tudo o que o remetente fez antes fica visível para o carteiro. O nome dessa garantia é *happens-before*, "aconteceu antes". É ela que torna segura a leitura do texto, que não é atômico.

Um [mutex](/conceitos/mutex-lock-guard-e-scoped-lock-em-cpp) faz esse par sozinho: soltar a chave é um release, e pegá-la é um acquire.

## As opções

| Ordem | Garante | Uso típico |
| --- | --- | --- |
| `seq_cst` | Todas as threads veem uma única ordem de tudo. É o padrão | Tudo, até provar que pesa |
| `release` e `acquire` | O que veio antes da bandeira é visto por quem a viu | Publicar um dado, fila, trava |
| `acq_rel` | Os dois, em operações que leem e escrevem | `fetch_sub` do último dono |
| `relaxed` | Só que o número não se perde | Contador de estatística |

## Quando relaxed serve

Contar quantas balas foram disparadas em todas as threads. Ninguém usa esse número para concluir que **outro dado** está pronto:

```cpp contador.cpp
#include <atomic>
#include <print>
#include <thread>
#include <vector>

int main() {
  std::atomic<long> balas = 0;
  {
    std::vector<std::jthread> equipe;
    for (int t = 0; t < 4; ++t)
      equipe.emplace_back([&] { for (int i = 0; i < 100'000; ++i) balas.fetch_add(1, std::memory_order_relaxed); });
  }
  std::println("{}", balas.load());
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra contador.cpp -o contador && ./contador
```

```text saída
400000
```

Nenhuma soma se perde: a operação continua indivisível. O que se abriu mão foi da ordem em relação aos **outros** dados. A leitura final é segura porque as threads já terminaram.

## Por que isso assusta

O erro de ordem quase nunca aparece na máquina de quem programa. Os processadores Intel e AMD trocam pouca coisa de lugar; os ARM, dos celulares e dos Macs novos, trocam bem mais. Um código com `relaxed` no lugar errado passa meses funcionando e quebra no celular.

> [!atencao] A regra prática
>
> Escreva `bandeira = true` e `if (bandeira)`, sem citar ordem nenhuma, e você terá a mais segura. Só troque por acquire e release em um trecho que o profiler apontou, com alguém experiente lendo junto. Quase todo programa pode viver sem isso.
