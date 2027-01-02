> [!definicao]
>
> **Comparar com tolerância** é trocar a pergunta "são iguais?" por "**a diferença é pequena o bastante para eu não ligar?**". Com números de vírgula, a primeira pergunta quase nunca é a que você quer fazer.

> [!analogia] A gaveta que precisa de folga
>
> Uma gaveta de 40,0 centímetros não entra em um vão de 40,0. A madeira incha, a serra treme. Por isso seu Tião deixa **dois milímetros de folga**. Ele não mede para ver se está igual: mede para ver se está **dentro da folga**. E a folga de uma gaveta não é a de um portão.

```animacao
gaveta-com-folga-cpp
```

## Iguais no papel, vizinhos na memória

```cpp igual.cpp
#include <cmath>
#include <print>

int main() {
  float a = 0;
  for (int i = 0; i < 10; ++i) a += 0.1f;           // dez passos de 0,1
  float b = 1.0f;
  std::println("a = {:.9f}", a);
  std::println("a == b ?              {}", a == b);
  std::println("perto o bastante ?    {}", std::abs(a - b) < 0.0001f);
}
```

```bash
g++ -std=c++23 igual.cpp -o igual && ./igual
```

```text saída
a = 1.000000119
a == b ?              false
perto o bastante ?    true
```

Uma porta que só abre quando `a == 1` nunca abriria. A causa está em [Ponto flutuante e precisão](/conceitos/ponto-flutuante-e-precisao).

## Duas folgas

**Absoluta:** uma distância fixa. "Menos de 0,001 de diferença." É a certa quando você conhece o tamanho das coisas.

**Relativa:** uma fração do número. "Menos de um milionésimo do maior dos dois." É a certa quando o número pode ser qualquer um. Entre 1.000.000 e 1.000.000,06 não existe nenhum `float`: exigir diferença menor que 0,001 ali seria pedir igualdade.

A relativa falha perto do zero, porque uma fração de zero é zero. Por isso a função mais usada junta as duas:

```cpp perto.h
#pragma once
#include <algorithm>
#include <cmath>

inline bool perto(float a, float b, float absoluta = 1e-5f, float relativa = 1e-5f) {
  float diferenca = std::abs(a - b);
  return diferenca <= absoluta || diferenca <= relativa * std::max(std::abs(a), std::abs(b));
}
```

Na mão, com folga relativa de 0,00001: entre 2.000.000 e 2.000.010 a diferença é 10, e a folga é 2.000.010 × 0,00001 ≈ **20**. Passa. Entre 2 e 2,1, a diferença é 0,1 e a folga é 0,00002. Não passa.

```cpp usa.cpp
#include <limits>
#include <print>
#include "perto.h"

int main() {
  std::println("2000000 e 2000010: {}", perto(2000000, 2000010));
  std::println("2 e 2.1:           {}", perto(2, 2.1f));
  std::println("0 e 0.000001:      {}", perto(0, 0.000001f));
  float maior = 2000000.0f + 0.1f;
  std::println("com epsilon puro, 2000000 e o vizinho: {}",
               std::abs(maior - 2000000.0f) < std::numeric_limits<float>::epsilon());
}
```

```bash
g++ -std=c++23 usa.cpp -o usa && ./usa
```

```text saída
2000000 e 2000010: true
2 e 2.1:           false
0 e 0.000001:      true
com epsilon puro, 2000000 e o vizinho: false
```

A última linha desfaz um mito. `std::numeric_limits<float>::epsilon()` **não** é "a tolerância dos floats". É a distância entre 1 e o próximo número. Para valores grandes ela é apertada demais, e dois vizinhos imediatos são considerados diferentes.

## De onde vem a folga

Do jogo, não da matemática:

| O que se compara | Folga que faz sentido |
| --- | --- |
| Posição na tela | 0,5 pixel: ninguém vê menos que isso |
| Posição em metros | 0,001: um milímetro |
| Ângulo para "já virou" | 0,5 grau |
| Direção de tamanho 1 | 0,0001 |
| Tempo | Meio quadro |

## Quando não precisa de folga

Boa parte das comparações de igualdade é, na verdade, uma passagem de limite:

| Em vez de | Escreva |
| --- | --- |
| `if (tempo == 3)` | `if (tempo >= 3)` |
| `if (vida == 0)` | `if (vida <= 0)` |
| `if (x == alvo)` ao andar | `if (falta <= passo) x = alvo` |
| Guardar 0,0 a 1,0 e comparar | Um `bool` ou um `enum` |

O `>=` também protege contra o valor que **pula** por cima. Com passos de 0,7 segundo, `tempo == 3` não acontece nunca, nem com números perfeitos.

Comparar com `==` é seguro quando o valor foi **copiado**, e não calculado: `if (velocidade == 0)` funciona se alguém escreveu `velocidade = 0`.

## Nos testes

As bibliotecas de teste trazem a comparação com folga: `EXPECT_NEAR(a, b, folga)` na GoogleTest e `WithinAbs` na Catch2. Veja [Testes com GoogleTest e Catch2](/conceitos/testes-com-googletest-e-catch2).

> [!nao] Igual em cadeia
>
> Com folga, a pode ser perto de b, e b perto de c, sem que a seja perto de c. Por isso não use `perto` para ordenar uma lista nem como chave de `map`: o contêiner supõe que a comparação é coerente e se perde.

> [!atencao] Folga que virou remendo
>
> Se um teste falha e a saída é aumentar a folga de 0,001 para 0,5, há um defeito escondido. Uma diferença grande não é arredondamento. Procure a conta errada antes de afrouxar.
