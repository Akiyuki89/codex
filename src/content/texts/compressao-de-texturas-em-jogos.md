> [!definicao]
>
> A **compressão de texturas** em jogos guarda a imagem em **blocos de tamanho fixo**, geralmente de 4 × 4 pontos. A placa de vídeo sabe ler qualquer ponto direto do bloco, **sem descomprimir a imagem**. Há uma perda pequena de cor, em troca de 4 a 8 vezes menos memória.

> [!analogia] Duas canetinhas por quadrinho
>
> A turma vai colorir um painel dividido em quadrinhos. Para economizar, cada criança recebe só **duas canetinhas** e pode misturá-las em duas tintas do meio. São quatro cores por quadrinho, escolhidas para aquele pedaço. De perto, nota-se. Da porta da sala, o painel parece ter mil cores.

```animacao
duas-canetinhas-por-quadrinho-cpp
```

## PNG não ajuda a placa de vídeo

Uma textura de 1024 × 1024 ocupa, com 4 bytes por ponto, 4 MB. O PNG dela no disco pode ter 300 KB. Só que a placa precisa ler **qualquer ponto a qualquer momento**, e o PNG só pode ser lido do começo. Então ele é aberto, e os 4 MB inteiros vão para a memória de vídeo.

O formato de bloco tem tamanho fixo. Para achar o ponto (500, 300), a placa calcula em que bloco ele está e lê só aquele.

## Um bloco por dentro

Vamos escrever o mais antigo, o **BC1**. Cada bloco de 16 pontos vira **8 bytes**: duas cores de 16 bits, mais 2 bits por ponto dizendo qual das quatro usar.

```cpp bc1.h
#pragma once
#include <algorithm>
#include <array>
#include <cstdint>
#include <utility>

struct Cor { int r = 0, g = 0, b = 0; };
using Bloco = std::array<Cor, 16>;
struct BC1 { std::uint16_t a = 0, b = 0; std::uint32_t escolhas = 0; };
static_assert(sizeof(BC1) == 8);

// 5 bits de vermelho, 6 de verde, 5 de azul
inline std::uint16_t encolher(Cor c) {
  return std::uint16_t(((c.r * 31 + 127) / 255) << 11 | ((c.g * 63 + 127) / 255) << 5 | (c.b * 31 + 127) / 255);
}
inline Cor esticar(std::uint16_t v) { return {(v >> 11) * 255 / 31, (v >> 5 & 63) * 255 / 63, (v & 31) * 255 / 31}; }

inline std::array<Cor, 4> paleta(std::uint16_t a, std::uint16_t b) {
  Cor p = esticar(a), q = esticar(b);
  auto mistura = [](Cor x, Cor y) { return Cor{(2 * x.r + y.r) / 3, (2 * x.g + y.g) / 3, (2 * x.b + y.b) / 3}; };
  return {p, q, mistura(p, q), mistura(q, p)};
}

inline int distancia(Cor x, Cor y) {
  int r = x.r - y.r, g = x.g - y.g, b = x.b - y.b;
  return r * r + g * g + b * b;
}

inline BC1 comprimir(const Bloco& pontos) {
  Cor menor{255, 255, 255}, maior{0, 0, 0};          // as duas canetinhas: os extremos do bloco
  for (Cor c : pontos) {
    menor = {std::min(menor.r, c.r), std::min(menor.g, c.g), std::min(menor.b, c.b)};
    maior = {std::max(maior.r, c.r), std::max(maior.g, c.g), std::max(maior.b, c.b)};
  }
  BC1 s{encolher(maior), encolher(menor), 0};
  auto cores = paleta(s.a, s.b);
  for (std::size_t i = 0; i < 16; ++i) {
    std::uint32_t melhor = 0;
    for (std::uint32_t k = 1; k < 4; ++k)
      if (distancia(pontos[i], cores[k]) < distancia(pontos[i], cores[melhor])) melhor = k;
    s.escolhas |= melhor << (2 * i);
  }
  return s;
}

inline Bloco abrir(const BC1& s) {
  Bloco p;
  auto cores = paleta(s.a, s.b);
  for (std::size_t i = 0; i < 16; ++i) p[i] = cores[s.escolhas >> (2 * i) & 3];
  return p;
}
```

Agora uma imagem de 256 × 256 com um degradê de céu, um sol e uma faixa de grama com ruído:

```cpp medir.cpp
#include <cmath>
#include <print>
#include <random>
#include <vector>
#include "bc1.h"

int main() {
  const int L = 256;
  std::mt19937 acaso(3);
  std::vector<Cor> img(L * L);
  for (int y = 0; y < L; ++y)
    for (int x = 0; x < L; ++x) {
      Cor c{90 + y / 4, 150 + y / 4, 235};
      if (std::hypot(x - 190, y - 60) < 30) c = {255, 220, 90};
      if (y > 180) c = {40 + int(acaso() % 30), 120 + int(acaso() % 50), 40};
      img[std::size_t(y * L + x)] = c;
    }

  double soma = 0;
  int pior = 0;
  std::size_t bytes = 0;
  for (int by = 0; by < L; by += 4)
    for (int bx = 0; bx < L; bx += 4) {
      Bloco b;
      for (int i = 0; i < 16; ++i) b[std::size_t(i)] = img[std::size_t((by + i / 4) * L + bx + i % 4)];
      BC1 c = comprimir(b);
      bytes += sizeof c;
      Bloco d = abrir(c);
      for (std::size_t i = 0; i < 16; ++i) {
        int erro = std::abs(b[i].r - d[i].r) + std::abs(b[i].g - d[i].g) + std::abs(b[i].b - d[i].b);
        soma += erro / 3.0;
        pior = std::max(pior, erro / 3);
      }
    }
  std::println("sem compressão: {} KB   BC1: {} KB   ({} vezes menor)", L * L * 4 / 1024, bytes / 1024, L * L * 4 / bytes);
  std::println("erro médio: {:.1f} em 255   pior ponto: {}", soma / (L * L), pior);

  Bloco grama;
  for (int i = 0; i < 16; ++i) grama[std::size_t(i)] = img[std::size_t((200 + i / 4) * L + 40 + i % 4)];
  Bloco volta = abrir(comprimir(grama));
  std::print("verde antes: ");
  for (std::size_t i = 0; i < 8; ++i) std::print("{:>4}", grama[i].g);
  std::print("\ndepois:      ");
  for (std::size_t i = 0; i < 8; ++i) std::print("{:>4}", volta[i].g);
  std::println("");
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra medir.cpp -o medir && ./medir
```

```text saída
sem compressão: 256 KB   BC1: 32 KB   (8 vezes menor)
erro médio: 3.4 em 255   pior ponto: 58
verde antes:  151 148 120 158 151 162 162 123
depois:       153 153 121 153 153 153 153 121
```

Olhe as duas últimas linhas. Os tons variados viraram dois ou três, porque o bloco só tem quatro cores à disposição e cada ponto pega a mais próxima. No céu, quase liso, quatro cores sobram. O pior caso é o bloco com **muitas cores diferentes**, como a borda do sol.

Nosso codificador é ingênuo: pega os extremos e pronto. As ferramentas de verdade testam muitos pares de cores por bloco e ficam bem melhores.

## Qual formato para quê

| Formato | Bytes por bloco 4 × 4 | Use para |
| --- | --- | --- |
| Sem compressão | 64 | Interface com letras finas, poucas imagens |
| BC1 | 8 | Cor sem transparência, quando a memória aperta |
| BC3 | 16 | Cor com transparência, hardware antigo |
| BC4 e BC5 | 8 e 16 | Um canal (máscara) e dois canais ([normal map](/conceitos/normal-maps-relevo-sem-geometria)) |
| BC7 | 16 | Cor com qualidade alta; o padrão em computador e console |
| BC6H | 16 | Céus e luz com [HDR](/conceitos/cor-gama-e-hdr) |
| ASTC | 16, com blocos de 4 × 4 a 12 × 12 | Celulares e Macs com chip Apple |
| ETC2 | 8 ou 16 | Celulares mais antigos |

Um jogo para computador e celular precisa de **dois conjuntos**. Ou de um intermediário: o **KTX2 com Basis Universal** guarda uma versão só, e ela é traduzida ao abrir para o formato que a placa aceita. Veja [KTX2](/conceitos/ktx2).

Não escreva o codificador do seu jogo. Ferramentas abertas, como a `bc7enc`, a `astcenc` da Arm e o `toktx` da Khronos, fazem isso, e as engines já trazem a delas.

## Cuidados

- **Tamanho múltiplo de 4.** Uma imagem de 101 × 57 não fecha os blocos.
- **Gere os [mipmaps](/conceitos/texturas-filtros-e-mipmaps) antes** e comprima cada um. A placa não consegue gerá-los a partir de blocos.
- **Comprima a partir do original.** Textura vinda de JPEG traz os defeitos dele, e os dois se somam.
- **Avise se os dados são cor ou número.** Rugosidade e relevo não são cor, e a correção de gama os estraga.

> [!atencao] Interface borrada
>
> Texto, ícone e traço fino de duas cores fortes mostram os quadradinhos. Se o menu ficou sujo depois da compressão, deixe essa imagem sem compressão ou em BC7. São poucas, e custam pouco.
