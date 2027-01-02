> [!definicao]
>
> **Céu**, **neblina** e **água** preenchem o que está longe. O céu é uma imagem ou uma conta que depende só da **direção** do olhar. A neblina troca aos poucos a cor das coisas pela cor do ar. A água soma ondas, reflexo e transparência em uma superfície quase lisa.

> [!analogia] O cenário do teatro
>
> No fundo do palco, um **pano pintado** faz de céu: por mais que o ator ande, ele não chega mais perto. O **gelo seco** esconde onde o palco acaba. E o mar é um **tecido azul** sacudido por duas pessoas nas pontas, com um refletor em cima. Da plateia, é uma tempestade.

```animacao
cenario-do-teatro-cpp
```

## O céu que nunca chega

O céu não está a uma distância. Ande cem metros, e a nuvem continua no mesmo lugar. Por isso ele é desenhado com a **rotação** da câmera e sem a posição.

| Tipo | Como | Muda durante o jogo? |
| --- | --- | --- |
| Skybox | Seis imagens, as faces de um cubo em volta da câmera | Não |
| Panorama | Uma imagem esticada, de 360 graus | Não |
| Procedural | Uma conta: cor do alto, cor do horizonte, sol | Sim, com a hora do dia |

Ele é pintado **depois** dos opacos, com a profundidade máxima. Assim só gasta tempo nos pontos que ninguém cobriu.

A mesma imagem do céu serve de fonte de luz e de reflexo para a cena, o que deixa os objetos combinando com o fundo.

## Neblina

A luz que vem de longe atravessa mais ar. Um pouco dela se perde, e um pouco da cor do ar entra no lugar:

neblina = 1 − e^(−densidade × distância)

Zero é ar limpo, 1 é tudo encoberto. Com densidade 0,05, a 10 metros são 39%; a 50 metros, 92%.

Aqui está uma cena inteira feita por ponto: céu, sol e um chão xadrez. À distância, sem neblina, o xadrez vira ruído:

```cpp neblina.cpp
#include <algorithm>
#include <cmath>
#include <print>
#include <string>

float ceu(float x, float y) {                                  // y de 0 (horizonte) a 1 (alto)
  float sol = std::hypot(x - 0.45f, (y - 0.55f) * 0.9f);
  return sol < 0.12f ? 1.0f : 0.55f - 0.35f * y;
}

float chao(float x, float y, float densidade) {                // y de 0 (horizonte) a -1
  float d = 1.5f / -y;                                         // distância até o chão neste ponto
  float mx = x * d * 1.2f, mz = d;
  float cor = (int(std::floor(mx)) + int(std::floor(mz))) % 2 ? 0.85f : 0.15f;
  float n = 1 - std::exp(-densidade * d);
  return cor * (1 - n) + ceu(x, 0) * n;
}

int main() {
  for (float densidade : {0.0f, 0.12f}) {
    std::println("densidade {}", densidade);
    for (int j = 0; j < 13; ++j) {
      std::string linha;
      for (int i = 0; i < 64; ++i) {
        float x = (i + 0.5f) / 32 - 1, y = 1 - (j + 0.5f) / 6.5f;
        float tom = y > 0 ? ceu(x, y) : chao(x, std::min(y, -0.02f), densidade);
        linha += " .:-=+*#%@"[std::clamp(int(tom * 9.9f), 0, 9)];
      }
      std::println("{}", linha);
    }
  }
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra neblina.cpp -o neblina && ./neblina
```

```text saída
densidade 0
::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
-------------------------------------------@@@@@@@--------------
--------------------------------------------@@@@@---------------
================================================================
================================================================
.%..%.%..%.%..%.%.%%.%.%%.%.%%.%.%..%.%..%.%..%.%.%%.%.%%.%.%%.%
%%...%%...%%%...%%...%%%...%%...%%%..%%%...%%%..%%%...%%%..%%%..
.....%%%%%......%%%%%......%%%%%.....%%%%%%.....%%%%%%.....%%%%%
%%%%%%%.........%%%%%%%%........%%%%%%%%........%%%%%%%%%.......
%%%%%%%%%%...........%%%%%%%%%%%...........%%%%%%%%%%%..........
.....%%%%%%%%%%%%%..............%%%%%%%%%%%%%%.............%%%%%
%%%%%%%%%%%%%%%%................%%%%%%%%%%%%%%%%................
densidade 0.12
::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
-------------------------------------------@@@@@@@--------------
--------------------------------------------@@@@@---------------
================================================================
================================================================
++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
**===**===***===**===***===**===***==***===***==***===***==***==
-----#####------#####------#####-----######-----######-----#####
#######:::::::::########::::::::########::::::::#########:::::::
##########:::::::::::###########:::::::::::###########::::::::::
:::::#############::::::::::::::##############:::::::::::::#####
################::::::::::::::::################::::::::::::::::
```

Com a neblina, o chão se dissolve no horizonte, e a linha dura entre ele e o céu sumiu. Por isso a cor dela deve ser **a do céu no horizonte**. Neblina cinza com céu azul entrega o truque na hora.

Em jogos antigos ela também escondia o lugar onde o mundo acabava. Em muitos de hoje, ainda esconde a troca de modelos do [LOD](/conceitos/culling-e-nivel-de-detalhe-lod).

Uma variação é a neblina **de altura**, mais densa embaixo, que enche os vales de manhã. E a *volumétrica* calcula a luz dentro do ar e faz os raios de sol entre as árvores, por um preço bem maior.

## Água

A água convence por quatro coisas, em ordem de importância:

1. **As normais se mexem.** Duas ou três ondas de tamanhos diferentes, andando em direções diferentes, e o brilho dança.
2. **Fresnel.** Olhando de cima você vê o fundo. Quase de lado, vê o [reflexo](/conceitos/iluminacao-phong-e-pbr).
3. **Cor pela profundidade.** Clara na beira, escura no fundo. Sai da diferença entre a distância da água e a do chão, no [buffer de profundidade](/conceitos/buffer-de-profundidade-em-jogos).
4. **Espuma** onde a água encosta em algo, com a mesma diferença.

O mar ao entardecer, só com os dois primeiros itens:

```cpp mar.cpp
#include <algorithm>
#include <cmath>
#include <print>
#include <string>

struct V3 { float x, y, z; };
float escalar(V3 a, V3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
V3 unitario(V3 v) { float t = std::sqrt(escalar(v, v)); return {v.x / t, v.y / t, v.z / t}; }

const V3 sol = unitario({0, 0.35f, 1});

float ceu(V3 d) { return escalar(d, sol) > 0.985f ? 1.6f : 0.45f - 0.3f * std::max(d.y, 0.0f); }

V3 onda(float x, float z, float t) {                            // a inclinação vem da soma de três ondas
  float ix = 0.10f * std::cos(x * 1.7f + t) + 0.06f * std::cos(x * 3.1f - z * 2.3f + t * 1.7f);
  float iz = 0.16f * std::cos(z * 2.1f + x * 0.6f - t * 1.3f) - 0.06f * std::cos(x * 3.1f - z * 2.3f + t * 1.7f);
  return unitario({-ix, 1, -iz});
}

int main() {
  for (int j = 0; j < 20; ++j) {
    std::string linha;
    for (int i = 0; i < 64; ++i) {
      V3 d = unitario({(i + 0.5f) / 32 - 1, 0.62f - (j + 0.5f) / 20 * 1.3f, 1});
      float tom;
      if (d.y > 0) tom = ceu(d);
      else {
        float dist = 1.5f / std::max(-d.y, 0.02f);
        V3 n = onda(d.x * dist, d.z * dist, 1.0f);
        float c = -escalar(d, n);
        V3 r{d.x + 2 * c * n.x, d.y + 2 * c * n.y, d.z + 2 * c * n.z};      // o reflexo
        float fresnel = 0.02f + 0.98f * std::pow(1 - std::clamp(c, 0.0f, 1.0f), 5.0f);
        tom = ceu(r) * fresnel + 0.06f * (1 - fresnel);                     // reflexo e cor do fundo
      }
      linha += " .:-=+*#%@"[std::clamp(int(tom * 9.9f), 0, 9)];
    }
    std::println("{}", linha);
  }
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra mar.cpp -o mar && ./mar
```

```text saída
----------------------::::::::::::::::::::----------------------
-----------------------------@@@@@@-----------------------------
---------------------------@@@@@@@@@@---------------------------
--------------------------@@@@@@@@@@@@--------------------------
--------------------------@@@@@@@@@@@@--------------------------
---------------------------@@@@@@@@@@---------------------------
=======----------------------@@@@@@----------------------=======
================================================================
================================================================
================================================================
==--..-..::=======....:.-======:*#.+#:=======:...:.:=======-..::
=-::-:...::........-===--===-----:+.++=. ...:::-----======-::.::
----:..  ......   ........:----::--====--:::::............  ....
.....:-===-::..::-----::...::::.+--   .....          ......:::::
..     ....          .......----=..:::::::::::::::..............
::...                             ..         ...................
... ...........                                                 
............          ...... :...                               
.....          ............. :....                              
             .............  ........                            
```

Perto do horizonte o mar copia o céu, e a seus pés ele escurece: é o Fresnel. O caminho de brilho abaixo do sol é formado pelas ondas que, por acaso, estão inclinadas do jeito certo.

Para ondas que levantam de verdade, a malha precisa se mexer no [vertex shader](/conceitos/vertex-e-fragment-shaders). A mesma soma de ondas serve, e a mais usada em jogos é a de Gerstner, que deixa as cristas pontudas.

| Água | Técnica |
| --- | --- |
| Poça | Plano com reflexo |
| Lago | Normais em movimento, cor pela profundidade |
| Mar | Malha com várias ondas somadas |
| Rio | Textura que anda na direção da correnteza |

> [!atencao] O barco fora da onda
>
> Se as ondas só existem no shader, a CPU não sabe onde está a superfície, e o barco afunda ou voa. A função da altura precisa existir **nos dois lados**, em GLSL e em C++, com os mesmos números e o mesmo relógio.
