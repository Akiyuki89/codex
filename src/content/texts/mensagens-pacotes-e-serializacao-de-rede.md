> [!definicao]
>
> **Serializar** é transformar os dados do jogo em uma fila de bytes que o outro lado sabe ler. Os dois combinam a **ordem** dos campos, o **tamanho** de cada um e o que fazer quando algo vem errado.

> [!analogia] O telegrama
>
> No telegrama se pagava por palavra. Ninguém escrevia "a data de chegada será": as duas pessoas combinavam antes que a **primeira** palavra era o dia, a **segunda** a cidade, a **terceira** o nome. Curto, e sem confusão. Se um telegrama chegasse com uma palavra a menos, não dava para adivinhar: pedia-se outro.

```animacao
telegrama-combinado-cpp
```

## Por que não mandar a struct direto

Parece cômodo copiar a memória da `struct` para o pacote. Há três problemas:

- o compilador deixa **buracos** entre os campos, e eles viajam junto ([alinhamento](/conceitos/alinhamento-e-padding-em-cpp));
- outro compilador pode deixar buracos diferentes;
- alguns processadores guardam os bytes de um número na ordem contrária.

Vamos escrever byte por byte, com a ordem decidida por nós: do menos importante para o mais importante.

```cpp bytes.h
#pragma once
#include <bit>
#include <concepts>
#include <cstddef>
#include <cstdint>
#include <span>
#include <vector>

class Escritor {
 public:
  std::vector<std::uint8_t> bytes;
  template <std::unsigned_integral T>
  void numero(T v) {
    for (std::size_t i = 0; i < sizeof(T); ++i) bytes.push_back(std::uint8_t(v >> (8 * i)));
  }
  void real(float v) { numero(std::bit_cast<std::uint32_t>(v)); }   // os 32 bits do float
};

class Leitor {
  std::span<const std::uint8_t> resto;
  bool inteiro = true;
 public:
  explicit Leitor(std::span<const std::uint8_t> b) : resto(b) {}
  template <std::unsigned_integral T>
  T numero() {
    if (resto.size() < sizeof(T)) { inteiro = false; resto = {}; return 0; }   // acabou antes da hora
    T v = 0;
    for (std::size_t i = 0; i < sizeof(T); ++i) v = T(v | T(T(resto[i]) << (8 * i)));
    resto = resto.subspan(sizeof(T));
    return v;
  }
  float real() { return std::bit_cast<float>(numero<std::uint32_t>()); }
  bool terminouBem() const { return inteiro && resto.empty(); }     // nem faltou, nem sobrou
};
```

O `Leitor` nunca lê além do fim. Se faltar um byte, ele anota o problema e devolve zero. Quem chama pergunta uma vez, no final, se deu certo.

## Uma mensagem de verdade

```cpp mensagem.cpp
#include <cmath>
#include <optional>
#include <print>
#include "bytes.h"

enum class Tipo : std::uint8_t { Posicao = 1, Bateria = 2 };

struct Posicao {
  std::uint8_t jogador = 0;
  std::uint32_t passo = 0;
  float x = 0, y = 0;
  std::uint8_t vida = 0;
};

std::vector<std::uint8_t> escrever(const Posicao& p) {
  Escritor e;
  e.numero(std::uint8_t(Tipo::Posicao));
  e.numero(p.jogador);
  e.numero(p.passo);
  e.real(p.x);
  e.real(p.y);
  e.numero(p.vida);
  return e.bytes;
}

std::optional<Posicao> lerPosicao(std::span<const std::uint8_t> bytes) {
  Leitor l(bytes);
  if (l.numero<std::uint8_t>() != std::uint8_t(Tipo::Posicao)) return std::nullopt;
  Posicao p;
  p.jogador = l.numero<std::uint8_t>();
  p.passo = l.numero<std::uint32_t>();
  p.x = l.real();
  p.y = l.real();
  p.vida = l.numero<std::uint8_t>();
  if (!l.terminouBem()) return std::nullopt;                          // tamanho errado
  if (p.jogador >= 8 || p.vida > 100) return std::nullopt;            // fora do combinado
  if (!std::isfinite(p.x) || !std::isfinite(p.y)) return std::nullopt;
  return p;
}

int main() {
  auto pacote = escrever({.jogador = 2, .passo = 300, .x = 12.5f, .y = -3, .vida = 80});
  for (auto b : pacote) std::print("{:02x} ", b);
  std::println("\nstruct na memória: {} bytes; no pacote: {}", sizeof(Posicao), pacote.size());

  if (auto p = lerPosicao(pacote)) std::println("lido: jogador {} em ({}, {}), vida {}", p->jogador, p->x, p->y, p->vida);

  auto cortado = pacote;
  cortado.resize(9);
  auto vidaDemais = pacote;
  vidaDemais.back() = 255;
  std::println("cortado: {}", lerPosicao(cortado) ? "aceito" : "recusado");
  std::println("vida 255: {}", lerPosicao(vidaDemais) ? "aceito" : "recusado");
}
```

```bash
g++ -std=c++23 -Wall -Wextra mensagem.cpp -o mensagem && ./mensagem
```

```text saída
01 02 2c 01 00 00 00 00 48 41 00 00 40 c0 50 
struct na memória: 20 bytes; no pacote: 15
lido: jogador 2 em (12.5, -3), vida 80
cortado: recusado
vida 255: recusado
```

Os bytes aparecem em hexadecimal, a contagem de 16 em 16, com dois algarismos por byte. Acompanhe: `01` é o tipo, `02` o jogador. Depois vem o passo 300, que ocupa quatro bytes: `2c 01 00 00`, pois 0x2c é 44 e 44 + 1 × 256 = 300.

Os dois pacotes estragados foram recusados, e o jogo seguiu em frente.

## Mais de uma mensagem por pacote

Todo pacote UDP sobre IPv4 carrega 28 bytes só de endereçamento. Mandar dez mensagens de 15 bytes em dez pacotes gasta 430 bytes. Juntas em um pacote, gastam 178. Por isso se junta tudo o que há para dizer no momento:

| Parte | Conteúdo |
| --- | --- |
| Cabeçalho | Versão do protocolo, número do pacote, confirmações |
| Mensagem 1 | Tipo e campos |
| Mensagem 2 | Tipo e campos |
| ... | Até o limite de uns 1.200 bytes |

A **versão** vem primeiro. Se o jogador não atualizou o jogo, o servidor percebe na hora e responde "atualize", em vez de ler campos trocados.

## Textos e listas

Um texto vai como tamanho mais letras. O tamanho veio de fora, então ele também é suspeito:

```cpp
std::uint8_t quantas = l.numero<std::uint8_t>();
if (quantas > 20) return std::nullopt;      // nome de jogador: no máximo 20 bytes
```

Nunca reserve memória com um número que chegou pela rede sem antes compará-lo com um limite seu.

> [!nao] Existem ferramentas prontas
>
> FlatBuffers e Protocol Buffers geram esse código a partir de uma descrição dos campos. Elas têm [artigo próprio](/conceitos/flatbuffers-e-protocol-buffers). Muitos jogos ainda escrevem à mão a parte que viaja dezenas de vezes por segundo, para controlar cada bit.

> [!atencao] Número que não é número
>
> Um `float` recebido pode ser `nan` ou infinito. Ele passa por comparações como `x > 1000`, que dão falso, e contamina todas as contas seguintes. Use `std::isfinite` em todo `float` que vem de fora.
