> [!definicao]
>
> Um **renderizador por software** faz no processador o que a placa de vídeo faz por você: pega triângulos no espaço e pinta pontos na tela. Ninguém joga um jogo de hoje assim. Quem escreve um destes, porém, para de ver OpenGL e Vulkan como mágica.

> [!analogia] O mural e a trena
>
> Várias crianças pintam o mesmo mural, cada uma uma coisa: a casa, a árvore, o cachorro. Para ninguém cobrir o que está na frente, cada azulejo tem um **bilhete com a distância** do que foi pintado ali. Quem chega com algo mais perto pinta e troca o bilhete. Quem chega com algo mais longe deixa como está. **A ordem de chegada não importa**.

```animacao
mural-e-trena-cpp
```

## O modelo em texto

O formato **OBJ** é dos mais antigos e quase todo programa 3D exporta. Linhas com `v` são pontos, linhas com `f` são faces, que dizem quais pontos ligar. A contagem começa em 1. Este é um cubo inteiro:

```text cubo.obj
v -0.5 0 -0.5
v  0.5 0 -0.5
v  0.5 0  0.5
v -0.5 0  0.5
v -0.5 1 -0.5
v  0.5 1 -0.5
v  0.5 1  0.5
v -0.5 1  0.5
f 1 2 3 4
f 5 8 7 6
f 1 5 6 2
f 3 7 8 4
f 2 6 7 3
f 4 8 5 1
```

Esticado, ele vira chão, robô, antena e bateria. A cena toda sai deste arquivo.

## O desenhista

O caminho de um ponto é o de [espaços de coordenadas](/conceitos/espacos-de-coordenadas-local-mundo-camera-e-tela). A conta de quais pontos ficam **dentro** do triângulo é a de [rasterização](/conceitos/rasterizacao-do-triangulo-ao-pixel), e a lista de distâncias é o [buffer de profundidade](/conceitos/buffer-de-profundidade-em-jogos).

```cpp desenhista.h
#pragma once
#include <algorithm>
#include <array>
#include <cmath>
#include <fstream>
#include <sstream>
#include <string>
#include <vector>

struct V3 { float x = 0, y = 0, z = 0; bool operator==(const V3&) const = default; };
inline V3 operator+(V3 a, V3 b) { return {a.x + b.x, a.y + b.y, a.z + b.z}; }
inline V3 operator-(V3 a, V3 b) { return {a.x - b.x, a.y - b.y, a.z - b.z}; }
inline V3 operator*(V3 a, float k) { return {a.x * k, a.y * k, a.z * k}; }
inline float escalar(V3 a, V3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
inline V3 emPe(V3 a, V3 b) {                                 // vetor em pé sobre a e b, com tamanho 1
  const V3 v{a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x};
  return v * (1 / std::sqrt(escalar(v, v)));
}
inline V3 virar(V3 p, float a) { return {p.x * std::cos(a) + p.z * std::sin(a), p.y, p.z * std::cos(a) - p.x * std::sin(a)}; }
inline V3 baixar(V3 p, float a) { return {p.x, p.y * std::cos(a) + p.z * std::sin(a), p.z * std::cos(a) - p.y * std::sin(a)}; }

struct Modelo { std::vector<V3> pontos; std::vector<std::array<std::size_t, 3>> faces; };
inline Modelo lerObj(const std::string& nome) {
  Modelo m;
  std::ifstream arquivo(nome);
  for (std::string linha, tipo; std::getline(arquivo, linha);) {
    std::istringstream e(linha);
    e >> tipo;
    if (V3 p; tipo == "v" && e >> p.x >> p.y >> p.z) m.pontos.push_back(p);
    if (tipo != "f") continue;
    std::vector<std::size_t> cantos;
    for (std::string c; e >> c;) cantos.push_back(std::stoul(c) - 1);           // "7/2/1" também serve: lê o 7
    for (std::size_t i = 2; i < cantos.size(); ++i) m.faces.push_back({cantos[0], cantos[i - 1], cantos[i]});
  }
  return m;
}

struct Objeto { V3 lugar, tamanho, cor; float giro = 0; };
struct Camera { V3 lugar; float giro = 0, baixa = 0, zoom = 1.6f; };

struct Tela {
  int largura, altura;
  std::vector<V3> cor;
  std::vector<float> perto;                                  // 1 / distância: maior é mais perto
  Tela(int l, int a) : largura(l), altura(a), cor(std::size_t(l * a), V3{0, 0, 0.01f}), perto(cor.size()) {}

  void objeto(const Modelo& m, const Objeto& o, const Camera& c, V3 luz) {
    for (const auto& face : m.faces) {
      std::array<V3, 3> p;
      for (std::size_t i = 0; i < 3; ++i) {                  // 1. do modelo para o mundo
        const V3 v = m.pontos[face[i]];
        p[i] = virar({v.x * o.tamanho.x, v.y * o.tamanho.y, v.z * o.tamanho.z}, o.giro) + o.lugar;
      }
      const V3 n = emPe(p[1] - p[0], p[2] - p[0]);
      if (escalar(n, p[0] - c.lugar) >= 0) continue;         // face de costas para nós
      for (V3& v : p) v = baixar(virar(v - c.lugar, -c.giro), c.baixa);        // 2. do mundo para a câmera
      if (std::ranges::any_of(p, [](V3 v) { return v.z < 0.1f; })) continue;    // colado ou atrás: fora
      triangulo(p, o.cor * (0.25f + 0.75f * std::max(0.0f, escalar(n, luz))), c.zoom);
    }
  }
  void triangulo(std::array<V3, 3> p, V3 tinta, float zoom) {
    for (V3& v : p)                                          // 3. da câmera para a tela: longe encolhe
      v = {float(largura) / 2 + v.x / v.z * zoom * float(altura) / 2, float(altura) / 2 * (1 - v.y / v.z * zoom), 1 / v.z};
    auto lado = [](V3 a, V3 b, float x, float y) { return (b.x - a.x) * (y - a.y) - (b.y - a.y) * (x - a.x); };
    const float area = lado(p[0], p[1], p[2].x, p[2].y);
    const auto [x0, x1] = std::minmax({p[0].x, p[1].x, p[2].x});
    const auto [y0, y1] = std::minmax({p[0].y, p[1].y, p[2].y});
    for (int y = std::max(0, int(y0)); y <= std::min(altura - 1, int(y1)); ++y)
      for (int x = std::max(0, int(x0)); x <= std::min(largura - 1, int(x1)); ++x) {
        const float px = float(x) + 0.5f, py = float(y) + 0.5f;                 // o meio do ponto
        const float a = lado(p[1], p[2], px, py) / area, b = lado(p[2], p[0], px, py) / area, c = 1 - a - b;
        if (!(a >= 0 && b >= 0 && c >= 0)) continue;
        const float d = a * p[0].z + b * p[1].z + c * p[2].z;
        const std::size_t i = std::size_t(y * largura + x);
        if (d > perto[i]) perto[i] = d, cor[i] = tinta;      // o bilhete do azulejo
      }
  }
  void gravar(const std::string& nome) const {
    std::ofstream f(nome, std::ios::binary);
    f << "P6\n" << largura << ' ' << altura << "\n255\n";
    for (V3 c : cor) for (float v : {c.x, c.y, c.z}) f.put(char(255 * std::pow(std::clamp(v, 0.0f, 1.0f), 1 / 2.2f)));
  }
};
```

O `1 / 2.2f` no fim é a [correção de gama](/conceitos/cor-gama-e-hdr). Sem ela as sombras ficam escuras demais. E guardar `1 / distância`, em vez da distância, é o que deixa a mistura entre os três cantos certa em perspectiva.

## A cena

```cpp cena.h
#pragma once
#include <numbers>
#include "desenhista.h"

inline std::vector<Objeto> cena() {
  std::vector<Objeto> v;
  for (int z = 0; z < 8; ++z)
    for (int x = -4; x < 4; ++x)                             // ladrilhos claros e escuros
      v.push_back({{float(x) + 0.5f, -0.1f, float(z)}, {1, 0.1f, 1}, (x + z) % 2 ? V3{0.02f, 0.02f, 0.03f} : V3{0.10f, 0.10f, 0.14f}});
  v.push_back({{-0.6f, 0, 2.5f}, {1, 1, 0.8f}, {0.9f, 0.7f, 0.1f}, 0.5f});                // Faísca
  v.push_back({{-0.6f, 1, 2.5f}, {0.1f, 0.5f, 0.1f}, {0.8f, 0.8f, 0.8f}, 0.5f});          // antena
  v.push_back({{1.1f, 0, 3.5f}, {0.5f, 0.9f, 0.5f}, {0.1f, 0.8f, 0.2f}, 0.3f});           // bateria
  v.push_back({{0.3f, 0, 5.5f}, {1.6f, 1.6f, 0.6f}, {0.8f, 0.1f, 0.1f}, -0.2f});          // aspirador lá atrás
  return v;
}
inline Tela pintar(const std::vector<Objeto>& objetos, int l, int a) {
  Tela t(l, a);
  static const Modelo cubo = lerObj("cubo.obj");
  const Camera camera{{0, 2.2f, -1.2f}, 0, 0.32f};
  for (const Objeto& o : objetos) t.objeto(cubo, o, camera, V3{-0.48f, 0.64f, -0.6f});    // de onde vem a luz
  return t;
}
```

```cpp main.cpp
#include <print>
#include "cena.h"

int main() {
  auto objetos = cena();
  const Tela normal = pintar(objetos, 320, 180);
  normal.gravar("cena.ppm");
  std::ranges::reverse(objetos);
  const Tela invertida = pintar(objetos, 320, 180);
  std::println("{} objetos; de trás para a frente, a imagem é {}", objetos.size(), normal.cor == invertida.cor ? "igual" : "outra");
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra main.cpp -o cena && ./cena
```

```text saída
68 objetos; de trás para a frente, a imagem é igual
```

```text saída

                              ....::.
                             .=======
                          .*  ======-
                 .::..::-=+*==+======+++:::::.
             ......:::=######++=::::-**+:...:::::.
          .::::::....::######===::::-**=..::::::......
       ......::---::...*#####===:.....:-----:.....::---::.
   .:::::::......::::::=++*##=-:::::::::......::::::::......
.:-----:........:------:...:-:..-------:........:------:........
::::::::::::::.:::::::::::::::::::::::::.:::::::::::::::::.:::::
..::--------:.........:---------..........--------::.........::-
::--------:..........:----------..........:---------:..........:
--------:...........:-----------...........:----------:.........
```

Atrás, a caixa do aspirador; na frente, o Faísca com a antena e a bateria à direita. O chão claro e escuro encolhe com a distância sem ninguém mandar: é a divisão por `z`.

Daqui você pode colar [texturas](/conceitos/texturas-filtros-e-mipmaps), suavizar a [luz](/conceitos/iluminacao-phong-e-pbr), fazer [sombra](/conceitos/sombras-em-jogos) com uma segunda lista de distâncias vista da luz, ou dividir a tela em faixas entre [threads](/conceitos/pool-de-threads-em-cpp).

> [!atencao] Passar pela parede
>
> Este código **joga fora** o triângulo que tem um canto atrás da câmera. De longe ninguém nota. Chegue perto de uma parede e ela some. O conserto é cortar o triângulo no plano da frente e desenhar o pedaço que sobra, como faz a placa de vídeo.
