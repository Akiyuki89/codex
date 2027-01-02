> [!definicao]
>
> **Otimizar** é fazer o programa gastar menos tempo ou menos memória para dar o mesmo resultado. **Medir** vem antes: é descobrir, com números, qual parte gasta mais. Sem medida, o trabalho costuma ir para o lugar errado.

> [!analogia] A conta de água que dobrou
>
> A conta veio alta. Seu Tião troca a torneira que pinga na pia, porque o pingo **irrita**. No mês seguinte, a conta vem igual. Então ele fecha tudo e olha o **relógio de água**: o ponteiro continua girando. Há um cano furado debaixo do pátio, silencioso. O pingo gastava um balde por dia. O cano, uma caixa-d'água.

```animacao
conta-de-agua-cpp
```

## O pingo e o cano

Um quadro de jogo faz três coisas. Qual delas você consertaria? Este programa mede cada uma. Primeiro, a ferramenta, que vai servir para o módulo inteiro:

```cpp medir.h
#pragma once
#include <algorithm>
#include <chrono>
#include <vector>

// Roda f várias vezes e devolve a mediana, em milissegundos.
template <class F>
double medianaMs(F f, int vezes = 15) {
  using relogio = std::chrono::steady_clock;
  std::vector<double> tempos;
  for (int i = 0; i < vezes; ++i) {
    auto inicio = relogio::now();
    f();
    std::chrono::duration<double, std::milli> durou = relogio::now() - inicio;
    tempos.push_back(durou.count());
  }
  std::ranges::sort(tempos);
  return tempos[tempos.size() / 2];
}
```

A **mediana** é o valor do meio, depois de pôr os tempos em ordem. Se o computador se distraiu com outra coisa em uma das vezes, aquele tempo absurdo vai para a ponta da fila e não estraga a conta. Os relógios estão em [std::chrono](/conceitos/chrono-em-cpp).

Agora, o quadro:

```cpp quadro.cpp
#include <cmath>
#include <print>
#include <string>
#include "medir.h"

struct Ponto { float x, y; };
std::vector<Ponto> inimigos(3000);
volatile float sumidouro;                     // impede o compilador de jogar a conta fora

void mover() {
  for (auto& p : inimigos) { p.x += 0.1f; p.y += 0.2f; }
}

void escreverPlacar() {
  std::string s;
  for (int i = 0; i < 200; ++i) s += std::to_string(i);
  sumidouro = s.size();
}

void acharVizinhos() {                         // cada um olha todos os outros
  float soma = 0;
  for (auto& a : inimigos)
    for (auto& b : inimigos) soma += std::hypot(a.x - b.x, a.y - b.y);
  sumidouro = soma;
}

int main() {
  for (int i = 0; i < 3000; ++i) inimigos[i] = {float(i % 97), float(i % 89)};
  double a = medianaMs(mover), b = medianaMs(escreverPlacar), c = medianaMs(acharVizinhos);
  double total = a + b + c;
  std::println("mover      {:8.1f} µs  {:6.2f}%", a * 1000, 100 * a / total);
  std::println("placar     {:8.1f} µs  {:6.2f}%", b * 1000, 100 * b / total);
  std::println("vizinhos   {:8.1f} µs  {:6.2f}%", c * 1000, 100 * c / total);
}
```

```bash
g++ -std=c++23 -O2 quadro.cpp -o quadro && ./quadro
```

```text saída
mover           0.4 µs    0.00%
placar          1.4 µs    0.01%
vizinhos    18153.1 µs   99.99%
```

"µs" é microssegundo, a milésima parte de um milissegundo. O texto do placar parece um desperdício, com 200 pedacinhos colados. Mas ele é o pingo. O cano é a busca de vizinhos, com praticamente todo o tempo. Na sua máquina os números serão outros; a ordem entre eles, a mesma.

## Quanto dá para ganhar

Há uma conta que diz o limite antes de você começar. Chama-se **lei de Amdahl**. Se uma parte ocupa uma fração do tempo e você a acelera algumas vezes, o resto continua lá:

```cpp amdahl.cpp
#include <print>

// fracao: quanto do tempo a parte ocupa. vezes: quanto ela ficou mais rápida.
double ganho(double fracao, double vezes) { return 1 / ((1 - fracao) + fracao / vezes); }

int main() {
  std::println("parte de  5%, 100 vezes mais rápida: {:.2f}x", ganho(0.05, 100));
  std::println("parte de 50%,   2 vezes mais rápida: {:.2f}x", ganho(0.50, 2));
  std::println("parte de 90%,   2 vezes mais rápida: {:.2f}x", ganho(0.90, 2));
  std::println("parte de 90%, 100 vezes mais rápida: {:.2f}x", ganho(0.90, 100));
}
```

```bash
g++ -std=c++23 amdahl.cpp -o amdahl && ./amdahl
```

```text saída
parte de  5%, 100 vezes mais rápida: 1.05x
parte de 50%,   2 vezes mais rápida: 1.33x
parte de 90%,   2 vezes mais rápida: 1.82x
parte de 90%, 100 vezes mais rápida: 9.17x
```

Uma semana de trabalho genial na parte de 5% rende menos que uma tarde na de 90%. E mesmo a parte de 90%, quase zerada, não passa de 10 vezes: os outros 10% viram o novo limite.

## O método

**Um passo de cada vez**

```fluxo
Escolha um número | "O quadro leva 24 ms e precisa levar 16"
Meça | Qual parte ocupa mais desse tempo?
Mude uma coisa | Uma só, para saber de quem é o mérito
Meça de novo | Não melhorou? Desfaça a mudança
Pare | Chegou ao número escolhido? Acabou
```

O último passo é o mais esquecido. Código otimizado costuma ser mais difícil de ler, e cada truque que fica sem necessidade cobra isso de quem vier depois.

## Medidas que enganam

| Engano | O que acontece | Remédio |
| --- | --- | --- |
| Medir sem `-O2` | Você mede o programa lento que ninguém vai receber | Compile com o [nível de verdade](/conceitos/niveis-o0-o2-e-o3-em-cpp) |
| Medir uma vez só | O acaso decide | Repita e use a mediana |
| O resultado não é usado | O compilador percebe e **apaga** a conta | Guarde em algum lugar, como o `sumidouro` acima |
| Poucos dados | Com 10 itens, tudo parece rápido | Use a quantidade do jogo cheio |
| Outros programas abertos | O número pula | Feche o navegador e compare proporções |

> [!atencao] Escolha o algoritmo antes do truque
>
> Trocar "cada um olha todos" por "cada um olha os de perto" muda a conta de milhões para milhares, e nenhum truque de processador chega perto disso. Os truques deste módulo vêm depois, quando a receita já é boa.
