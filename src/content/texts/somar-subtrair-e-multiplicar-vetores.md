> [!definicao]
>
> As contas com vetores são feitas **eixo por eixo**: x com x, y com y. **Somar** junta movimentos, **subtrair** descobre o caminho entre dois pontos e **multiplicar por um número** muda o tamanho do passo.

> [!analogia] O barco no rio
>
> Você rema **para a outra margem**, e a correnteza empurra **rio abaixo**. O barco não escolhe um dos dois: faz os dois ao mesmo tempo e chega na diagonal. Somar vetores é isso. Cada empurrão entra com a sua parte.

```animacao
barco-no-rio-cpp
```

## As três contas na mão

**Somar.** O remo leva (0, 3) por minuto e a correnteza (2, 0). Juntos: (0 + 2, 3 + 0) = **(2, 3)**.

**Subtrair.** Faísca em (2, 3), bateria em (6, 6). O caminho é destino menos origem: (6 − 2, 6 − 3) = **(4, 3)**. Na ordem trocada dá (-4, -3), que aponta para o lado contrário.

**Multiplicar.** Metade do caminho: (4, 3) × 0,5 = **(2, 1,5)**. Por 2, o dobro. Por -1, a volta.

| Conta | No jogo |
| --- | --- |
| a + b | Velocidade do herói mais vento, posição mais passo |
| alvo − eu | Para onde mirar, perseguir ou olhar |
| v × número | Velocidade por segundo virando passo do quadro |
| a + (b − a) × 0,5 | O ponto no meio dos dois |
| eu − alvo | Fugir |

## Em C++, com operadores

Com a [sobrecarga de operadores](/conceitos/sobrecarga-de-operadores-em-cpp), a conta do papel e a do código ficam iguais:

```cpp vetor.h
#pragma once

struct V2 {
  float x = 0, y = 0;
  friend constexpr V2 operator+(V2 a, V2 b) { return {a.x + b.x, a.y + b.y}; }
  friend constexpr V2 operator-(V2 a, V2 b) { return {a.x - b.x, a.y - b.y}; }
  friend constexpr V2 operator*(V2 a, float n) { return {a.x * n, a.y * n}; }
  constexpr V2& operator+=(V2 b) { return *this = *this + b; }
  bool operator==(const V2&) const = default;
};
```

Faísca atravessa um salão com três ventiladores. Ele anda para a direita, e em um trecho o vento empurra para baixo:

```cpp vento.cpp
#include <print>
#include "vetor.h"

int main() {
  V2 faisca{0, 0};
  const V2 andar{60, 0};                       // pontos por segundo
  const V2 vento{0, 40};
  const float dt = 0.5f;                       // passo grande, para caber na página

  for (int i = 1; i <= 6; ++i) {
    bool ventando = faisca.x >= 60 && faisca.x < 120;
    V2 velocidade = ventando ? andar + vento : andar;
    faisca += velocidade * dt;
    std::println("{:.1f} s: ({:>3}, {:>2}) {}", i * dt, faisca.x, faisca.y, ventando ? "vento" : "");
  }

  V2 porta{200, 60};
  V2 falta = porta - faisca;
  V2 meio = faisca + falta * 0.5f;
  std::println("até a porta faltam ({}, {}); o meio é ({}, {})", falta.x, falta.y, meio.x, meio.y);
}
```

```bash
g++ -std=c++23 vento.cpp -o vento && ./vento
```

```text saída
0.5 s: ( 30,  0) 
1.0 s: ( 60,  0) 
1.5 s: ( 90, 20) vento
2.0 s: (120, 40) vento
2.5 s: (150, 40) 
3.0 s: (180, 40) 
até a porta faltam (20, 20); o meio é (190, 50)
```

Ele desceu só enquanto o vento soprou, e em momento algum deixou de andar para a direita. Quem escreve o jogo não precisou de um caso especial para "andar com vento": somou e pronto.

Repare também em `faisca += velocidade * dt`. É a linha mais repetida da programação de jogos, e agora ela cabe em uma linha só, para dois ou três eixos.

## Recuo, empurrão e média

Alguns usos que aparecem cedo ou tarde:

- **Recuo de tiro:** some à velocidade a direção do tiro × -50.
- **Empurrar o inimigo:** (inimigo − explosão) dá o lado certo para ele voar.
- **Câmera entre dois jogadores:** (a + b) × 0,5.
- **Centro de um grupo:** some as posições de todos e multiplique por 1 ÷ quantidade.

As regras dessas contas, com desenho e demonstração, estão em [Somar e subtrair vetores](/conceitos/somar-e-subtrair-vetores) e [Multiplicar vetor por número](/conceitos/multiplicar-vetor-por-numero).

> [!nao] E vetor vezes vetor?
>
> Existem dois produtos diferentes, e cada um responde a uma pergunta própria. Estão em [Produto escalar e produto vetorial](/conceitos/produto-escalar-e-produto-vetorial). Algumas bibliotecas aceitam `a * b` multiplicando eixo por eixo, o que serve para misturar cores, não para direções.

> [!atencao] Destino menos origem
>
> Se o inimigo foge em vez de perseguir, a subtração está ao contrário. Guarde a frase: **aonde quero chegar menos onde estou**.
