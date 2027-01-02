> [!definicao]
>
> São dois reforços para a versão final. **LTO** (*link-time optimization*) deixa o compilador otimizar com **todos os arquivos à vista**. **PGO** (*profile-guided optimization*) usa uma gravação de **como o programa foi usado** para decidir o que favorecer.

> [!analogia] A parede e a trilha no gramado
>
> Duas cenas. Dois cozinheiros trabalham em salas separadas e passam bilhetes por baixo da porta; **derrubada a parede**, um vê o que o outro faz e metade dos bilhetes some. É o LTO. Na praça nova, ninguém calçou nada no primeiro mês. Depois, puseram o piso **onde a grama estava pisada**. É o PGO.

```animacao
parede-e-trilha-cpp
```

## LTO: derrubar a parede

O compilador trabalha um [`.cpp` por vez](/conceitos/arquivos-h-e-cpp). Aqui, `passo` mora em outro arquivo:

```cpp passo.cpp
float passo(float x, float v) { return x + v * 0.016f; }
```

```cpp jogo.cpp
#include <cstdio>
#include "medir.h"

float passo(float x, float v);                    // só a promessa; o corpo está no outro arquivo

int main() {
  std::vector<float> x(10'000, 0), v(10'000, 1);
  double ms = medianaMs([&] {
    for (int r = 0; r < 2000; ++r)
      for (int i = 0; i < 10'000; ++i) x[i] = passo(x[i], v[i]);
  });
  std::printf("%.1f ms\n", ms);
}
```

```bash
g++ -std=c++23 -O2 jogo.cpp passo.cpp -o comum && ./comum
g++ -std=c++23 -O2 -flto=auto jogo.cpp passo.cpp -o junto && ./junto
```

```text saída
14.7 ms
2.1 ms
```

Com `-flto`, os arquivos intermediários guardam uma versão inacabada do código, e o trabalho termina no [linker](/conceitos/a-regra-de-uma-definicao-odr-e-o-linker-em-cpp), que vê tudo. A função pequena foi [embutida](/conceitos/inlining-e-otimizacoes-do-compilador-em-cpp) através da parede.

No CMake, a linha é `set(CMAKE_INTERPROCEDURAL_OPTIMIZATION ON)`. No Visual Studio, as opções são `/GL` e `/LTCG`.

Este exemplo exagera: é uma função minúscula em um laço quente. Em um projeto real, o ganho costuma ser de alguns por cento, e o programa muitas vezes encolhe.

## PGO: ver por onde se pisa

São três passos. No código abaixo, de cada cem inimigos, 97 são aspiradores:

```cpp praca.cpp
#include <cstdio>
#include <memory>
#include <random>
#include "medir.h"

struct Inimigo { float x = 0; virtual ~Inimigo() = default; virtual void andar() = 0; };
struct Aspirador : Inimigo { void andar() override { x += 1; } };
struct Drone : Inimigo { void andar() override { x = x * 0.5f + 3; } };
struct Gato : Inimigo { void andar() override { x -= 2; } };

int main() {
  std::mt19937 dado(7);
  std::vector<std::unique_ptr<Inimigo>> sala;
  for (int i = 0; i < 2000; ++i) {
    int s = dado() % 100;
    if (s < 97) sala.push_back(std::make_unique<Aspirador>());
    else if (s < 99) sala.push_back(std::make_unique<Drone>());
    else sala.push_back(std::make_unique<Gato>());
  }
  double ms = medianaMs([&] { for (int r = 0; r < 3000; ++r) for (auto& i : sala) i->andar(); });
  std::printf("%.1f ms\n", ms);
}
```

```bash
g++ -std=c++23 -O2 praca.cpp -o praca && ./praca            # sem PGO
g++ -std=c++23 -O2 -fprofile-generate praca.cpp -o praca    # 1. com contadores
./praca > partida.txt                                       # 2. uma partida
g++ -std=c++23 -O2 -fprofile-use praca.cpp -o praca         # 3. de novo, com a gravação
./praca
```

```text saída
7.5 ms
3.6 ms
```

1. O programa é compilado com **contadores** dentro.
2. Você o usa como um jogador usaria. Ao fechar, ele grava um arquivo `.gcda` com o que foi mais pisado.
3. O compilador lê a gravação e refaz o programa. Aqui, ele descobriu que a [chamada virtual](/conceitos/a-vtable-como-a-chamada-virtual-acontece-em-cpp) quase sempre cai no aspirador: pergunta isso primeiro e já tem a resposta embutida. O exemplo foi feito sob medida; em um jogo inteiro, o ganho é bem menor.

Ele também põe juntos os trechos muito usados e empurra para longe os de erro, o que ajuda o cache de instruções.

## Vale o trabalho?

| | LTO | PGO |
| --- | --- | --- |
| Custo de montar | Uma opção | Três passos e uma partida gravada |
| Custo por compilação | Ligar fica bem mais demorado | Duas compilações completas |
| Ganho comum | Alguns por cento | Maior em código cheio de decisões |
| Quem usa | Muitos jogos, na versão final | Navegadores, bancos de dados, compiladores |

Nos dois, deixe desligado no dia a dia e ligado na máquina que monta a versão para o público.

> [!atencao] A gravação envelhece
>
> O PGO aprende com a partida que você jogou. Se gravou só o menu, ele capricha no menu. Use uma partida típica, de preferência [gravada e repetida](/conceitos/gravar-e-repetir-uma-partida), e refaça a gravação quando o código mudar.
