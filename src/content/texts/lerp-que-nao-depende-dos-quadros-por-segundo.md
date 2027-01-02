> [!definicao]
>
> Chegar perto do alvo "um pouco a cada quadro" dá um movimento macio, usado em toda câmera. O defeito: mais quadros por segundo, mais aproximações, mais rapidez. A versão correta faz a distância cair **na mesma proporção por segundo**, com qualquer número de quadros.

> [!analogia] O café esfriando
>
> Um café quente perde calor depressa no começo e devagar no fim. Em 5 minutos, a diferença para o ar da sala cai pela metade. Em mais 5, pela metade de novo. O café não quer saber **quantas vezes** você enfia o termômetro: uma ou cem, às 8h10 ele está na mesma temperatura.

```animacao
cafe-esfriando-cpp
```

## O defeito, com números

A câmera está a 100 pontos do herói. A cada quadro, `x += (alvo - x) * 0.05f`. Sobra 95% da distância por quadro. Depois de um segundo:

- a 30 quadros: 100 × 0,95³⁰ ≈ **21** pontos
- a 60 quadros: 100 × 0,95⁶⁰ ≈ **5** pontos
- a 144 quadros: quase **0**

O mesmo jogo, três câmeras diferentes.

## O conserto que não conserta

A ideia natural é pôr `dt` na conta: `x += (alvo - x) * 3 * dt`. Fica muito melhor, mas não igual. Cada quadro tira uma fração do que **sobrou**, e fatias pequenas somadas não dão o mesmo que uma fatia grande. Pior: em uma travada com `dt` de 0,5, a fração vira 1,5, e a câmera **passa do alvo**.

## A conta certa

Pense na **sobra**. Se em um segundo ela deve virar 5% do que era, então em meio segundo vira √0,05, em um terço de segundo a raiz cúbica, e assim por diante. Elevar um número a uma fração do tempo é o trabalho da função exponencial:

sobra = sobra × **exp(−rapidez × dt)**

```cpp compara.cpp
#include <cmath>
#include <print>

float errado(float x, float alvo, float) { return x + (alvo - x) * 0.05f; }
float quase(float x, float alvo, float dt) { return x + (alvo - x) * 3 * dt; }
float certo(float x, float alvo, float dt) { return alvo + (x - alvo) * std::exp(-3 * dt); }

int main() {
  std::println("distância que sobra de 100 depois de 1 segundo:");
  std::println("{:>4} fps | {:>10} | {:>10} | {:>10}", "", "5% fixo", "3 * dt", "exp");
  for (int fps : {10, 30, 60, 144}) {
    float a = 0, b = 0, c = 0, dt = 1.0f / fps;
    for (int q = 0; q < fps; ++q) {
      a = errado(a, 100, dt);
      b = quase(b, 100, dt);
      c = certo(c, 100, dt);
    }
    std::println("{:>4} fps | {:>10.2f} | {:>10.2f} | {:>10.2f}", fps, 100 - a, 100 - b, 100 - c);
  }
  std::println("travada de 0,5 s: quase = {:.0f}, certo = {:.0f}", quase(0, 100, 0.5f), certo(0, 100, 0.5f));
}
```

```bash
g++ -std=c++23 compara.cpp -o compara && ./compara
```

```text saída
distância que sobra de 100 depois de 1 segundo:
     fps |    5% fixo |     3 * dt |        exp
  10 fps |      59.87 |       2.82 |       4.98
  30 fps |      21.46 |       4.24 |       4.98
  60 fps |       4.61 |       4.61 |       4.98
 144 fps |       0.06 |       4.82 |       4.98
travada de 0,5 s: quase = 150, certo = 78
```

Só a última coluna é igual em todas as linhas. E na travada, a versão do meio foi parar em 150, passando 50 do alvo; a certa nunca passa.

## Meia-vida: um número que se entende

"Rapidez 3" não diz muito. "A distância cai pela metade a cada 0,2 segundo" diz. Esse tempo se chama **meia-vida**, e a conta com ela usa potência de 2:

```cpp suave.h
#pragma once
#include <cmath>

// A cada `meiaVida` segundos, a distância até o alvo cai pela metade.
inline float aproximar(float atual, float alvo, float meiaVida, float dt) {
  return alvo + (atual - alvo) * std::exp2(-dt / meiaVida);
}
```

Confira na mão. Distância 100, meia-vida 0,2 s:

| Tempo | Sobra |
| --- | --- |
| 0,2 s | 50 |
| 0,4 s | 25 |
| 0,6 s | 12,5 |
| 1,0 s | 3,1 |

Em dois passos de 0,1 s, cada um multiplica por 0,707: 100 → 70,7 → **50**. Deu o mesmo que um passo de 0,2. É exatamente isso que queríamos.

## Valores para começar

| Coisa | Meia-vida |
| --- | --- |
| Câmera que segue o herói | 0,10 a 0,20 s |
| Barra de energia descendo | 0,05 a 0,10 s |
| Zoom | 0,15 a 0,30 s |
| Objeto sendo arrastado pelo mouse | 0,02 a 0,05 s |

São pontos de partida, para você ajustar jogando.

## Ele nunca chega

A distância cai pela metade para sempre, sem virar zero. Na tela não se nota. Em código, `if (x == alvo)` talvez nunca seja verdade. Quando a diferença ficar menor que meio ponto, encoste: `if (std::abs(alvo - x) < 0.5f) x = alvo;`. Mais em [Comparar números com tolerância](/conceitos/comparar-numeros-com-tolerancia).

> [!nao] E se eu quiser chegar em um tempo certo?
>
> Então não é este o caso. Guarde o começo e use lerp com t de 0 a 1 e um easing, como em [Interpolação](/conceitos/interpolacao-lerp-slerp-e-easing). Este aqui serve para alvo que **se mexe** o tempo todo.

> [!atencao] Fórmulas herdadas
>
> Muito código na internet traz `lerp(a, b, rapidez * dt)`. É a coluna do meio da tabela. Funciona de longe, e muda a sensação do jogo entre o seu computador e o de quem joga.
