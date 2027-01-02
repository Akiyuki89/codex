> [!definicao]
>
> Um **normal map** é uma textura que guarda **direções** no lugar de cores. Em cada ponto ela diz para que lado a superfície "aponta", e a conta da luz usa essa direção em vez da verdadeira. Um muro de dois triângulos parece ter tijolos, juntas e lascas.

> [!analogia] O buraco pintado na calçada
>
> Um artista pinta no chão um **buraco** com escada e tudo. As pessoas desviam. A calçada é lisa: o que ele copiou foi a **luz**, clara na borda que pegaria sol e escura na que ficaria na sombra. De um certo lugar, engana qualquer um. Abaixando a cabeça até o chão, acaba a mágica.

```animacao
buraco-pintado-cpp
```

## Por que funciona

A conta da [iluminação](/conceitos/iluminacao-phong-e-pbr) usa a normal, a direção para onde a superfície aponta. Ela **não pergunta a altura**. Se a normal varia como variaria em um tijolo de verdade, a claridade varia igual, e o olho conclui que há relevo.

Modelar cada tijolo custaria milhares de triângulos. O normal map custa uma leitura de textura.

## De alturas para direções

O mapa costuma nascer de uma versão muito detalhada do modelo, ou de uma imagem de alturas. Pela diferença de altura entre vizinhos sai a inclinação:

```cpp muro.cpp
#include <algorithm>
#include <cmath>
#include <print>
#include <string>

struct V3 { float x, y, z; };
float escalar(V3 a, V3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
V3 unitario(V3 v) { float t = std::sqrt(escalar(v, v)); return {v.x / t, v.y / t, v.z / t}; }

// Altura do muro: tijolos de 16 x 6, com as quinas arredondadas.
float altura(float x, float y) {
  int fiada = int(y / 6);
  float u = std::fmod(x + (fiada % 2 ? 8 : 0), 16.0f), v = std::fmod(y, 6.0f);
  float ateBorda = std::min({u, 16 - u, (v) * 2, (6 - v) * 2});        // distância até a junta
  return std::min(ateBorda, 2.5f) * 0.5f;
}

V3 normalEm(float x, float y) {                                        // a inclinação vira direção
  float dx = altura(x + 0.5f, y) - altura(x - 0.5f, y), dy = altura(x, y + 0.5f) - altura(x, y - 0.5f);
  return unitario({-dx, -dy, 1});
}

int main() {
  const V3 luz = unitario({-0.7f, -0.6f, 0.6f});                       // de cima e da esquerda; y para baixo
  for (bool usarMapa : {false, true}) {
    std::println("{}", usarMapa ? "com o mapa:" : "normal verdadeira do muro liso:");
    for (int j = 0; j < (usarMapa ? 18 : 3); ++j) {
      std::string linha;
      for (int i = 0; i < 64; ++i) {
        V3 n = usarMapa ? normalEm(i + 0.5f, j + 0.5f) : V3{0, 0, 1};
        linha += " .:-=+*#%@"[std::clamp(int(escalar(n, luz) * 9.9f), 0, 9)];
      }
      std::println("{}", linha);
    }
  }
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra muro.cpp -o muro && ./muro
```

```text saída
normal verdadeira do muro liso:
++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
com o mapa:
%##############-%##############-%##############-%##############-
###**********=::###**********=::###**********=::###**********=::
##*++++++++++-::##*++++++++++-::##*++++++++++-::##*++++++++++-::
##*++++++++++-::##*++++++++++-::##*++++++++++-::##*++++++++++-::
##+----------:::##+----------:::##+----------:::##+----------:::
*.            . *.            . *.            . *.            . 
#######-%##############-%##############-%##############-%#######
*****=::###**********=::###**********=::###**********=::###*****
+++++-::##*++++++++++-::##*++++++++++-::##*++++++++++-::##*+++++
+++++-::##*++++++++++-::##*++++++++++-::##*++++++++++-::##*+++++
-----:::##+----------:::##+----------:::##+----------:::##+-----
      . *.            . *.            . *.            . *.      
%##############-%##############-%##############-%##############-
###**********=::###**********=::###**********=::###**********=::
##*++++++++++-::##*++++++++++-::##*++++++++++-::##*++++++++++-::
##*++++++++++-::##*++++++++++-::##*++++++++++-::##*++++++++++-::
##+----------:::##+----------:::##+----------:::##+----------:::
*.            . *.            . *.            . *.            . 
```

O muro é o mesmo plano nos dois casos. Em cima, um cinza uniforme. Embaixo, a borda esquerda e a de cima de cada tijolo brilham, e as outras duas escurecem.

## Por que a imagem é azulada

Uma direção tem números de -1 a 1, e uma cor tem de 0 a 255. A conversão é `cor = (direção × 0,5 + 0,5) × 255`:

| Direção | Quer dizer | Cor gravada |
| --- | --- | --- |
| (0, 0, 1) | Reto para fora | (128, 128, 255), o azul-lilás |
| (1, 0, 0) | Inclinado todo para a direita | (255, 128, 128) |
| (0, 1, 0) | Inclinado todo para cima | (128, 255, 128) |

Como a maior parte de uma superfície aponta para fora, a imagem é quase toda daquele azul. No shader, desfaz-se a conta: `n = normalize(texture(mapa, uv).xyz * 2.0 - 1.0)`.

## Virar para o mundo

"Para fora" em uma parede é uma direção. No chão, é outra. O mapa grava tudo **em relação à superfície**, e assim a mesma imagem serve em qualquer lugar. Antes de iluminar, é preciso virar a direção para o mundo.

Três setas em cada vértice fazem isso: a **tangente** (o lado do u da imagem), a **bitangente** (o lado do v) e a **normal**:

```cpp virar.cpp
#include <print>

struct V3 { float x, y, z; };

V3 paraMundo(V3 n, V3 tangente, V3 bitangente, V3 normal) {
  return {n.x * tangente.x + n.y * bitangente.x + n.z * normal.x,
          n.x * tangente.y + n.y * bitangente.y + n.z * normal.y,
          n.x * tangente.z + n.y * bitangente.z + n.z * normal.z};
}

int main() {
  const V3 doMapa{0.6f, 0, 0.8f};                                     // inclinada para a direita da imagem
  V3 p = paraMundo(doMapa, {1, 0, 0}, {0, 1, 0}, {0, 0, 1});          // parede virada para o sul
  V3 c = paraMundo(doMapa, {1, 0, 0}, {0, 0, -1}, {0, 1, 0});         // chão
  std::println("na parede: ({}, {}, {})", p.x, p.y, p.z);
  std::println("no chão:   ({}, {}, {})", c.x, c.y, c.z);
}
```

```bash
g++ -std=c++23 -Wall -Wextra virar.cpp -o virar && ./virar
```

```text saída
na parede: (0.6, 0, 0.8)
no chão:   (0.6, 0.8, 0)
```

O "para fora" de 0,8 foi para o z na parede e para o **y** no chão. Essa matriz de três setas aparece nos shaders com o nome **TBN**.

## Onde o truque falha

- **Na silhueta.** De lado, a borda do muro é uma linha reta.
- **Muito de perto.** Não há um tijolo cobrindo o outro. O *parallax mapping* desloca a leitura da imagem conforme o olhar e melhora isso, por um preço maior.
- **Em formas grandes.** Uma janela inteira pede geometria. Normal map é para detalhe fino.

| Detalhe | Use |
| --- | --- |
| Arranhão, poro, tecido, reboco | Normal map |
| Tijolo saltado, parafuso | Normal map, e geometria se ficar perto do rosto |
| Braço, janela, degrau | Geometria |

## Cuidados com a imagem

Ela guarda **números**, e não uma cor bonita. Por isso:

- carregue sem a correção de [gama](/conceitos/cor-gama-e-hdr) (formato linear, e não sRGB);
- use uma compressão própria para normais, que guarda só dois canais e calcula o terceiro;
- não edite com pincel de cor: o resultado deixa de ser uma direção.

> [!atencao] O relevo do avesso
>
> Alguns programas gravam o verde para cima, outros para baixo. Se os tijolos parecem **afundados**, o verde está invertido. Confira com a luz vindo de cima: a borda de cima de um tijolo saltado precisa ficar clara. O conserto é trocar o sinal do y no shader ou na importação.
