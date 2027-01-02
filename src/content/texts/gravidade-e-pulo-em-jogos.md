> [!definicao]
>
> **Gravidade**, no jogo, é uma conta pequena repetida a cada quadro: a velocidade para baixo aumenta um pouco. **Pulo** é uma mudança súbita: a velocidade passa a apontar para cima. O resto da curva aparece sozinho, porque a gravidade vai comendo esse impulso.

> [!analogia] A bola jogada para cima
>
> Jogue uma bolinha para o alto. Ela sai depressa, vai perdendo força, **para um instante** lá em cima e volta cada vez mais rápida. Ninguém empurrou a bola no caminho. Foi um empurrão só, no começo, e a terra puxando o tempo todo.

```animacao
bola-jogada-para-cima-cpp
```

## Velocidade que muda

No andar, a velocidade era fixa. Agora ela também varia. São duas linhas, nesta ordem:

```cpp
velocidadeY += gravidade * dt;    // a velocidade muda
y += velocidadeY * dt;            // a posição muda
```

Faça uma conta com números redondos: gravidade 1.000, pulo de 400 para cima (na tela, **-400**), e `dt` de 0,1 segundo.

| Instante | Velocidade | Altura acima do chão |
| --- | --- | --- |
| 0,1 s | -400 + 100 = -300 | 30 |
| 0,2 s | -200 | 50 |
| 0,3 s | -100 | 60 |
| 0,4 s | 0 | 60 |
| 0,5 s | 100 | 50 |
| 0,6 s | 200 | 30 |
| 0,7 s | 300 | 0 |

Subiu, parou no alto, desceu. O passo grande serve para a conta caber na mão; no jogo ele é seis vezes menor.

## O código do pulo

```cpp pulo.h
#pragma once
#include <algorithm>

struct Heroi {
  float y = 100;                // a posição dos pés
  float vy = 0;
  bool noChao = true;
};

constexpr float CHAO = 100, GRAVIDADE = 900, PULO = -300, QUEDA_MAXIMA = 500;

inline void atualizar(Heroi& h, bool querPular, float dt) {
  if (querPular && h.noChao) {      // só pula quem está apoiado
    h.vy = PULO;
    h.noChao = false;
  }
  h.vy = std::min(h.vy + GRAVIDADE * dt, QUEDA_MAXIMA);
  h.y += h.vy * dt;
  if (h.y >= CHAO) {                // chegou ao chão
    h.y = CHAO;
    h.vy = 0;
    h.noChao = true;
  }
}
```

Um teste aperta pular no primeiro quadro e desenha a altura de três em três quadros:

```cpp teste.cpp
#include <print>
#include <string>
#include "pulo.h"

int main() {
  Heroi h;
  float maisAlto = h.y;
  for (int q = 0; q < 42; ++q) {
    atualizar(h, q == 0 || q == 15, 1.0f / 60);      // tenta pular de novo no ar
    maisAlto = std::min(maisAlto, h.y);
    if (q % 3 == 0) std::println("{:>2} {}*", q, std::string(size_t(100 - h.y), ' '));
  }
  std::println("subiu {:.1f} pontos", 100 - maisAlto);
}
```

```bash
g++ -std=c++23 teste.cpp -o teste && ./teste
```

```text saída
 0     *
 3                  *
 6                             *
 9                                     *
12                                           *
15                                               *
18                                                *
21                                               *
24                                            *
27                                       *
30                                *
33                      *
36          *
39 *
subiu 47.5 pontos
```

Incline a cabeça para a direita e verá o arco. O segundo aperto, no quadro 15, foi ignorado: Faísca estava no ar.

## Escolher a altura, não a gravidade

Ninguém sabe de cabeça o que é "gravidade 900". Mas todo mundo sabe dizer "quero pular 64 pontos e chegar lá em cima em 0,4 segundo". Duas contas traduzem um no outro:

- gravidade = 2 × altura ÷ tempo²
- impulso = 2 × altura ÷ tempo

Com 64 e 0,4: a gravidade é 128 ÷ 0,16 = **800**, e o impulso é 128 ÷ 0,4 = **320** para cima. Assim o pulo nasce do tamanho das plataformas, que é o que importa na hora de montar a fase.

No papel, o pulo do teste acima chegaria a 50 pontos. No jogo saiu 47,5, porque o tempo anda em degraus de 1/60 de segundo e cada degrau come um pedacinho. Deixe uma folga ao medir as plataformas.

## Ajustes que mudam a sensação

| Ajuste | O que a pessoa sente |
| --- | --- |
| Gravidade maior na descida | Pulo firme, sem flutuar |
| Soltar o botão corta a subida (`vy *= 0.5`) | Toque curto, pulo curto |
| Velocidade máxima de queda | Dá tempo de ver onde vai cair |
| Aceitar o pulo um tiquinho antes de tocar o chão | O botão "obedece" |

Os dois truques mais famosos, que fazem um pulo parecer justo, têm artigo próprio: [Coyote time e buffer](/conceitos/pulo-que-responde-bem-coyote-time-e-buffer).

## Chão que não é uma linha

Aqui o chão é o número 100. Em uma fase de verdade, o chão é qualquer parede em que você bate **descendo**. Junte este artigo com o anterior: mova no eixo y, resolva a batida e, se ele estava descendo, marque `noChao = true`. É o que o [mapa de ladrilhos](/conceitos/mapas-de-ladrilhos-tilemaps) faz.

> [!atencao] O pulo infinito
>
> Se `noChao` nunca volta a `false`, a pessoa voa apertando espaço. Ele precisa ser recalculado **em todo quadro**, inclusive quando o herói anda para fora da beirada sem pular.
