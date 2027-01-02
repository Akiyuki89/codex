> [!definicao]
>
> Um **corpo rígido** é um objeto que anda e gira, mas **nunca entorta**. A distância entre dois pontos dele é sempre a mesma. Por isso, sabendo onde está o **centro** e qual é o **ângulo**, sabe-se onde está todo o resto.

> [!analogia] A cadeira de madeira
>
> Para contar ao irmão onde ficou a cadeira, você diz: "no meio da sala, virada para a janela". Não precisa dizer onde está cada perna. As pernas **vão junto**, porque a madeira não estica. Se fosse um puff de bolinhas, aí sim: cada sentada muda a forma, e a frase não daria conta.

```animacao
cadeira-de-madeira-cpp
```

## O que o corpo guarda

```cpp corpo.h
#pragma once
#include <array>
#include <cmath>

struct Vetor { float x = 0, y = 0; };

struct Corpo {
  Vetor pos;                 // onde está o centro
  float angulo = 0;          // quanto está virado, em radianos
  Vetor vel;                 // metros por segundo
  float giro = 0;            // radianos por segundo
  float invMassa = 0;        // 1 ÷ massa
  float invInercia = 0;      // o mesmo, para o giro
};

struct Caixa { float l, a; };   // a forma: metade da largura e metade da altura

// Um ponto medido a partir do centro vira um ponto do mundo.
inline Vetor noMundo(const Corpo& c, Vetor local) {
  float co = std::cos(c.angulo), se = std::sin(c.angulo);
  return {c.pos.x + local.x * co - local.y * se, c.pos.y + local.x * se + local.y * co};
}

inline std::array<Vetor, 4> cantos(const Corpo& c, Caixa k) {
  return {noMundo(c, {-k.l, -k.a}), noMundo(c, {k.l, -k.a}), noMundo(c, {k.l, k.a}), noMundo(c, {-k.l, k.a})};
}
```

Há dois grupos de dados. O **corpo** tem o movimento: lugar, ângulo, velocidades e massa. A **forma** tem só o contorno, medido a partir do centro. Separar os dois permite que um corpo tenha várias formas: um martelo é um cabo e uma cabeça que andam juntos.

A função `noMundo` gira o ponto e depois soma a posição do centro. É a mesma dupla de [translação e rotação](/conceitos/translacao-rotacao-e-escala) do módulo de matemática.

## Uma tábua rodando no ar

O programa joga uma tábua para a frente, girando, e desenha o contorno em quatro momentos:

```cpp tabua.cpp
#include <print>
#include <string>
#include <vector>
#include "corpo.h"

int main() {
  Corpo tabua{.pos = {2.5f, 2}, .angulo = 0, .vel = {4.5f, 7}, .giro = 2.1f, .invMassa = 1, .invInercia = 1};
  const Caixa forma{1.5f, 0.15f};
  const float dt = 1.0f / 60;
  std::vector<std::string> mapa(12, std::string(68, ' '));

  for (int q = 0; q <= 90; ++q) {
    if (q % 30 == 0)
      for (float t = -1; t <= 1; t += 0.05f) {               // risca a tábua de ponta a ponta
        Vetor p = noMundo(tabua, {t * forma.l, 0});
        size_t lin = size_t(p.y * 2), col = size_t(p.x * 6);
        if (lin < mapa.size() && col < 68) mapa[lin][col] = char('1' + q / 30);
      }
    tabua.vel.y -= 10 * dt;
    tabua.pos.x += tabua.vel.x * dt;
    tabua.pos.y += tabua.vel.y * dt;
    tabua.angulo += tabua.giro * dt;
  }
  for (size_t i = mapa.size(); i-- > 0;) std::println("{}", mapa[i]);
}
```

```bash
g++ -std=c++23 -Wall -Wextra tabua.cpp -o tabua && ./tabua
```

```text saída
                                                                    
                               22    33                             
                             222      33                            
                           222         333                          
                          22             333                        
                        222                333                      
                        2                    33                     
      111111111111111111                                            
                                                                    
                                              4444444444444444444   
                                                                    
                                                                    
```

O número diz o momento, de meio em meio segundo. O centro faz a curva de qualquer arremesso, e a tábua gira **em volta dele** sem que um atrapalhe o outro. Essa independência é o que torna o corpo rígido barato de simular: seis números por objeto, tenha ele quatro cantos ou quarenta.

## Os três tipos de corpo

Toda biblioteca de física oferece os mesmos três:

| Tipo | Quem o move | É empurrado? | Exemplos |
| --- | --- | --- | --- |
| **Estático** | Ninguém | Não | Chão, parede, prédio |
| **Cinemático** | O seu código, dando a velocidade | Não, mas empurra os outros | Elevador, porta, plataforma |
| **Dinâmico** | A física: forças e batidas | Sim | Caixa, bola, destroço |

```ramos
O que este objeto faz?
Nunca sai do lugar -> Estático
Segue um caminho que eu decidi -> Cinemático
Cai, rola e é empurrado -> Dinâmico
É o personagem do jogador -> Cinemático, com um controlador próprio
```

A última linha costuma surpreender. O porquê está em [Controlador de personagem com colisão](/conceitos/controlador-de-personagem-com-colisao).

## O centro de massa

O **centro de massa** é o ponto de equilíbrio: onde você apoiaria o objeto na ponta do dedo. Na caixa é o meio. No martelo fica perto da cabeça, que pesa mais. Um corpo solto gira sempre em volta desse ponto.

Se a posição do corpo for o canto do desenho, a caixa vai rodar como se estivesse pregada pela quina. Ao desenhar, desconte metade do tamanho; na raylib, é o parâmetro `origin` do `DrawTexturePro`.

> [!atencao] Teletransportar um corpo dinâmico
>
> Escrever `corpo.pos = novoLugar` a cada quadro briga com a física. O objeto não tem velocidade de verdade, atravessa paredes e empurra os outros de um jeito errado. Mude a **velocidade** ou dê um impulso, e deixe a posição por conta da simulação.
