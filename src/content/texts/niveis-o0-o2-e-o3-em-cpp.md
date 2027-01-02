> [!definicao]
>
> O **nível de otimização** diz ao compilador quanto esforço gastar para deixar o programa rápido. No GCC e no Clang ele se escreve `-O` e um número: `-O0` é nenhum, `-O2` é o normal de quem entrega, e `-O3` tenta ainda mais.

> [!analogia] Arrumar a mala
>
> Em dez segundos, você **joga tudo dentro**: dá para achar qualquer coisa, e a mala quase não fecha. Com dez minutos, **dobra e encaixa**. Com meia hora e **sacos a vácuo**, às vezes cabe mais, e às vezes os sacos ficam duros e atrapalham. Para uma troca de roupa rápida, ninguém quer o vácuo.

```animacao
arrumar-a-mala-cpp
```

## O mesmo código, cinco programas

```cpp mala.cpp
#include <cstdio>
#include "medir.h"

struct Bola { float x, y, vx, vy; };

void passo(std::vector<Bola>& bolas) {
  for (auto& b : bolas) {
    b.vy += 9.8f * 0.016f;
    b.x += b.vx * 0.016f;
    b.y += b.vy * 0.016f;
    if (b.y > 100) { b.y = 100; b.vy = -b.vy * 0.8f; }
  }
}

int main() {
  std::vector<Bola> bolas(100'000);
  for (std::size_t i = 0; i < bolas.size(); ++i) bolas[i] = {0, float(i % 100), 1, 0};
  double ms = medianaMs([&] { for (int i = 0; i < 20; ++i) passo(bolas); });
  std::printf("%6.1f ms", ms);
}
```

```bash
for nivel in -O0 -Og -O1 -O2 -O3; do
  g++ -std=c++23 $nivel mala.cpp -o mala
  echo "$nivel $(./mala)"
done
```

```text saída
-O0    4.4 ms
-Og    1.6 ms
-O1    1.7 ms
-O2    1.9 ms
-O3    1.2 ms
```

O `medir.h` é o de [Medir antes de otimizar](/conceitos/medir-antes-de-otimizar-em-cpp). O maior salto está em sair do `-O0`, em que cada `operator[]` e cada `begin()` da biblioteca padrão é uma chamada de verdade. Dali para cima, as diferenças deste laço são pequenas e mudam de ordem conforme a máquina. Por isso **nunca** se julga a velocidade de um código em C++ sem otimização.

## Cada posição do botão

| Opção | Para quê |
| --- | --- |
| `-O0` | Depurar. Cada linha do código existe no programa. Compila depressa |
| `-Og` | Depurar com alguma velocidade |
| `-O1` | Raro no dia a dia |
| `-O2` | Entregar. Bom equilíbrio entre velocidade e tamanho |
| `-O3` | Mais [vetorização](/conceitos/simd-em-cpp) e laços desenrolados. Programa maior |
| `-Os` e `-Oz` | O menor programa possível. Útil na web e em aparelhos pequenos |

No Visual Studio, os nomes são `/Od` para nenhum e `/O2` para entregar. Ele não tem um `/O3`.

Quase todo projeto tem duas versões prontas: **Debug** (`-O0 -g`) e **Release** (`-O3` ou `-O2`, com `NDEBUG`, que desliga os [asserts](/conceitos/asserts-e-static-assert-em-cpp)). Um jogo que roda a 5 quadros por segundo em Debug e a 200 em Release é normal. Muitos estúdios usam uma terceira, com `-O2 -g`, para jogar e ainda conseguir depurar.

## -O3 é sempre melhor?

Não. Ele desenrola laços e copia mais funções, e o programa cresce. Programa maior ocupa mais [cache](/conceitos/cache-da-cpu-e-localidade-em-cpp) de instruções. Em laços de contas, costuma ganhar; no resto, empata, e às vezes perde um pouco. Meça os dois e, na dúvida, fique no `-O2`. Dá também para usar `-O3` só nos arquivos pesados.

## -march=native

Essa opção libera **todas** as instruções do processador em que você compila. Ótima para um programa que só roda na sua máquina. Para distribuir, é uma armadilha: em um computador mais antigo, o programa fecha com "instrução ilegal". Escolha uma família, como `-march=x86-64-v3`, que pede AVX2 e vale para a maioria dos computadores da última década.

## -ffast-math, com pinça

Essa opção autoriza o compilador a tratar números com vírgula como se fossem exatos: trocar a ordem das somas, ignorar casos estranhos. Ganha velocidade e perde garantias. Uma delas é reconhecer o **NaN**, o "não é um número" que aparece ao dividir zero por zero:

```cpp pinca.cpp
#include <cmath>
#include <cstdio>

int main() {
  volatile float zero = 0;
  float x = zero / zero;
  std::printf("é NaN? %s\n", std::isnan(x) ? "sim" : "não");
}
```

```bash
g++ -std=c++23 -O2 pinca.cpp -o a && ./a
g++ -std=c++23 -O2 -ffast-math pinca.cpp -o b && ./b
```

```text saída
é NaN? sim
é NaN? não
```

Com a opção ligada, o compilador supõe que NaN não existe, e o teste que protegeria o jogo vira sempre "não". Se for usar, restrinja a um arquivo de contas puras.

> [!nao] O fim do -Ofast
>
> Ele é o `-O3` com `-ffast-math` escondido. O Clang já o marcou como ultrapassado, justamente porque muita gente o ligava sem saber da segunda parte.

> [!atencao] Teste a versão que vai sair
>
> Erros de memória e de [comportamento indefinido](/conceitos/comportamento-indefinido-o-que-e-e-por-que-evitar-em-cpp) às vezes só aparecem com a otimização ligada. Jogue a versão Release desde cedo, não na véspera.
