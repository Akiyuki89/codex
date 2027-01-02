> [!definicao]
>
> **Rasterizar** é descobrir quais pontos da tela um triângulo cobre. Para cada ponto, três contas dizem se o **centro** dele está do lado de dentro de cada borda. Os pontos aprovados viram fragmentos e seguem para receber cor.

> [!analogia] O risco no ponto cruz
>
> A avó desenha uma estrela a lápis sobre o pano quadriculado. Na hora de bordar, não existe meio quadradinho. Para cada um, ela decide: **o meio dele caiu dentro do risco?** Se caiu, borda. De perto a borda é uma escadinha. De longe, é uma estrela.

```animacao
risco-no-ponto-cruz-cpp
```

## A conta da borda

Para uma borda que vai de A até B, e um ponto P:

borda(A, B, P) = (Bx − Ax) × (Py − Ay) − (By − Ay) × (Px − Ax)

O **sinal** diz de que lado da linha P está. Se os três sinais concordam, P está dentro. O valor tem outro uso: ele é o dobro da área do triângulo A, B, P. Dividindo os três pela área total saem os [pesos baricêntricos](/conceitos/ponto-dentro-de-triangulo-e-coordenadas-baricentricas), que somam 1.

## O rasterizador

```cpp raster.h
#pragma once
#include <algorithm>
#include <cmath>

struct P { float x, y; };

inline float borda(P a, P b, P p) { return (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x); }

// Borda de cima ou da esquerda: o ponto exatamente em cima dela é nosso. Com y para baixo.
inline bool decide(P a, P b) { return (a.y == b.y && b.x > a.x) || b.y < a.y; }

// Chama pintar(x, y, pesoA, pesoB, pesoC) para cada ponto coberto.
template <class F>
void triangulo(P a, P b, P c, int largura, int altura, bool comRegra, F pintar) {
  float area = borda(a, b, c);
  if (area < 0) { std::swap(b, c); area = -area; }
  if (area == 0) return;

  // só a caixa em volta do triângulo precisa ser visitada
  int x0 = std::max(0, int(std::floor(std::min({a.x, b.x, c.x})))), x1 = std::min(largura - 1, int(std::max({a.x, b.x, c.x})));
  int y0 = std::max(0, int(std::floor(std::min({a.y, b.y, c.y})))), y1 = std::min(altura - 1, int(std::max({a.y, b.y, c.y})));

  auto passa = [&](float v, P i, P f) { return v > 0 || (v == 0 && (!comRegra || decide(i, f))); };
  for (int y = y0; y <= y1; ++y)
    for (int x = x0; x <= x1; ++x) {
      P p{x + 0.5f, y + 0.5f};
      float wa = borda(b, c, p), wb = borda(c, a, p), wc = borda(a, b, p);
      if (passa(wa, b, c) && passa(wb, c, a) && passa(wc, a, b)) pintar(x, y, wa / area, wb / area, wc / area);
    }
}
```

Um teste com um triângulo que tem um tom em cada canto:

```cpp tons.cpp
#include <print>
#include <string>
#include <vector>
#include "raster.h"

int main() {
  constexpr int L = 60, A = 16;
  std::vector<std::string> tela(A, std::string(L, ' '));
  triangulo({2, 15}, {30, 0}, {58, 12}, L, A, true, [&](int x, int y, float a, float b, float c) {
    tela[y][x] = ".:-=+*#%@"[int((a * 0.0f + b * 0.4f + c * 1.0f) * 8 + 0.5f)];
  });
  for (const auto& l : tela) std::println("{}", l);
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra tons.cpp -o tons && ./tons
```

```text saída
                             ==                             
                           ====++                           
                         ======+++++                        
                       -=======++++++*                      
                      -=======+++++++***                    
                    ---=======+++++++******                 
                  -----======+++++++*******##               
                ------=======+++++++*******####             
              :-------=======++++++*******#######%          
            :::------=======+++++++*******#######%%%        
          ::::-------=======+++++++******#######%%%%%%      
         :::::-------======+++++++*******#######%%%%%%%@@   
       ::::::-------=======+++++++*******#######%           
     .:::::::-------=======+++                              
   ...:::::                                                 
                                                            
```

Ninguém calculou "a cor no meio do caminho". Os pesos fizeram isso: perto do canto direito o peso dele é quase 1, e o tom dele domina. Coordenadas de imagem, normais e profundidade são espalhadas do mesmo modo.

## O ponto em cima da risca

Dois triângulos vizinhos dividem uma borda. E se o centro de um ponto cair **exatamente** nela? Se os dois aceitarem, ele é pintado duas vezes. Com um vidro, aparece um risco mais escuro. Se nenhum aceitar, surge um furo.

As GPUs usam um desempate: só vale o ponto em borda **de cima** ou **da esquerda**. Como a borda que é esquerda de um é direita do outro, sempre há um dono:

```cpp borda.cpp
#include <map>
#include <print>
#include <utility>
#include "raster.h"

int main() {
  for (bool regra : {false, true}) {
    std::map<std::pair<int, int>, int> vezes;
    auto conta = [&](int x, int y, float, float, float) { ++vezes[{x, y}]; };
    triangulo({0, 0}, {10, 0}, {10, 10}, 20, 20, regra, conta);        // um quadrado de 10 x 10
    triangulo({0, 0}, {10, 10}, {0, 10}, 20, 20, regra, conta);        // cortado na diagonal
    int repetidos = 0;
    for (auto& [ponto, n] : vezes) repetidos += n > 1;
    std::println("{}: {} pontos cobertos, {} pintados duas vezes", regra ? "com a regra" : "sem a regra", vezes.size(), repetidos);
  }
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra borda.cpp -o borda && ./borda
```

```text saída
sem a regra: 100 pontos cobertos, 10 pintados duas vezes
com a regra: 100 pontos cobertos, 0 pintados duas vezes
```

Os dez repetidos são os da diagonal. Com a regra, os cem pontos do quadrado têm um dono cada.

## Perspectiva: misturar certo

No chão de uma estrada, a metade do caminho **na tela** não é a metade do caminho **no mundo**: a parte de longe está espremida. Misturar a coordenada da imagem direto pelos pesos entorta a textura. O conserto é misturar valor ÷ w e 1 ÷ w, e dividir um pelo outro no fim:

```cpp persp.cpp
#include <print>

int main() {
  const float w0 = 1, w1 = 4;                 // começo da estrada perto, fim longe
  const float u0 = 0, u1 = 100;               // metros marcados na textura
  for (float t : {0.0f, 0.25f, 0.5f, 0.75f, 1.0f}) {
    float torto = u0 + (u1 - u0) * t;
    float certo = ((1 - t) * u0 / w0 + t * u1 / w1) / ((1 - t) / w0 + t / w1);
    std::println("{:>3.0f}% da tela: direto {:>3.0f} m, corrigido {:>5.1f} m", t * 100, torto, certo);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra persp.cpp -o persp && ./persp
```

```text saída
  0% da tela: direto   0 m, corrigido   0.0 m
 25% da tela: direto  25 m, corrigido   7.7 m
 50% da tela: direto  50 m, corrigido  20.0 m
 75% da tela: direto  75 m, corrigido  42.9 m
100% da tela: direto 100 m, corrigido 100.0 m
```

No meio da tela você ainda está nos primeiros 20 metros. A GPU faz essa correção sozinha para tudo que sai do vertex shader. Os primeiros jogos 3D de console pulavam a conta para economizar, e por isso as texturas deles ondulam.

## Serrilhado

Um ponto está dentro ou fora, e a borda vira escada. O **MSAA** testa vários lugares dentro de cada ponto, 4 por exemplo, e mistura a cor na proporção. Há outras técnicas em [Pós-processamento](/conceitos/pos-processamento-bloom-tone-mapping-e-anti-aliasing).

Juntando este rasterizador ao [buffer de profundidade](/conceitos/buffer-de-profundidade-em-jogos) e a uma câmera, você tem o [renderizador por software](/conceitos/projeto-renderizador-por-software) que aparece nos projetos.

> [!atencao] Triângulos menores que um ponto
>
> Um modelo detalhado visto de longe tem triângulos que não cobrem o centro de ponto nenhum. Eles custam o vertex shader e não pintam nada. Pior, as GPUs sombreiam em blocos de 2 × 2 pontos, e um triângulo minúsculo paga o bloco inteiro. Troque o modelo por um mais leve conforme a distância.
