> [!definicao]
>
> O processador trabalha como uma esteira: começa a instrução seguinte antes de acabar a atual. Diante de um `if`, ele ainda não sabe a resposta e **aposta** em um dos caminhos. Essa aposta se chama **predição de desvio**. Quando erra, desfaz o que adiantou e recomeça.

> [!analogia] O garçom que conhece o freguês
>
> Seu Tião entra no bar, e o garçom já vai servindo **o café de sempre**. Acertou: ninguém esperou. No sábado, ele pede suco. O garçom volta, joga o café fora e começa de novo. Com um freguês de costumes, adivinhar compensa. Com um que **muda de ideia todo dia, ao acaso**, metade dos cafés vai para a pia.

```animacao
garcom-que-adivinha-cpp
```

## O mesmo if, dados em outra ordem

O jogo conserta quem está com menos de 50 de vida. A lista é a mesma; em um caso ela está embaralhada, no outro, em ordem:

```cpp aposta.cpp
#include <print>
#include <random>
#include "medir.h"

volatile long sumidouro;

void consertar(const std::vector<int>& vidas) {
  long falta = 0, fracos = 0;
  for (int v : vidas) {
    if (v < 50) {                    // a aposta
      falta += 100 - v;
      fracos ^= falta;
    }
  }
  sumidouro = falta + fracos;
}

int main() {
  std::mt19937 dado(7);
  std::vector<int> vidas(2'000'000);
  for (int& v : vidas) v = dado() % 100;

  double a = medianaMs([&] { consertar(vidas); });
  std::ranges::sort(vidas);
  double b = medianaMs([&] { consertar(vidas); });
  std::println("embaralhada: {:5.2f} ms", a);
  std::println("em ordem:    {:5.2f} ms ({:.1f} vezes menos)", b, a / b);
}
```

```bash
g++ -std=c++23 -O2 aposta.cpp -o aposta && ./aposta
```

```text saída
embaralhada:  6.85 ms
em ordem:     0.67 ms (10.2 vezes menos)
```

Em ordem, a resposta do `if` é "sim, sim, sim..." até a metade, e "não, não, não..." dali em diante. O processador erra uma ou duas vezes em dois milhões. Embaralhada, é cara ou coroa.

O `medir.h` é o de [Medir antes de otimizar](/conceitos/medir-antes-de-otimizar-em-cpp).

## Contar os erros

O `cachegrind` também imita a aposta e conta os enganos:

```bash
valgrind --tool=cachegrind --cache-sim=no --branch-sim=yes ./erros          # embaralhada
valgrind --tool=cachegrind --cache-sim=no --branch-sim=yes ./erros ordem
```

```text saída
embaralhada
Branches:       5,701,786  (5,696,533 cond + 5,253 ind)
Mispredicts:    1,016,419  (1,015,241 cond + 1,178 ind)
Mispred rate:        17.8% (     17.8%     +  22.4%   )
em ordem
Branches:       6,002,160  (5,996,907 cond + 5,253 ind)
Mispredicts:       14,597  (   13,419 cond + 1,178 ind)
Mispred rate:         0.2% (      0.2%     +  22.4%   )
```

O `erros` passa dez vezes por 200 mil vidas com o mesmo `if`. `cond` são os desvios com condição, e `Mispredicts`, as apostas perdidas. Embaralhada, o programa erra perto de um milhão de vezes: a metade das apostas do `if`.

## Tirar a aposta

Se o corpo do `if` é uma conta curta, dá para fazer a conta **sempre** e aproveitar só quando interessa. O compilador faz isso sozinho em muitos casos. Este laço só soma:

```cpp curta.cpp
#include <print>
#include <random>
#include "medir.h"

volatile long sumidouro;

int main() {
  std::mt19937 dado(7);
  std::vector<int> vidas(2'000'000);
  for (int& v : vidas) v = dado() % 100;
  auto somar = [&] { int falta = 0; for (int v : vidas) if (v < 50) falta += 100 - v; sumidouro = falta; };

  double a = medianaMs(somar);
  std::ranges::sort(vidas);
  double b = medianaMs(somar);
  std::println("embaralhada: {:5.2f} ms", a);
  std::println("em ordem:    {:5.2f} ms", b);
}
```

```bash
g++ -std=c++23 -O2 curta.cpp -o curta && ./curta
```

```text saída
embaralhada:  0.92 ms
em ordem:     0.91 ms
```

Os dois tempos ficaram parecidos: não há mais aposta no programa gerado. No primeiro exemplo isso não aconteceu, porque a segunda conta depende da primeira e o compilador preferiu manter o desvio. À mão, a ideia é esta:

```cpp semif.cpp
#include <print>

int main() {
  int falta = 0;
  for (int v : {10, 80, 30, 95}) {
    int fraco = v < 50;              // 1 ou 0
    falta += fraco * (100 - v);      // multiplicar por 0 apaga
  }
  std::println("{}", falta);
}
```

```bash
g++ -std=c++23 semif.cpp -o semif && ./semif
```

```text saída
160
```

Escreva primeiro a versão com `if`, que é mais clara. Só vá por aqui se a medida mandar.

## Nos jogos

- **Agrupe por tipo.** Uma lista misturada de aspiradores, drones e gatos faz cada chamada [virtual](/conceitos/a-vtable-como-a-chamada-virtual-acontece-em-cpp) ser uma aposta nova. Uma lista por tipo acerta todas.
- **Tire a pergunta do laço.** Se `modoNoturno` não muda durante o laço, pergunte uma vez, fora dele.
- **Separe por situação**, como em [Data-Oriented Design](/conceitos/data-oriented-design-em-cpp): a lista dos vivos não precisa de `if (vivo)`.
- `if (x) [[unlikely]]` avisa o **compilador** de que o caminho é raro. Ele põe aquele código longe, e o caminho comum fica em linha reta.

> [!atencao] Nem todo if é vilão
>
> Um `if` que dá quase sempre a mesma resposta, como `if (arquivo.falhou())`, custa perto de nada. O problema é o sorteio dentro de um laço enorme.
