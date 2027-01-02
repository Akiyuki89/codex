> [!definicao]
>
> Uma **fila circular** (em inglês, *ring buffer*) é uma fila em um `array` de tamanho fixo. Quando o fim chega à última casa, ele **volta para a primeira**, que já está livre. Nenhum item muda de lugar e nenhuma memória é pedida.

> [!analogia] A esteira de sushi
>
> No restaurante, a esteira dá voltas com **oito** espaços. O cozinheiro põe um prato no próximo espaço vazio. O cliente tira o que está há mais tempo na esteira. Ninguém empurra os pratos para abrir lugar, e a esteira não cresce. Com os oito ocupados, o cozinheiro tem duas escolhas: **esperar** ou **jogar fora o mais velho**.

```animacao
esteira-de-sushi-cpp
```

## A volta

O segredo é o operador `%`, o resto da divisão. Com 4 casas:

```cpp volta.cpp
#include <print>

int main() {
  for (int i = 0; i < 10; ++i) std::print("{} ", i % 4);
  std::println("");
}
```

```bash
g++ -std=c++23 -Wall -Wextra volta.cpp -o volta && ./volta
```

```text saída
0 1 2 3 0 1 2 3 0 1 
```

O número cresce sem parar, e a casa dá voltas.

## A fila

```cpp anel.h
#pragma once
#include <array>
#include <optional>
#include <utility>

template <typename T, std::size_t N>
class Anel {
public:
  bool cheio() const { return quantos_ == N; }
  bool vazio() const { return quantos_ == 0; }
  std::size_t size() const { return quantos_; }

  bool por(T item) {
    if (cheio()) return false;
    casas_[(inicio_ + quantos_) % N] = std::move(item);
    ++quantos_;
    return true;
  }

  void por_apagando(T item) {
    if (cheio()) tirar();
    por(std::move(item));
  }

  std::optional<T> tirar() {
    if (vazio()) return std::nullopt;
    T item = std::move(casas_[inicio_]);
    inicio_ = (inicio_ + 1) % N;
    --quantos_;
    return item;
  }

  const T& operator[](std::size_t i) const { return casas_[(inicio_ + i) % N]; }

private:
  std::array<T, N> casas_{};
  std::size_t inicio_ = 0;
  std::size_t quantos_ = 0;
};
```

- `inicio_` é a casa do mais antigo.
- A próxima casa livre é `inicio_ + quantos_`, com a volta do `%`.
- Guardar `quantos_` resolve uma dúvida clássica: com o começo e o fim na mesma casa, a fila está cheia ou vazia? O contador responde.
- `tirar` devolve um [optional](/conceitos/optional-variant-e-expected-em-cpp), porque pode não haver nada.
- `operator[]` conta a partir do mais antigo: `anel[0]` é o próximo a sair.

## As duas políticas

```cpp usar.cpp
#include <print>
#include <string>

#include "anel.h"

int main() {
  Anel<std::string, 3> esteira;
  for (const char* prato : {"atum", "salmão", "pepino", "camarão"}) {
    std::println("{}: {}", prato, esteira.por(prato) ? "na esteira" : "não coube");
  }
  std::println("saiu {}", *esteira.tirar());
  std::println("camarão: {}", esteira.por("camarão"));

  esteira.por_apagando("polvo");
  for (std::size_t i = 0; i < esteira.size(); ++i) std::print("{} ", esteira[i]);
  std::println("");
}
```

```bash
g++ -std=c++23 -Wall -Wextra usar.cpp -o usar && ./usar
```

```text saída
atum: na esteira
salmão: na esteira
pepino: na esteira
camarão: não coube
saiu atum
camarão: true
pepino camarão polvo 
```

Na última parte, a esteira estava cheia e o polvo entrou no lugar do mais antigo, o salmão.

| Política | Serve para |
| --- | --- |
| Recusar | Comandos do jogador, tarefas: nada pode se perder em silêncio |
| Apagar o mais velho | Últimos tempos, rastro, histórico: só o recente interessa |

## Na prática: a média dos últimos quadros

Mostrar "quadros por segundo" com o tempo de um quadro só faz o número tremer. Com a média dos últimos, ele fica legível:

```cpp quadros.cpp
#include <print>

#include "anel.h"

int main() {
  Anel<double, 4> ultimos;
  for (double ms : {16.0, 17.0, 16.0, 50.0, 16.0, 17.0, 16.0, 16.0}) {
    ultimos.por_apagando(ms);
    double soma = 0;
    for (std::size_t i = 0; i < ultimos.size(); ++i) soma += ultimos[i];
    std::println("quadro {:>4.1f} ms, média {:.1f} ms", ms, soma / ultimos.size());
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra quadros.cpp -o quadros && ./quadros
```

```text saída
quadro 16.0 ms, média 16.0 ms
quadro 17.0 ms, média 16.5 ms
quadro 16.0 ms, média 16.3 ms
quadro 50.0 ms, média 24.8 ms
quadro 16.0 ms, média 24.8 ms
quadro 17.0 ms, média 24.8 ms
quadro 16.0 ms, média 24.8 ms
quadro 16.0 ms, média 16.2 ms
```

A travadinha de 50 ms puxou a média por quatro quadros e foi embora sozinha. Em um jogo de verdade, use 60 ou 120 casas.

## Anel, deque ou vector?

| | Anel | `std::deque` | `std::vector` |
| --- | --- | --- | --- |
| Tamanho | Fixo | Cresce | Cresce |
| Pede memória durante o jogo | Nunca | Às vezes | Às vezes |
| Tirar do começo | Imediato | Imediato | Empurra todos |
| Quando enche | Você decide | Não enche | Não enche |

O som do jogo usa um anel entre quem prepara e quem toca, porque a thread de som não pode esperar por memória. Com duas threads, o anel precisa de cuidados a mais, mostrados em [Filas sem trava](/conceitos/filas-sem-trava-lock-free-em-cpp).

> [!nao] Tamanho potência de dois
>
> Com 8, 64 ou 1024 casas, `i % N` pode ser trocado por `i & (N - 1)`, que é mais rápido. Quando `N` é conhecido ao compilar, como aqui, e o índice não tem sinal, o compilador faz a troca sozinho.

> [!atencao] Índice negativo
>
> "A casa anterior" escrita como `(i - 1) % N` falha no zero: com números sem sinal, 0 - 1 vira um número gigante, e com sinal o resto sai negativo. Escreva `(i + N - 1) % N`.
