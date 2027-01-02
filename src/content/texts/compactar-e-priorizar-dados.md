> [!definicao]
>
> **Compactar** é usar só os bits que cada número precisa. **Priorizar** é decidir o que entra no pacote quando não cabe tudo. As duas coisas juntas fazem uma partida cheia caber na conexão de uma casa.

> [!analogia] A moto de entregas
>
> A moto da oficina leva **dez caixas** por viagem. Primeiro, seu Tião tira o ar das embalagens: brinquedo pequeno vai em caixa pequena. Depois escolhe: o presente que é para **hoje** vai na frente. A caixa que ficou ganha um risco na etiqueta a cada viagem perdida. Com três riscos, ela passa na frente, e nenhuma fica esquecida no galpão.

```animacao
moto-de-entregas-cpp
```

## Quantos bits um número precisa

Com n [bits](/conceitos/operadores-de-bits-e-flags-em-cpp) contam-se 2ⁿ valores. Então:

- vida de 0 a 100: **7 bits** (128 valores), no lugar dos 32 de um `int`;
- está andando, sim ou não: **1 bit**, no lugar de 8;
- posição de 0 a 1.000 metros: depende da **precisão** que você quer.

Com 14 bits há 16.384 degraus. Mil metros divididos por eles dá 6 centímetros. Na tela ninguém enxerga isso. Arredondar um número com vírgula para o degrau mais próximo se chama **quantizar**.

```cpp bits.h
#pragma once
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <vector>

class EscritorDeBits {
  int usados = 0;
 public:
  std::vector<std::uint8_t> bytes;
  void numero(std::uint32_t v, int bits) {
    for (int i = 0; i < bits; ++i, ++usados) {
      if (usados % 8 == 0) bytes.push_back(0);
      bytes.back() |= std::uint8_t((v >> i & 1) << (usados % 8));
    }
  }
  void real(float v, float menor, float maior, int bits) {
    const float degraus = float((1u << bits) - 1);
    const float t = (std::clamp(v, menor, maior) - menor) / (maior - menor);      // de 0 a 1
    numero(std::uint32_t(std::lround(t * degraus)), bits);
  }
  int quantos() const { return usados; }
};

class LeitorDeBits {
  const std::vector<std::uint8_t>& bytes;
  std::size_t lidos = 0;
 public:
  bool faltou = false;
  explicit LeitorDeBits(const std::vector<std::uint8_t>& b) : bytes(b) {}
  std::uint32_t numero(int bits) {
    std::uint32_t v = 0;
    for (int i = 0; i < bits; ++i, ++lidos) {
      if (lidos / 8 >= bytes.size()) { faltou = true; return 0; }
      v |= std::uint32_t(bytes[lidos / 8] >> (lidos % 8) & 1) << i;
    }
    return v;
  }
  float real(float menor, float maior, int bits) {
    return menor + float(numero(bits)) / float((1u << bits) - 1) * (maior - menor);
  }
};
```

A leitura é o espelho da escrita: mesma ordem, mesmos tamanhos, mesmos limites.

```cpp compactar.cpp
#include <print>
#include "bits.h"

int main() {
  const float x = 437.283f, y = 12.904f, graus = 271.5f;
  EscritorDeBits e;
  e.numero(613, 10);                       // número de rede: até 1.023
  e.real(x, 0, 1000, 14);
  e.real(y, 0, 1000, 14);
  e.real(graus, 0, 360, 9);
  e.numero(87, 7);                         // vida
  e.numero(1, 1);                          // andando
  std::println("{} bits = {} bytes (com int e float inteiros seriam 21)", e.quantos(), e.bytes.size());

  LeitorDeBits l(e.bytes);
  const auto id = l.numero(10);
  const float lx = l.real(0, 1000, 14), ly = l.real(0, 1000, 14), lg = l.real(0, 360, 9);
  const auto vida = l.numero(7), andando = l.numero(1);
  std::println("objeto {}: x={:.3f} y={:.3f} giro={:.1f} vida={} andando={}", id, lx, ly, lg, vida, andando);
  std::println("erro: {:.1f} cm em x, {:.1f} cm em y", std::abs(lx - x) * 100, std::abs(ly - y) * 100);
}
```

```bash
g++ -std=c++23 -Wall -Wextra compactar.cpp -o compactar && ./compactar
```

```text saída
55 bits = 7 bytes (com int e float inteiros seriam 21)
objeto 613: x=437.283 y=12.879 giro=271.2 vida=87 andando=1
erro: 0.0 cm em x, 2.5 cm em y
```

Um terço do tamanho, com erro de poucos centímetros.

## Outras economias

| Truque | Como | Ganho |
| --- | --- | --- |
| Diferença | Só o que mudou desde a foto [confirmada](/conceitos/replicacao-de-estado-em-jogos) | O maior de todos |
| "Parado" | Um bit diz que a posição não mudou | Tira 28 bits de cada objeto quieto |
| Perto de você | Posição contada a partir do jogador, em uma faixa de 64 m | 10 bits no lugar de 14 |
| Não mandar o que dá para deduzir | A animação sai da velocidade | Tudo |

Faça nessa ordem de importância. Cortar o que não precisa ir vale mais que espremer o que vai.

## Quando não cabe

Mesmo espremido, um campo cheio pode passar do limite de bytes do pacote. Cada objeto recebe então um **peso**, conforme a importância, e uma conta que cresce a cada pacote em que ele fica de fora:

```cpp prioridade.cpp
#include <algorithm>
#include <print>
#include <string>
#include <vector>

struct Objeto { std::string nome; int peso; int conta = 0; int vezes = 0; };

int main() {
  std::vector<Objeto> v{{"inimigo perto", 10}, {"bateria", 4}, {"inimigo longe", 3},
                        {"caixa", 2}, {"placa", 1}};
  const int cabem = 2;
  for (int pacote = 1; pacote <= 20; ++pacote) {
    for (Objeto& o : v) o.conta += o.peso;                                // todos esperaram mais um pouco
    std::ranges::stable_sort(v, std::ranges::greater{}, &Objeto::conta);
    if (pacote <= 6) std::print("pacote {}:", pacote);
    for (int i = 0; i < cabem; ++i) {
      if (pacote <= 6) std::print("  {} ({})", v[std::size_t(i)].nome, v[std::size_t(i)].conta);
      v[std::size_t(i)].conta = 0;                                        // foi: volta para o fim da fila
      ++v[std::size_t(i)].vezes;
    }
    if (pacote <= 6) std::println("");
  }
  std::ranges::sort(v, std::ranges::greater{}, &Objeto::peso);
  std::print("em 20 pacotes:");
  for (const Objeto& o : v) std::print("  {} {}", o.nome, o.vezes);
  std::println("");
}
```

```bash
g++ -std=c++23 -Wall -Wextra prioridade.cpp -o prioridade && ./prioridade
```

```text saída
pacote 1:  inimigo perto (10)  bateria (4)
pacote 2:  inimigo perto (10)  inimigo longe (6)
pacote 3:  inimigo perto (10)  bateria (8)
pacote 4:  inimigo perto (10)  caixa (8)
pacote 5:  inimigo perto (10)  inimigo longe (9)
pacote 6:  bateria (12)  inimigo perto (10)
em 20 pacotes:  inimigo perto 20  bateria 7  inimigo longe 7  caixa 3  placa 3
```

O inimigo de perto foi em todos. A placa, com peso 1, foi poucas vezes, mas **foi**. Uma ordem fixa, sem a conta acumulada, nunca a mandaria.

O peso pode mudar a cada momento: aumente para quem está perto, na frente da câmera, atirando ou recém-nascido.

> [!atencao] Espremer antes de medir
>
> Ler e escrever bit a bit dificulta achar defeitos. Comece com bytes inteiros, meça quantos KB por segundo cada jogador gasta e esprema só as mensagens que pesam. Em geral são uma ou duas.
