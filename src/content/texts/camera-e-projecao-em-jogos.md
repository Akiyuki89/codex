> [!definicao]
>
> Para uma cena 3D aparecer na tela são precisas duas matrizes. A **matriz da câmera** (*view*) leva o mundo para o ponto de vista de quem olha. A **matriz de projeção** achata esse espaço, fazendo o que está longe ficar menor.

> [!analogia] Os trilhos do trem
>
> Você está entre os trilhos, olhando para longe. Eles são paralelos, e no horizonte **se encontram**. Os dormentes têm todos o mesmo tamanho, e cada um parece menor que o anterior. Um está a 2 metros, outro a 4: o segundo aparece com a **metade** da largura. A perspectiva inteira está nessa divisão.

```animacao
trilhos-do-trem-cpp
```

## A conta do tamanho

O tamanho na tela é o tamanho real **dividido pela distância**, vezes um fator que depende do campo de visão. Em um quadro de 1080 linhas, com campo de visão vertical de 60°:

linhas = altura ÷ distância × (1080 ÷ 2) ÷ tan(30°)

Um Faísca de 1 metro a 5 metros: 1 ÷ 5 × 540 ÷ 0,577 = **187 linhas**. A 10 metros, a metade.

Sem o "dividido pela distância", sobra a projeção **ortográfica**: tudo fica do mesmo tamanho, esteja onde estiver.

| | Perspectiva | Ortográfica |
| --- | --- | --- |
| O longe encolhe | Sim | Não |
| Linhas paralelas | Se encontram | Continuam paralelas |
| Uso | Jogos em 3D | 2D, interface, mapa, editor, sombra do sol |

## As duas matrizes, à mão

```cpp camera.h
#pragma once
#include <cmath>
#include <numbers>

struct V3 { float x, y, z; };
inline V3 operator-(V3 a, V3 b) { return {a.x - b.x, a.y - b.y, a.z - b.z}; }
inline float escalar(V3 a, V3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
inline V3 vetorial(V3 a, V3 b) { return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x}; }
inline V3 unitario(V3 v) { float t = std::sqrt(escalar(v, v)); return {v.x / t, v.y / t, v.z / t}; }

struct Camera {
  V3 olho, direita, cima, frente;

  static Camera olharPara(V3 olho, V3 alvo) {              // o famoso lookAt
    V3 f = unitario(alvo - olho), d = unitario(vetorial(f, {0, 1, 0}));
    return {olho, d, vetorial(d, f), f};
  }
  // Onde o ponto está para quem olha: direita, cima, e z negativo para a frente.
  V3 ver(V3 p) const { V3 r = p - olho; return {escalar(r, direita), escalar(r, cima), -escalar(r, frente)}; }
};

struct Projecao {
  float fator, proporcao;
  static Projecao de(float graus, int largura, int altura) {
    return {1 / std::tan(graus * std::numbers::pi_v<float> / 360), float(largura) / altura};
  }
  // De -1 a 1 na tela. Só vale para pontos à frente.
  V3 tela(V3 v) const { float w = -v.z; return {v.x * fator / proporcao / w, v.y * fator / w, w}; }
};
```

`olharPara` monta três setas em ângulo reto: para a frente, para a direita e para cima. As duas últimas saem do [produto vetorial](/conceitos/produto-escalar-e-produto-vetorial). `ver` mede o ponto nessas três direções.

Repare que `ver` **subtrai** a posição da câmera. Nada no mundo se mexeu de verdade. Para a placa, a câmera está sempre parada na origem, e é o mundo que anda para o lado contrário.

```cpp trilhos.cpp
#include <print>
#include <string>
#include <vector>
#include "camera.h"

void quadro(float graus) {
  constexpr int L = 60, A = 13;
  Camera c = Camera::olharPara({0, 1.6f, 0}, {0, 1.0f, -10});
  Projecao p = Projecao::de(graus, L, A * 2);
  std::vector<std::string> tela(A, std::string(L, ' '));
  auto ponto = [&](V3 m, char letra) {
    V3 v = c.ver(m);
    if (v.z > -0.1f) return;                                    // atrás da câmera
    V3 t = p.tela(v);
    int x = int((t.x + 1) / 2 * L), y = int((1 - t.y) / 2 * A);
    if (x >= 0 && x < L && y >= 0 && y < A) tela[y][x] = letra;
  };
  for (float z = -1; z > -60; z -= 2)                           // dormentes de 3 m, a cada 2 m
    for (float x = -1.5f; x <= 1.5f; x += 0.02f) ponto({x, 0, z}, '-');
  for (float z = -1; z > -60; z -= 0.02f) { ponto({-1, 0, z}, '#'); ponto({1, 0, z}, '#'); }
  std::println("campo de visão de {} graus", graus);
  for (const auto& l : tela) std::println("{}", l);
}

int main() { quadro(50); quadro(90); }
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra trilhos.cpp -o trilhos && ./trilhos
```

```text saída
campo de visão de 50 graus
                                                            
                                                            
                                                            
                                                            
                                                            
                                                            
                           -####-                           
                          -##--##-                          
                        -###----###-                        
                        ##        ##                        
                     --##----------##--                     
                      ##            ##                      
                ----###--------------###----                
campo de visão de 90 graus
                                                            
                                                            
                                                            
                                                            
                                                            
                                                            
                            ####                            
                           ##--##                           
                          ##----##                          
                       --##------##--                       
                       ###        ###                       
                      ##            ##                      
                     ##              ##                     
```

O mesmo lugar, a mesma câmera, dois ângulos. Com 90 graus cabe mais mundo, e cada coisa fica menor.

## Campo de visão

| Valor vertical | Sensação |
| --- | --- |
| 20 a 35 graus | Luneta: tudo perto e achatado |
| 45 a 60 | Confortável em terceira pessoa |
| 60 a 75 | Primeira pessoa |
| Acima de 90 | Bordas esticadas, sensação de velocidade |

Cuidado com a palavra: alguns jogos mostram o ângulo **horizontal** no menu, e as bibliotecas costumam pedir o **vertical**. Em uma tela 16:9, 60 na vertical são uns 91 na horizontal.

Abrir o ângulo alguns graus quando o jogador corre é um truque antigo e eficaz de velocidade. Em primeira pessoa, deixe a pessoa regular: um ângulo estreito dá enjoo em muita gente.

## Perto e longe

A projeção tem também dois cortes: o plano próximo e o distante. O que está fora não é desenhado. A tentação é pôr 0,001 e 100.000 "para garantir", e isso estraga a precisão do [buffer de profundidade](/conceitos/buffer-de-profundidade-em-jogos). Comece com 0,1 e a distância que o jogo realmente mostra.

## No dia a dia

Ninguém escreve isso a cada projeto. A [GLM](/conceitos/glm-a-biblioteca-de-matematica-pronta) tem `glm::lookAt` e `glm::perspective`, e a raylib tem a `Camera3D`. No vertex shader, as três matrizes se juntam, da direita para a esquerda:

```glsl
gl_Position = projecao * camera * objeto * vec4(posicao, 1.0);
```

A divisão pela distância acontece logo depois, sozinha: a projeção deixa a distância no quarto número, o **w**, e a placa divide.

> [!atencao] Olhar reto para cima
>
> `olharPara` usa (0, 1, 0) como "cima". Se a câmera mira **exatamente** para cima ou para baixo, as duas setas ficam paralelas, o produto vetorial dá zero, e a tela vira `nan`. Limite a inclinação a 89 graus, ou troque o "cima" nesse caso.
