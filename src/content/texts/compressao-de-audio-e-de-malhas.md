> [!definicao]
>
> **Comprimir áudio** é guardar o som com menos bytes, jogando fora o que o ouvido quase não percebe. **Comprimir uma malha** é guardar posição, direção e coordenada de textura em números menores. Nos dois casos, troca-se um pouco de precisão por espaço e velocidade de carga.

> [!analogia] As marcas de altura na porta
>
> Na porta da cozinha, a mãe marca a altura da filha todo aniversário. Ela podia escrever "1 metro e 12, 1 metro e 18, 1 metro e 23". Escreve só quanto **cresceu**: 6, 5, 7. Números pequenos ocupam menos papel. Para saber a altura de hoje, começa-se da primeira marca e soma.

```animacao
altura-na-porta-cpp
```

## O peso do som

O [som digital](/conceitos/como-o-som-digital-funciona) é uma lista de medidas: 48 mil por segundo, 2 bytes cada, duas caixas. Dá 48.000 × 2 × 2 = 192.000 bytes por segundo, ou **11 MB por minuto**. Uma hora de trilha sonora passa de 650 MB.

O **ADPCM** usa a ideia da porta. Cada medida fica parecida com a anterior, então guarda-se só a diferença, em **4 bits** no lugar de 16. O tamanho do passo se ajusta sozinho: cresce quando o som salta e encolhe quando acalma.

```cpp adpcm.cpp
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <numbers>
#include <print>
#include <vector>

struct Estado { int previsto = 0, passo = 16; };

// As duas pontas fazem a mesma conta; por isso ficam sempre de acordo.
std::int16_t avancar(Estado& e, int codigo) {
  int tamanho = codigo & 7;
  int salto = e.passo * (2 * tamanho + 1) / 8;
  e.previsto = std::clamp(e.previsto + (codigo & 8 ? -salto : salto), -32768, 32767);
  constexpr double ajuste[8] = {0.9, 0.9, 0.9, 0.9, 1.2, 1.6, 2.0, 2.4};
  e.passo = std::clamp(int(e.passo * ajuste[tamanho]), 16, 32767);
  return std::int16_t(e.previsto);
}

int codificar(Estado& e, std::int16_t real) {
  int falta = real - e.previsto;
  int codigo = std::min(7, std::abs(falta) * 4 / e.passo) | (falta < 0 ? 8 : 0);
  avancar(e, codigo);
  return codigo;
}

int main() {
  const int n = 48'000;                                        // um segundo de um "plim"
  std::vector<std::int16_t> som(n);
  for (int i = 0; i < n; ++i) {
    double t = i / 48'000.0;
    som[std::size_t(i)] = std::int16_t(20'000 * std::exp(-5 * t) * std::sin(2 * std::numbers::pi * 660 * t));
  }

  std::vector<std::uint8_t> pequeno(n / 2);                    // dois códigos por byte
  Estado grava, toca;
  for (std::size_t i = 0; i < n; ++i) pequeno[i / 2] |= std::uint8_t(codificar(grava, som[i]) << (i % 2 * 4));

  double sinal = 0, erro = 0;
  for (std::size_t i = 0; i < n; ++i) {
    int volta = avancar(toca, pequeno[i / 2] >> (i % 2 * 4) & 15);
    if (i >= 20 && i < 26) std::println("{:>6} -> {:>6}", som[i], volta);
    sinal += double(som[i]) * som[i];
    erro += double(som[i] - volta) * (som[i] - volta);
  }
  std::println("{} KB -> {} KB, ruído {:.0f} dB abaixo do som", n * 2 / 1024, pequeno.size() / 1024, 10 * std::log10(sinal / erro));
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra adpcm.cpp -o adpcm && ./adpcm
```

```text saída
 19712 ->  19752
 19367 ->  19523
 18878 ->  18904
 18248 ->  18348
 17482 ->  17513
 16586 ->  16462
93 KB -> 23 KB, ruído 37 dB abaixo do som
```

Quatro vezes menor, com um chiado baixo. E abrir é somar, tão barato que dezenas de sons tocam juntos sem pesar. Este é um ADPCM de estudo. Os formatos usados em jogos, como o IMA ADPCM, têm tabelas próprias.

## Qual formato para qual som

| Som | Formato comum | Por quê |
| --- | --- | --- |
| Passo, tiro, clique | WAV (PCM) ou ADPCM | Toca na hora, muitos ao mesmo tempo |
| Música | Vorbis ou Opus, lido aos poucos | Dez vezes menor ou mais; só um ou dois por vez |
| Fala | Opus, com taxa baixa | A voz aguenta bem |
| Som que se repete em círculo | Evite MP3 | Ele acrescenta silêncio nas pontas e a emenda estala |

Guarde os originais em WAV e converta sempre a partir deles. Comprimir o que já foi comprimido soma os defeitos.

## Pontos menores

Um ponto de malha costuma ter posição (3 `float`), direção da superfície (3) e coordenada de textura (2). São 32 bytes. Um `float` gasta bits para representar de grãos de areia a galáxias. Um modelo do Faísca tem dois metros, e inteiros de 16 bits dividem esses dois metros em 65 mil fatias:

```cpp malha.cpp
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <numbers>
#include <print>
#include <vector>

struct Ponto { float x, y, z, nx, ny, nz, u, v; };
struct Pequeno { std::int16_t x, y, z, sobra; std::int8_t nx, ny, nz, sobra2; std::uint16_t u, v; };

int main() {
  std::vector<Ponto> malha;                                     // uma bola de 1 m de raio
  for (int i = 0; i <= 100; ++i)
    for (int k = 0; k <= 200; ++k) {
      double a = std::numbers::pi * i / 100, b = 2 * std::numbers::pi * k / 200;
      float x = float(std::sin(a) * std::cos(b)), y = float(std::cos(a)), z = float(std::sin(a) * std::sin(b));
      malha.push_back({x, y, z, x, y, z, float(k) / 200, float(i) / 100});
    }

  const float raio = 1;                                         // guardado uma vez, no cabeçalho
  double piorMm = 0, piorGrau = 0;
  for (const Ponto& p : malha) {
    auto curto = [&](float f) { return std::int16_t(std::lround(f / raio * 32767)); };
    auto byte = [](float f) { return std::int8_t(std::lround(f * 127)); };
    Pequeno q{curto(p.x), curto(p.y), curto(p.z), 0, byte(p.nx), byte(p.ny), byte(p.nz), 0,
              std::uint16_t(std::lround(p.u * 65535)), std::uint16_t(std::lround(p.v * 65535))};

    piorMm = std::max(piorMm, 1000 * std::hypot(q.x / 32767.0 * raio - p.x, q.y / 32767.0 * raio - p.y, q.z / 32767.0 * raio - p.z));
    double t = std::hypot(double(q.nx), double(q.ny), double(q.nz));
    double cosseno = (q.nx * p.nx + q.ny * p.ny + q.nz * p.nz) / t;
    piorGrau = std::max(piorGrau, std::acos(std::min(1.0, cosseno)) * 180 / std::numbers::pi);
  }
  std::println("{} pontos: {} KB -> {} KB", malha.size(), malha.size() * sizeof(Ponto) / 1024, malha.size() * sizeof(Pequeno) / 1024);
  std::println("pior erro: {:.3f} mm na posição, {:.2f} grau na direção", piorMm, piorGrau);
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra malha.cpp -o malha && ./malha
```

```text saída
20301 pontos: 634 KB -> 317 KB
pior erro: 0.024 mm na posição, 0.35 grau na direção
```

Metade do tamanho, com um erro de centésimos de milímetro. A placa de vídeo lê esses inteiros direto, pelo [layout dos vértices](/conceitos/buffers-vao-e-layout-dos-vertices), e o shader multiplica pelo raio. Ponto menor também quer dizer mais pontos por linha do cache da placa.

## Para ir além

| Ferramenta | O que faz | Ao abrir |
| --- | --- | --- |
| meshoptimizer | Reordena os triângulos, simplifica, comprime | Muito rápida de descomprimir |
| Draco | Comprime bastante a geometria | Arquivo menor, abertura mais lenta |

As duas têm extensão no glTF, e a comparação está em [Draco e Meshopt](/conceitos/draco-e-meshopt).

> [!nao] Animação também
>
> Um esqueleto de 60 ossos a 30 quadros por segundo é muita coisa. O caminho é igual: guardar só os quadros em que o osso muda de rumo e usar números menores para os giros.

> [!atencao] Meça no pior aparelho
>
> Um fone de ouvido bom revela o chiado que a caixa do celular esconde. Uma malha de mapa com 2 km, em 16 bits, tem degraus de 3 cm, e as emendas aparecem. Divida o mapa em pedaços, cada um com a sua escala.
