> [!definicao]
>
> **Ray tracing** (traçado de raios) descobre a cor de cada ponto soltando um **raio** do olho para a cena. Onde ele bate, novos raios vão até a luz, para saber se há sombra, e na direção do reflexo, para saber o que o espelho mostra.

> [!analogia] O barbante esticado
>
> Você prende um **barbante** na altura do olho e o estica por um furinho da janela até encostar em algo lá fora: um vaso. Do vaso, estica **outro** até a lâmpada. Se um muro atrapalha, ali tem **sombra**. Se encostou em um espelho, o barbante **dobra** e continua. Um furinho de cada vez, você descreve a paisagem.

```animacao
barbante-esticado-cpp
```

## O caminho ao contrário

A luz sai da lâmpada, bate nas coisas e chega ao olho. Só que a maior parte dela vai para outro lado. Seguindo do olho para trás, todo raio interessa.

| | Rasterização | Ray tracing |
| --- | --- | --- |
| Pergunta | Em que pontos este triângulo cai? | O que há nesta direção? |
| Sabe da cena | Um triângulo por vez | Tudo |
| Sombra | [Shadow map](/conceitos/sombras-em-jogos), com truques | Um raio até a luz |
| Reflexo | Imagens prontas, aproximações | Mais um raio |
| Preço | Baixo | Alto |

## Um traçador inteiro

Cena: um chão xadrez, uma esfera fosca e uma espelhada. A função `cor` chama a si mesma quando encontra o espelho:

```cpp raios.cpp
#include <algorithm>
#include <cmath>
#include <optional>
#include <print>
#include <string>

struct V3 { float x, y, z; };
V3 operator+(V3 a, V3 b) { return {a.x + b.x, a.y + b.y, a.z + b.z}; }
V3 operator-(V3 a, V3 b) { return {a.x - b.x, a.y - b.y, a.z - b.z}; }
V3 operator*(V3 a, float k) { return {a.x * k, a.y * k, a.z * k}; }
float escalar(V3 a, V3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
V3 unitario(V3 v) { return v * (1 / std::sqrt(escalar(v, v))); }

struct Esfera { V3 centro; float raio, espelho; };
const Esfera esferas[] = {{{-1.25f, 1, 5}, 1, 0}, {{1.25f, 1, 5.6f}, 1, 0.85f}};
const V3 luz = unitario({-0.7f, 1, -0.55f});
int raios = 0;

struct Batida { float t; V3 ponto, normal; float cor, espelho; };

std::optional<Batida> bater(V3 o, V3 d) {                       // o primeiro objeto na direção d
  ++raios;
  std::optional<Batida> perto;
  for (const Esfera& e : esferas) {
    V3 oc = o - e.centro;
    float b = escalar(oc, d), delta = b * b - escalar(oc, oc) + e.raio * e.raio;
    if (delta < 0) continue;
    float t = -b - std::sqrt(delta);
    if (t < 1e-3f || (perto && t > perto->t)) continue;
    V3 p = o + d * t;
    perto = {t, p, unitario(p - e.centro), 0.75f, e.espelho};
  }
  if (float t = -o.y / d.y; d.y < 0 && t > 1e-3f && (!perto || t < perto->t)) {
    V3 p = o + d * t;
    bool claro = (int(std::floor(p.x)) + int(std::floor(p.z))) % 2;
    perto = {t, p, {0, 1, 0}, claro ? 0.9f : 0.35f, 0};
  }
  return perto;
}

float cor(V3 o, V3 d, int sobra) {
  auto b = bater(o, d);
  if (!b) return 0.15f;                                         // céu escuro
  float dif = std::max(escalar(b->normal, luz), 0.0f);
  if (dif > 0 && bater(b->ponto, luz)) dif = 0;                 // algo no caminho da luz: sombra
  float c = b->cor * (0.12f + 0.88f * dif);
  if (b->espelho > 0 && sobra > 0) {
    V3 r = d - b->normal * (2 * escalar(d, b->normal));
    c = c * (1 - b->espelho) + cor(b->ponto, r, sobra - 1) * b->espelho;
  }
  return c;
}

int main() {
  constexpr int L = 72, A = 24;
  for (int j = 0; j < A; ++j) {
    std::string linha;
    for (int i = 0; i < L; ++i) {
      V3 d = unitario({(i + 0.5f - L / 2) / 52, (A / 2 - j - 0.5f) / 26 - 0.12f, 1});
      linha += " .:-=+*#%@"[std::clamp(int(cor({0, 1.5f, 0}, d, 3) * 11), 0, 9)];
    }
    std::println("{}", linha);
  }
  std::println("{} pontos, {} raios", L * A, raios);
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra raios.cpp -o raios && ./raios
```

```text saída
........................................................................
........................................................................
........................................................................
........................................................................
........................................................................
........................................................................
...................###***+..............................................
................%####***++==--............::::::::::::..................
..............#####***+++==--::.........:::::::::::::::.................
#:#:##:#:##:####****+++===--::.  ::#:##:::::::::::::::...:#:#::#:#::#:#:
#:::##::##::*****++++===--:::.   :##::#:..:::::::::::....*::##::##::###:
#::::###::::*+++++===---:::..    ###::#-...##--#####-*:*:*::####:::####:
::#####:::::++=====---:::..      ###:::-...-----##::*:*:*:::#####:::::##
:::::######:===----:::...        ###::::  .---::****:::**####::::::#####
######:::::::::::::...         #####:::::..*:::*******.   .#######::::::
:#########:::::...                  ........**:::     ........ ::::::::#
######::::::::::##                  ....######::        ..########::::::
::###########:::::::     .......####:::::::::::############:::::::::::##
##########:::::::::::::#############:::::::::::::#############::::::::::
::::::::##############::::::::::::::##############::::::::::::::########
:::::################:::::::::::::::###############::::::::::::::::#####
::#################:::::::::::::::::#################:::::::::::::::::##
::::::::::::::::::##################::::::::::::::::::##################
:::::::::::::::::###################:::::::::::::::::::#################
1728 pontos, 3020 raios
```

A esfera da direita mostra o céu na parte de cima e o xadrez, encolhido, na de baixo. A sombra das duas cai para trás e para a direita. Ninguém programou "sombra no chão" nem "reflexo do xadrez": são os mesmos raios, com outra origem.

O `1e-3f` evita que o raio que sai de uma superfície bata nela mesma. Sem ele, a imagem fica cheia de pontinhos, a mesma [acne](/conceitos/sombras-em-jogos) do shadow map.

## A árvore de caixas

Aqui cada raio testa três objetos. Uma cena de jogo tem milhões de triângulos, e uma tela de 1920 × 1080 solta mais de dois milhões de raios só no primeiro passo.

A saída é a **BVH**, uma árvore de caixas: uma caixa em volta de tudo, dentro dela duas menores, e assim por diante. Se o raio erra a caixa, erra tudo o que há dentro.

**Um raio na árvore**

```fluxo
Caixa da cidade | Acertou: abre
Caixa do quarteirão | Errou este: pula dez mil triângulos
Caixa da casa | Acertou: abre
Poucos triângulos | Agora, sim, testa cada um
```

Com um milhão de triângulos, são umas vinte divisões ao meio até chegar a um. As placas com suporte a ray tracing têm circuitos para isso: testar caixas e triângulos.

A árvore precisa acompanhar quem se mexe. Por isso ela tem dois andares: uma por modelo, que quase não muda, e uma de cima, com as posições, refeita a cada quadro.

## Nos jogos

Traçar tudo (*path tracing*) pede muitos raios por ponto, porque a luz se espalha em todas as direções. Com um ou dois, a imagem sai granulada. O caminho comum é misturar:

| Parte | Como |
| --- | --- |
| O que a câmera vê | Rasterização |
| Sombras, reflexos, luz indireta | Poucos raios por ponto |
| Granulado | Um filtro que junta vizinhos e quadros anteriores, o *denoiser* |
| Resolução | [Upscaling](/conceitos/upscaling-dlss-fsr-e-xess) |

No DirectX 12 a parte de raios se chama DXR; no Vulkan, são extensões. Em ambos você monta a árvore, escreve os shaders do que acontece quando o raio acerta ou erra, e pede os raios. A OpenGL não tem um equivalente padrão.

Fora da imagem, o raio já está no seu jogo há tempo: o [tiro e a linha de visão](/conceitos/intersecoes-raio-plano-esfera-e-caixa) são a mesma conta.

> [!atencao] Ligar sem medir
>
> Ray tracing custa caro e aparece mais em superfícies lisas e em ambientes fechados. Em uma planície com grama, a pessoa paga e não vê. Ofereça como opção, separe sombras de reflexos, e mantenha o caminho rasterizado bem cuidado, porque muita gente vai jogar nele.
