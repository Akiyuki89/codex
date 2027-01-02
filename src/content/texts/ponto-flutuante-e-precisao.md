> [!definicao]
>
> **Ponto flutuante** é o jeito como o computador guarda números com vírgula: um punhado fixo de algarismos e a posição da vírgula. Como os algarismos são limitados, quase todo número é guardado como o **vizinho mais próximo** que cabe. A diferença é minúscula, e em certos casos aparece na tela.

> [!analogia] As placas da estrada
>
> Saindo da cidade há uma placa a cada 100 metros. Mais adiante, uma a cada quilômetro. Lá longe, uma a cada dez. Se você só pode dizer onde está **pela placa mais próxima**, perto da cidade a resposta é ótima. Longe, dá para andar meia hora a pé e continuar "na mesma placa".

```animacao
placas-da-estrada-cpp
```

## Um número e o seu vizinho

Um `float` tem 24 casas **binárias** para os algarismos, o que dá uns sete algarismos decimais. Assim como 1/3 não cabe em 0,333…, 1/10 não cabe em binário. Este programa mostra a distância entre um número e o **próximo** que o float consegue guardar:

```cpp vizinhos.cpp
#include <cmath>
#include <print>

int main() {
  std::println("0.1f é guardado como {:.12f}", 0.1f);
  std::println("0.1 + 0.2 == 0.3 ? {}", 0.1 + 0.2 == 0.3);
  for (float metros : {1.0f, 1000.0f, 10000.0f, 100000.0f, 1000000.0f, 16777216.0f}) {
    float passo = std::nextafter(metros, INFINITY) - metros;
    std::println("a {:>8.0f} m da origem, o menor passo é {:.7f} m", metros, passo);
  }
}
```

```bash
g++ -std=c++23 vizinhos.cpp -o vizinhos && ./vizinhos
```

```text saída
0.1f é guardado como 0.100000001490
0.1 + 0.2 == 0.3 ? false
a        1 m da origem, o menor passo é 0.0000001 m
a     1000 m da origem, o menor passo é 0.0000610 m
a    10000 m da origem, o menor passo é 0.0009766 m
a   100000 m da origem, o menor passo é 0.0078125 m
a  1000000 m da origem, o menor passo é 0.0625000 m
a 16777216 m da origem, o menor passo é 2.0000000 m
```

Com 1 unidade valendo 1 metro, a 100 quilômetros da origem nada pode se mover menos de quase 8 milímetros por vez. A mil quilômetros, 6 centímetros: um personagem andando ali **dá pulinhos**, e a mão dele treme na tela, porque cada ponto do modelo é arredondado para uma placa diferente.

## O passo que some

```cpp longe.cpp
#include <print>

int main() {
  const float passo = 1.5f / 60;                    // anda 1,5 m por segundo, a 60 quadros
  for (float inicio : {0.0f, 100000.0f, 1000000.0f}) {
    float x = inicio;
    for (int q = 0; q < 60; ++q) x += passo;
    std::println("saindo de {:>7.0f}: andou {:.3f} m em um segundo", inicio, x - inicio);
  }
}
```

```bash
g++ -std=c++23 longe.cpp -o longe && ./longe
```

```text saída
saindo de       0: andou 1.500 m em um segundo
saindo de  100000: andou 1.406 m em um segundo
saindo de 1000000: andou 0.000 m em um segundo
```

Perto da origem, 1,5 metro. Longe, a mesma velocidade dá outra distância. A um milhão de metros o passo de 2,5 centímetros é menor que metade da distância entre duas placas, é arredondado para zero, e **o herói fica parado** com a tecla apertada.

## Erros que se somam

Somar 0,1 dez milhões de vezes não dá um milhão. Cada soma arredonda, e os restos se juntam:

```cpp acumula.cpp
#include <print>

int main() {
  float somando = 0;
  for (int i = 0; i < 10'000'000; ++i) somando += 0.1f;
  std::println("somando:       {:.1f}", somando);
  std::println("multiplicando: {:.1f}", 10'000'000 * 0.1f);
}
```

```bash
g++ -std=c++23 acumula.cpp -o acumula && ./acumula
```

```text saída
somando:       1087937.0
multiplicando: 1000000.0
```

Um relógio de jogo feito com `tempo += dt` em `float` sofre disso depois de algumas horas. Guarde o relógio em `double`, ou conte os passos em um inteiro e multiplique na hora de usar.

## NaN, o número que não é número

Zero dividido por zero, ou raiz de número negativo, dá **NaN**. Ele não derruba o programa. Passa adiante: NaN mais qualquer coisa é NaN. Uma posição estragada assim some da tela, e em seguida estraga quem encostar nela.

A pista: NaN é o único valor **diferente dele mesmo**. Nos testes, ponha uma armadilha cedo:

```cpp
assert(std::isfinite(pos.x) && std::isfinite(pos.y));
```

## O que fazer

| Problema | Saída |
| --- | --- |
| Mundo com mais de uns 10 quilômetros | Mover o mundo para perto do zero: [Origem flutuante](/conceitos/origem-flutuante-e-mundos-enormes) |
| Relógio de longa duração | `double`, ou contador inteiro |
| Dinheiro, pontos, vidas | Inteiro, sempre |
| Somar parcelas muito diferentes | As pequenas primeiro |
| Dois computadores com o mesmo resultado | [Ponto fixo](/conceitos/ponto-fixo-e-contas-repetiveis) |

Por que não usar `double` em tudo? Ele ocupa o dobro, e as placas de vídeo trabalham em `float`. O usual é `double` para a posição no mundo e para o tempo, e `float` para o resto.

> [!atencao] Índice feito de float
>
> `for (float x = 0; x < 1; x += 0.1f)` pode dar dez ou onze voltas, conforme o arredondamento. Conte com `int` e calcule `x = i * 0.1f` dentro do laço.
