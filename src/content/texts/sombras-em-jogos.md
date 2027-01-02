> [!definicao]
>
> Nos jogos, a **sombra** mais usada é feita com um **shadow map**. A cena é desenhada duas vezes. Na primeira, a câmera fica **no lugar da luz** e guarda apenas a distância do que vê. Na segunda, a de verdade, cada ponto pergunta: "a luz chegou até mim, ou parou em algo antes?".

> [!analogia] Esconde-esconde com lanterna
>
> No quintal escuro, quem procura tem uma lanterna. O que **ela ilumina** é exatamente o que **ele enxerga**. Atrás da caixa-d'água ninguém é visto, e ali está escuro. As duas coisas são a mesma: sombra é o lugar que a lanterna não consegue ver.

```animacao
lanterna-no-quintal-cpp
```

## As duas passadas

**Um quadro com sombra**

```fluxo
Câmera na luz | Desenha tudo e guarda só a profundidade: é o mapa de sombra
Câmera do jogo | Desenha a cena normalmente
Para cada ponto | Calcula onde ele cairia no mapa e a que distância está da luz
Compara | Mais longe que o valor guardado? Está na sombra
```

O mapa de sombra é um [buffer de profundidade](/conceitos/buffer-de-profundidade-em-jogos) comum, lido depois como textura. A luz não precisa de shader de cor, e por isso a primeira passada é barata.

## Em miniatura

Aqui está a técnica inteira na CPU: um chão, um muro fino e o sol inclinado. A cena é vista de cima, e o último número é a **folga** da comparação:

```cpp sombra.cpp
#include <algorithm>
#include <cmath>
#include <limits>
#include <print>
#include <string>
#include <vector>

struct V3 { float x, y, z; };
V3 operator+(V3 a, V3 b) { return {a.x + b.x, a.y + b.y, a.z + b.z}; }
V3 operator*(V3 a, float n) { return {a.x * n, a.y * n, a.z * n}; }
float escalar(V3 a, V3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }

const V3 sol{0.6f, -0.8f, 0}, lado{0.8f, 0.6f, 0}, fundo{0, 0, 1};     // direção da luz e os eixos do mapa
constexpr float x0 = 6, x1 = 6.6f, alto = 4, z0 = 3, z1 = 7;           // um muro fino

// Distância que o raio do sol anda até bater no chão ou no muro.
float batida(V3 o) {
  float perto = -std::numeric_limits<float>::infinity(), longe = -o.y / sol.y;      // longe começa no chão
  const float chao = longe;
  float a = (x0 - o.x) / sol.x, b = (x1 - o.x) / sol.x, c = (alto - o.y) / sol.y, d = -o.y / sol.y;
  perto = std::max(std::min(a, b), std::min(c, d));
  longe = std::min(std::max(a, b), std::max(c, d));
  return perto < longe && o.z > z0 && o.z < z1 ? perto : chao;
}

void quadro(float folga) {
  constexpr int N = 32;                                                // mapa de 32 x 32
  constexpr float tamanho = 20.0f / N;
  const V3 canto{-6, 8, 0};
  std::vector<float> mapa(N * N);
  for (int j = 0; j < N; ++j)                                          // passada 1: a vista da luz
    for (int i = 0; i < N; ++i) mapa[j * N + i] = batida(canto + lado * ((i + 0.5f) * tamanho) + fundo * ((j + 0.5f) * tamanho));

  std::println("folga {}", folga);
  for (int j = 0; j < 10; ++j) {                                       // passada 2: a vista de cima
    std::string linha;
    for (int i = 0; i < 56; ++i) {
      V3 p{i * 0.3f, 0, j + 0.5f};
      bool muro = p.x > x0 && p.x < x1 && p.z > z0 && p.z < z1;
      if (muro) p.y = alto;
      V3 r = p + canto * -1;
      int u = int(escalar(r, lado) / tamanho), v = int(escalar(r, fundo) / tamanho);
      bool sombra = u >= 0 && u < N && v >= 0 && v < N && escalar(r, sol) > mapa[v * N + u] + folga;
      linha += sombra ? (muro ? '%' : '#') : (muro ? 'o' : '.');
    }
    std::println("{}", linha);
  }
}

int main() { quadro(0); quadro(0.3f); quadro(2.5f); }
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra sombra.cpp -o sombra && ./sombra
```

```text saída
folga 0
..#.##.#..#.##.#.##.#..#.##.#.##.#..#.##.#.##.#..#.##.#.
..#.##.#..#.##.#.##.#..#.##.#.##.#..#.##.#.##.#..#.##.#.
..#.##.#..#.##.#.##.#..#.##.#.##.#..#.##.#.##.#..#.##.#.
..#.##.#..#.##.#.##.#%##########.#..#.##.#.##.#..#.##.#.
..#.##.#..#.##.#.##.#%##########.#..#.##.#.##.#..#.##.#.
..#.##.#..#.##.#.##.#%##########.#..#.##.#.##.#..#.##.#.
..#.##.#..#.##.#.##.#%##########.#..#.##.#.##.#..#.##.#.
..#.##.#..#.##.#.##.#..#.##.#.##.#..#.##.#.##.#..#.##.#.
..#.##.#..#.##.#.##.#..#.##.#.##.#..#.##.#.##.#..#.##.#.
..#.##.#..#.##.#.##.#..#.##.#.##.#..#.##.#.##.#..#.##.#.
folga 0.3
........................................................
........................................................
........................................................
.....................o##########........................
.....................o##########........................
.....................o##########........................
.....................o##########........................
........................................................
........................................................
........................................................
folga 2.5
........................................................
........................................................
........................................................
.....................o....######........................
.....................o....######........................
.....................o....######........................
.....................o....######........................
........................................................
........................................................
........................................................
```

O `o` é o topo do muro, visto de cima, e o `#` é chão na sombra. O sol vem da esquerda.

Com folga **zero**, o chão inteiro tem listras. Cada quadradinho do mapa guarda uma distância só, e o chão inclinado passa um pouco acima e um pouco abaixo dela. Ele faz sombra **em si mesmo**. O nome é *shadow acne*.

Com **0,3**, a sombra está limpa. Com **2,5**, ela começa longe do muro, como se ele flutuasse. Esse defeito se chama *peter panning*, por causa do menino que perdeu a sombra.

## Acertar a folga

- Uma folga que cresce com a inclinação da superfície resolve mais do que um número fixo.
- Empurrar o ponto na direção da normal, um tiquinho, costuma funcionar melhor ainda.
- Quanto maior a resolução do mapa, menor a folga necessária.

## Bordas em escada

Um quadradinho do mapa pode cobrir meio metro de chão. De perto, a borda da sombra é uma escada. Algumas saídas:

| Técnica | Como | Preço |
| --- | --- | --- |
| PCF | Compara com vários vizinhos e tira a média | Várias leituras por ponto |
| Mapa maior | Mais quadradinhos | Memória e tempo |
| Cascatas | Três ou quatro mapas: o primeiro cobre só o que está perto | Desenhar a cena mais vezes |
| PCSS | Borda mais larga longe do objeto, como na vida real | Muitas leituras |

Para o sol em mundo aberto, as **cascatas** são o padrão: a sombra a seus pés é nítida, e a da montanha é grosseira, e ninguém percebe.

## Cada luz tem o seu preço

| Luz | Passadas a mais |
| --- | --- |
| Sol | 1, ou 3 a 4 com cascatas |
| Lanterna, holofote | 1 |
| Lâmpada que ilumina em volta | 6, uma para cada face de um cubo |

Dez lâmpadas com sombra são sessenta desenhos da cena. Por isso os jogos escolhem quais luzes têm esse direito e guardam de um quadro para o outro as sombras do que não se mexe.

E nem tudo precisa disso. Um disco escuro embaixo do personagem, a [sombra falsa](/conceitos/sombra-falsa), já tira a sensação de que ele flutua. Em jogo de plataforma ela até ajuda mais: mostra onde você vai cair.

> [!nao] E com ray tracing?
>
> Em vez do mapa, um raio sai do ponto em direção à luz e vê se algo está no caminho. Some a folga difícil e a escada, e sobe a conta. A ideia está em [Ray tracing](/conceitos/ray-tracing-a-ideia).

> [!atencao] Atrás de quem olha
>
> Um objeto fora da tela pode fazer sombra **dentro** dela. Se a passada da luz usar a lista do que a câmera vê, a sombra da árvore some quando você vira o rosto. O recorte da passada de sombra precisa ser feito pela visão da luz.
