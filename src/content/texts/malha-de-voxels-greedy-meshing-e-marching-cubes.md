> [!definicao]
>
> A placa de vídeo desenha triângulos, e não voxels. É preciso criar uma **malha** para cada pedaço. Com cubos, o **greedy meshing** cobre a casca com poucos retângulos. Para superfícies lisas, o **marching cubes** escolhe em cada casa um recorte que separa o cheio do vazio.

> [!analogia] Embrulhar a pilha de caixas
>
> Seu Tião precisa embrulhar uma pilha de caixas para a entrega. Embrulhar **cada caixa** gasta uma montanha de papel, e boa parte fica escondida entre uma e outra. Ele cobre só o lado de **fora**. E em vez de colar um quadradinho por caixa, corta **uma folha grande** para a parede toda. O pacote é o mesmo, com muito menos papel.

```animacao
embrulhar-as-caixas-cpp
```

## Contar as faces

Um programa com três jeitos de cobrir a mesma colina, de um pedaço de 16 por 16 por 16:

```cpp malha.cpp
#include <array>
#include <cmath>
#include <print>
#include <vector>

constexpr int N = 16;
using Casa = std::array<int, 3>;
std::array<unsigned char, N * N * N> bloco{};
std::size_t onde(const Casa& c) { return std::size_t((c[1] * N + c[2]) * N + c[0]); }
int em(const Casa& c) {
  for (int k : c) if (k < 0 || k >= N) return 0;                        // fora do pedaço: ar
  return bloco[onde(c)];
}

struct Retangulo { int eixo, lado, camada, a, b, largura, altura, tipo; };

std::vector<Retangulo> agrupar() {
  std::vector<Retangulo> malha;
  for (int eixo = 0; eixo < 3; ++eixo)
    for (int lado : {-1, 1})
      for (int camada = 0; camada < N; ++camada) {
        const std::size_t e = std::size_t(eixo), u = (e + 1) % 3, w = (e + 2) % 3;
        std::array<std::array<int, N>, N> face{};                        // as faces visíveis desta fatia
        for (int b = 0; b < N; ++b)
          for (int a = 0; a < N; ++a) {
            Casa c{};
            c[e] = camada; c[u] = a; c[w] = b;
            Casa vizinho = c;
            vizinho[e] += lado;
            if (em(vizinho) == 0) face[std::size_t(b)][std::size_t(a)] = em(c);
          }
        for (int b = 0; b < N; ++b)
          for (int a = 0; a < N; ++a) {
            const int tipo = face[std::size_t(b)][std::size_t(a)];
            if (tipo == 0) continue;
            auto igual = [&](int i, int j) { return i < N && j < N && face[std::size_t(j)][std::size_t(i)] == tipo; };
            int l = 1, h = 1;
            while (igual(a + l, b)) ++l;                                 // estica para o lado
            for (bool cabe = true; cabe;) {                              // e depois para baixo, com a linha inteira
              for (int i = 0; i < l && cabe; ++i) cabe = igual(a + i, b + h);
              if (cabe) ++h;
            }
            for (int j = 0; j < h; ++j) for (int i = 0; i < l; ++i) face[std::size_t(b + j)][std::size_t(a + i)] = 0;
            malha.push_back({eixo, lado, camada, a, b, l, h, tipo});
          }
      }
  return malha;
}

int main() {
  int cheios = 0, visiveis = 0, area = 0;
  for (int z = 0; z < N; ++z)
    for (int x = 0; x < N; ++x) {
      const int topo = int(6 + 4 * std::sin(float(x) * 0.35f) + 2 * std::cos(float(z) * 0.5f));
      for (int y = 0; y <= topo; ++y) { bloco[onde({x, y, z})] = y == topo ? 1 : 2; ++cheios; }
    }
  for (int y = 0; y < N; ++y) for (int z = 0; z < N; ++z) for (int x = 0; x < N; ++x)
    if (em({x, y, z}))
      for (Casa v : {Casa{x + 1, y, z}, Casa{x - 1, y, z}, Casa{x, y + 1, z}, Casa{x, y - 1, z}, Casa{x, y, z + 1}, Casa{x, y, z - 1}})
        visiveis += em(v) == 0;
  const auto malha = agrupar();
  for (const auto& r : malha) area += r.largura * r.altura;
  std::println("{} blocos", cheios);
  std::println("todas as faces:    {:5} retângulos, {:5} triângulos", cheios * 6, cheios * 12);
  std::println("só as visíveis:    {:5} retângulos, {:5} triângulos", visiveis, visiveis * 2);
  std::println("faces agrupadas:   {:5} retângulos, {:5} triângulos", malha.size(), malha.size() * 2);
  std::println("área coberta pelas agrupadas: {} (igual às visíveis: {})", area, area == visiveis);
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra malha.cpp -o malha && ./malha
```

```text saída
1810 blocos
todas as faces:    10860 retângulos, 21720 triângulos
só as visíveis:     1276 retângulos,  2552 triângulos
faces agrupadas:     469 retângulos,   938 triângulos
área coberta pelas agrupadas: 1276 (igual às visíveis: true)
```

A maior economia vem de **não desenhar o que está escondido**. O agrupamento corta mais da metade do que sobrou. A última linha é uma conferência: a área coberta é a mesma, então nenhuma face sumiu.

*Greedy* quer dizer guloso: ele pega o maior retângulo que consegue a partir de cada canto, sem pensar no próximo. Nem sempre é o menor total possível, mas sai rápido.

O agrupamento tem um preço. A textura precisa se repetir dentro do retângulo, e dois blocos com luz diferente não podem se juntar. Se a segunda linha da saída já cabe no seu tempo, pare nela.

## Superfície lisa

Agora guarde em cada canto da grade uma **quantidade** de matéria, de 0 a 1. A superfície passa onde ela vale 0,5. Em 2D a técnica se chama *marching squares*:

1. olhe os quatro cantos de uma casa: cada um está dentro ou fora;
2. são 2 × 2 × 2 × 2 = 16 combinações, e cada uma tem um risco pronto em uma tabela;
3. ponha as pontas do risco nas arestas em que um canto está dentro e o outro fora.

Em 3D são oito cantos, 256 combinações e triângulos no lugar de riscos. É o *marching cubes*, publicado por Lorensen e Cline em 1987 para ver exames médicos.

O pulo do gato está no passo 3. **Onde**, na aresta? No meio dá uma escada. Interpolando, a ponta vai para perto do canto certo:

```cpp circulo.cpp
#include <algorithm>
#include <array>
#include <cmath>
#include <print>

// Mede o quanto as pontas fogem de um círculo de raio 5, em uma grade de casas de 1.
float quantidade(int x, int y) { return std::clamp(0.5f + (5 - std::hypot(float(x), float(y))) / 2, 0.0f, 1.0f); }

int main() {
  for (bool interpolar : {false, true}) {
    float pior = 0, soma = 0;
    int pontas = 0;
    for (int y = -7; y < 7; ++y)
      for (int x = -7; x < 7; ++x)
        for (auto [dx, dy] : {std::pair(1, 0), std::pair(0, 1)}) {               // as duas arestas que saem daqui
          const float a = quantidade(x, y), b = quantidade(x + dx, y + dy);
          if ((a > 0.5f) == (b > 0.5f)) continue;                                // a superfície não passa aqui
          const float t = interpolar ? (0.5f - a) / (b - a) : 0.5f;
          const float erro = std::abs(std::hypot(float(x) + t * float(dx), float(y) + t * float(dy)) - 5);
          pior = std::max(pior, erro);
          soma += erro;
          ++pontas;
        }
    std::println("{}: {} pontas, erro médio {:.3f}, pior {:.3f}", interpolar ? "interpolando" : "no meio     ", pontas, soma / float(pontas), pior);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra circulo.cpp -o circulo && ./circulo
```

```text saída
no meio     : 36 pontas, erro médio 0.309, pior 0.500
interpolando: 36 pontas, erro médio 0.001, pior 0.004
```

Com a mesma grade e as mesmas quantidades, o contorno interpolado quase encosta no círculo verdadeiro.

| Quero | Use |
| --- | --- |
| Blocos visíveis, estilo cubo | Faces visíveis, com ou sem agrupar |
| Terreno liso que se pode cavar | Marching cubes ou *surface nets* |
| Quinas vivas **e** partes lisas | *Dual contouring*, mais trabalhoso |

## Quando refazer

Cavou um bloco? Refaça a malha **daquele pedaço**. Se o bloco fica na divisa, refaça também a do vizinho, que ganhou uma face à mostra. Monte fora da linha principal, com uma [cópia dos dados](/conceitos/pool-de-threads-em-cpp), e troque quando estiver pronta.

> [!atencao] Costura entre pedaços
>
> O exemplo trata o lado de fora como ar e por isso desenha paredes na divisa, onde há outro pedaço encostado. Ao montar, consulte uma camada a mais de cada vizinho. No marching cubes isso é obrigatório: sem ela aparecem frestas por onde se vê o céu.
