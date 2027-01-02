> [!definicao]
>
> **Falso compartilhamento** acontece quando duas [threads](/conceitos/threads-com-jthread-em-cpp) escrevem em variáveis **diferentes** que moram na **mesma linha de cache**. Nenhum dado é dividido de verdade, mas os núcleos precisam passar o bloco de um para o outro a cada escrita.

> [!analogia] Dois aprendizes, um caderno
>
> Ana anota na página da esquerda. Beto, na da direita. Ninguém mexe na conta do outro. Só que o caderno é **um só**: para Beto escrever um risquinho, Ana precisa soltá-lo; para Ana escrever o próximo, Beto devolve. Os dois passam a tarde **empurrando o caderno**. O conserto custa pouco: um caderno para cada um.

```animacao
um-caderno-para-dois-cpp
```

## Por que isso acontece

Cada núcleo do processador tem o seu [cache](/conceitos/cache-da-cpu-e-localidade-em-cpp), e uma regra mantém todos de acordo: para **escrever** em uma linha de 64 bytes, o núcleo precisa tê-la **só para si**. Se outro núcleo tem uma cópia, ela é cancelada.

Dois contadores `long` ocupam 16 bytes e caem juntos em uma linha. A cada soma, a linha viaja.

## Ver a diferença

```cpp caderno.cpp
#include <algorithm>
#include <atomic>
#include <chrono>
#include <print>
#include <thread>
#include <vector>

struct Juntos { std::atomic<long> ana = 0, beto = 0; };

struct Separados {
  alignas(64) std::atomic<long> ana = 0;
  alignas(64) std::atomic<long> beto = 0;
};

template <class Caderno>
double umaVez() {
  Caderno c;
  auto anotar = [](std::atomic<long>& meu) {
    for (int i = 0; i < 5'000'000; ++i) meu.fetch_add(1, std::memory_order_relaxed);
  };
  auto inicio = std::chrono::steady_clock::now();
  {
    std::jthread a(anotar, std::ref(c.ana)), b(anotar, std::ref(c.beto));
  }                                                    // espera as duas terminarem
  return std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - inicio).count();
}

template <class Caderno>
double mediana() {
  std::vector<double> t;
  for (int i = 0; i < 11; ++i) t.push_back(umaVez<Caderno>());
  std::ranges::sort(t);
  return t[5];
}

int main() {
  double j = mediana<Juntos>(), s = mediana<Separados>();
  std::println("juntos:    {:>3} bytes, {:5.1f} ms", sizeof(Juntos), j);
  std::println("separados: {:>3} bytes, {:5.1f} ms ({:.1f} vezes menos)", sizeof(Separados), s, j / s);
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra caderno.cpp -o caderno && ./caderno
```

```text saída
juntos:     16 bytes,  91.7 ms
separados: 128 bytes,  22.4 ms (4.1 vezes menos)
```

O programa conta a mesma coisa nos dois casos. Mudou a distância entre as duas variáveis. O `std::atomic` é o assunto de [um artigo próprio](/conceitos/atomic-em-cpp); aqui ele impede o compilador de juntar os cinco milhões de somas em uma.

Quanto se perde depende de quais núcleos receberam as threads, então o número muda a cada execução.

## Três consertos

**Afastar.** `alignas(64)` obriga a variável a começar em uma linha nova. Custa memória: 16 bytes viraram 128.

**Somar no particular.** Quase sempre é o melhor. Cada thread conta em uma variável só dela e escreve no lugar comum **uma vez**, no fim:

```cpp local.cpp
#include <numeric>
#include <print>
#include <thread>
#include <vector>

int main() {
  std::vector<long> total(4);                          // vizinhos, e tudo bem
  {
    std::vector<std::jthread> equipe;
    for (int t = 0; t < 4; ++t)
      equipe.emplace_back([&total, t] {
        long meu = 0;
        for (int i = 0; i < 1'000'000; ++i) meu += i % 7;
        total[t] = meu;                                // uma escrita, não um milhão
      });
  }
  std::println("{}", std::accumulate(total.begin(), total.end(), 0L));
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra local.cpp -o local && ./local
```

```text saída
11999988
```

**Dar pedaços grandes.** Ao dividir um vetor entre threads, entregue a cada uma um trecho **contínuo** de milhares de itens. Se a thread 1 fica com os pares e a 2 com os ímpares, elas brigam por todas as linhas.

## Onde ele se esconde

| Situação | Sinal |
| --- | --- |
| Um vetor de contadores, um por thread | O programa não acelera com mais threads |
| Uma struct com a trava e o dado vizinho de outra thread | O perf mostra tempo em somas bobas |
| Fila com a posição de leitura ao lado da de escrita | Ver [Filas sem trava](/conceitos/filas-sem-trava-lock-free-em-cpp) |

> [!nao] O 64 tem nome
>
> A biblioteca traz `std::hardware_destructive_interference_size`, em `<new>`, com o tamanho sugerido. O GCC avisa que o valor pode mudar com as opções de compilação, e por isso muitos projetos usam uma constante própria. Há processadores ARM, como os da Apple, com linhas de 128 bytes.

> [!atencao] Não espalhe alignas por garantia
>
> Afastar dados que **uma** thread usa juntos piora tudo: eles passam a ocupar dois fardos em vez de um. O conserto é para variáveis escritas por threads diferentes, e só depois de medir.
