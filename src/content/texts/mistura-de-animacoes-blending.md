> [!definicao]
>
> **Misturar animações** (em inglês, *blending*) é calcular, para cada osso, um valor **entre** o de duas animações. Com 30% de correr e 70% de andar, sai um andar apressado que ninguém gravou.

> [!analogia] Água morna
>
> A torneira da esquerda dá água fria, a da direita, quente. Não existe uma terceira torneira de água morna. Você abre um pouco de cada e acha o ponto. Mais quente? Abre uma e fecha a outra, **aos poucos**. Girando as duas de uma vez, leva um susto no banho.

```animacao
agua-morna-cpp
```

## Um osso por vez

O joelho está em 20 graus no andar e em 60 no correr. Com peso 0,25 para o correr: 20 × 0,75 + 60 × 0,25 = **30** graus. Repita em todos os ossos, com a pose **local** de cada um, e a pose misturada está pronta.

Ângulo exige um cuidado. De 350 para 10 graus são 20 de distância, e a média comum dá 180, para o lado oposto. A mistura precisa ir pelo [lado mais curto](/conceitos/atan2-virar-para-o-alvo). Em 3D, com [quaternions](/conceitos/quaternions-em-jogos), a regra equivalente é: se o produto escalar dos dois der negativo, inverta o sinal de um.

## O passo trocado

Aqui mora o erro mais comum. Andar tem um ciclo de 1 segundo, e correr, de 0,7. Se cada animação corre no seu próprio relógio, chega um momento em que uma está com o pé **direito** na frente e a outra com o **esquerdo**. A média entre os dois é... pernas juntas. O personagem desliza sem abrir o passo.

A cura é guardar uma **fase** só, de 0 a 1, que diz em que parte do ciclo os pés estão. As duas animações são lidas na **mesma fase**, e o ciclo misturado dura algo entre 1 e 0,7 segundo.

```cpp passos.cpp
#include <algorithm>
#include <cmath>
#include <numbers>
#include <print>
#include <string>

constexpr float VOLTA = 2 * std::numbers::pi_v<float>;
float andar(float fase) { return 25 * std::sin(fase * VOLTA); }      // ângulo da perna direita
float correr(float fase) { return 45 * std::sin(fase * VOLTA); }

int main() {
  const float peso = 0.5f, dt = 0.1f;
  const float cicloAndar = 1.0f, cicloCorrer = 0.7f;
  float fase = 0, maiorSolto = 0, maiorJunto = 0;
  std::println("tempo   cada um no seu relógio        mesma fase");
  for (int i = 0; i <= 20; ++i) {
    float t = i * dt;
    float solto = andar(t / cicloAndar) * (1 - peso) + correr(t / cicloCorrer) * peso;
    float junto = andar(fase) * (1 - peso) + correr(fase) * peso;
    auto barra = [](float g) { std::string s(21, ' '); s[10] = '|'; s[std::clamp(int(10.5f + g / 4), 0, 20)] = 'o'; return s; };
    std::println("{:.1f} s  {}        {}", t, barra(solto), barra(junto));
    if (t >= 0.8f && t <= 1.6f) maiorSolto = std::max(maiorSolto, std::abs(solto)), maiorJunto = std::max(maiorJunto, std::abs(junto));
    fase += dt / std::lerp(cicloAndar, cicloCorrer, peso);           // o ciclo também é misturado
  }
  std::println("maior abertura entre 0,8 e 1,6 s: {:.0f} graus soltos, {:.0f} juntos", maiorSolto, maiorJunto);
}
```

```bash
g++ -std=c++23 -Wall -Wextra passos.cpp -o passos && ./passos
```

```text saída
tempo   cada um no seu relógio        mesma fase
0.0 s            o                            o          
0.1 s            |     o                      |     o    
0.2 s            |       o                    |        o 
0.3 s            |    o                       |      o   
0.4 s           o|                            | o        
0.5 s       o    |                       o    |          
0.6 s      o     |                    o       |          
0.7 s         o  |                    o       |          
0.8 s            |o                        o  |          
0.9 s            |   o                        |  o       
1.0 s            | o                          |       o  
1.1 s           o|                            |       o  
1.2 s         o  |                            |    o     
1.3 s           o|                          o |          
1.4 s            | o                   o      |          
1.5 s            |   o               o        |          
1.6 s            |   o                  o     |          
1.7 s           o|                            o          
1.8 s       o    |                            |     o    
1.9 s     o      |                            |        o 
2.0 s        o   |                            |      o   
maior abertura entre 0,8 e 1,6 s: 18 graus soltos, 35 juntos
```

O `o` é a perna indo e voltando. Na coluna da esquerda, no meio da lista, ela quase para de abrir: as duas animações estão se anulando. Na direita, o balanço é igual do começo ao fim.

Para isso funcionar, as duas animações precisam **começar com o mesmo pé**. Combine com quem anima, ou marque no clipe o instante em que cada pé toca o chão.

## A rapidez escolhe o peso

O controle dá uma rapidez, e ela vira pesos. Grave parado (0), andar (1,5 metro por segundo) e correr (4):

| Rapidez | Mistura |
| --- | --- |
| 0,75 | 50% parado, 50% andar |
| 1,5 | 100% andar |
| 2,75 | 50% andar, 50% correr |
| 4 | 100% correr |

Essa régua com animações penduradas é um **blend space** de uma dimensão. Com duas, rapidez e direção, surge um quadrado: frente, trás, esquerda, direita, e o personagem anda na diagonal sem animação própria. Cada engine tem um nome e um editor para isso.

## Transição também é mistura

Passar de "parado" para "pular" em 0,15 segundo é misturar com um peso que vai de 0 a 1 nesse tempo. Quem controla esse peso é a [máquina de estados de animação](/conceitos/maquina-de-estados-de-animacao).

| Passagem | Duração comum |
| --- | --- |
| Para um golpe ou um pulo | De 0,05 a 0,1 s: a resposta importa mais |
| Entre andar e correr | De 0,2 a 0,3 s |
| De sentado para em pé | Não misture: grave a passagem |

## Quando a média não serve

Misturar "sentado" com "em pé" dá alguém flutuando de joelhos dobrados. A conta está certa, e a pose não existe no mundo real. Duas poses só se misturam bem se forem **parecidas** na intenção.

> [!nao] Mais de duas
>
> Com três animações, os pesos precisam somar 1, como as latas de tinta: 0,5, 0,3 e 0,2. Divida cada um pela soma antes de usar, e nenhum osso cresce nem encolhe.

> [!atencao] Misturar a pose global
>
> A média de duas posições de mão pode ficar mais perto do ombro do que o braço permite, e o braço encolhe. Misture os giros **locais** e calcule as posições depois.
