> [!definicao]
>
> O computador não sabe sortear. Ele faz contas que **parecem** sorteio, a partir de um número inicial, a **semente**. Em `<random>`, o **motor** (`std::mt19937`) faz as contas, e a **distribuição** encaixa o resultado na faixa que você quer.

> [!analogia] O globo do bingo
>
> No bingo há um **globo** com bolinhas: alguém gira a manivela e sai uma. Gira-se o mesmo globo a noite toda. Quem trouxesse um globo novo, arrumado na mesma ordem, **a cada bolinha**, tiraria sempre a mesma. E se dois salões arrumarem os globos exatamente igual e girarem igual, sairão as **mesmas bolinhas** nos dois.

```animacao
globo-do-bingo-cpp
```

## As três peças

```cpp dado.cpp
#include <print>
#include <random>

int main() {
  std::mt19937 motor(2027);
  std::uniform_int_distribution<int> dado(1, 6);

  for (int i = 0; i < 10; ++i) std::print("{} ", dado(motor));
  std::println("");

  std::mt19937 outro(2027);
  for (int i = 0; i < 10; ++i) std::print("{} ", dado(outro));
  std::println("");
}
```

```bash
g++ -std=c++23 -Wall -Wextra dado.cpp -o dado && ./dado
```

```text saída
5 2 6 3 5 4 6 6 4 5 
5 2 6 3 5 4 6 6 4 5 
```

Mesma semente, mesmos dados. Rode dez vezes e a saída não muda. Isso é **ótimo** em jogos: uma fase criada com a semente 2027 é igual para todos os jogadores, e um defeito que apareceu com ela pode ser repetido.

Para que cada partida seja diferente, a semente vem de fora: `std::mt19937 motor(std::random_device{}());`. O `random_device` pergunta ao sistema, que junta ruído de verdade.

## O erro de um globo por bolinha

```cpp errado.cpp
#include <print>
#include <random>

int sortear() {
  std::mt19937 motor(2027);
  return std::uniform_int_distribution<int>(1, 6)(motor);
}

int main() {
  for (int i = 0; i < 6; ++i) std::print("{} ", sortear());
  std::println("");
}
```

```bash
g++ -std=c++23 -Wall -Wextra errado.cpp -o errado && ./errado
```

```text saída
5 5 5 5 5 5 
```

Cada chamada criou um motor novo, arrumado igual, e tirou a primeira bolinha. Com `random_device` no lugar do 2027 o defeito some da vista, mas criar o motor a cada sorteio é lento: ele guarda 624 números e prepara todos. Crie **um**, no objeto `Jogo`, e passe por referência.

## Chances diferentes

```cpp saque.cpp
#include <array>
#include <print>
#include <random>

int main() {
  std::mt19937 motor(7);

  std::discrete_distribution<int> bau{70, 25, 5};
  const char* nomes[] = {"comum", "raro", "lendário"};
  std::array<int, 3> vezes{};
  for (int i = 0; i < 10'000; ++i) ++vezes[bau(motor)];
  for (int i = 0; i < 3; ++i) std::println("{:<9}{:>6.1f}%", nomes[i], vezes[i] / 100.0);

  std::bernoulli_distribution critico(0.2);
  int acertos = 0;
  for (int i = 0; i < 10'000; ++i) acertos += critico(motor);
  std::println("críticos: {:.1f}%", acertos / 100.0);
}
```

```bash
g++ -std=c++23 -Wall -Wextra saque.cpp -o saque && ./saque
```

```text saída
comum      69.5%
raro       25.7%
lendário    4.8%
críticos: 20.1%
```

Os pesos 70, 25 e 5 não precisam somar 100: valem as proporções.

| Distribuição | Sorteia |
| --- | --- |
| `uniform_int_distribution(1, 6)` | Inteiros, **com as duas pontas**, todos com a mesma chance |
| `uniform_real_distribution(0.0, 1.0)` | Com vírgula, a partir do 0 e antes do 1 |
| `bernoulli_distribution(0.2)` | Sim ou não, com 20% de sim |
| `discrete_distribution{70, 25, 5}` | Uma posição, com pesos |
| `normal_distribution(10, 2)` | Perto de 10, raramente longe: alturas, danos que variam pouco |

## Embaralhar e escolher

```cpp baralho.cpp
#include <algorithm>
#include <iterator>
#include <print>
#include <random>
#include <string>
#include <vector>

int main() {
  std::mt19937 motor(11);
  std::vector<std::string> salas{"porão", "cozinha", "sótão", "garagem", "jardim"};

  std::vector<std::string> duas;
  std::ranges::sample(salas, std::back_inserter(duas), 2, motor);
  std::println("duas quaisquer: {}", duas.size());

  auto antes = salas;
  std::ranges::shuffle(salas, motor);
  std::println("mesmas salas? {}", std::ranges::is_permutation(antes, salas));
  std::println("mesma ordem?  {}", antes == salas);
}
```

```bash
g++ -std=c++23 -Wall -Wextra baralho.cpp -o baralho && ./baralho
```

```text saída
duas quaisquer: 2
mesmas salas? true
mesma ordem?  false
```

`shuffle` embaralha sem perder nem repetir ninguém. `sample` tira alguns, sem repetição.

## Por que não rand

`rand() % 6 + 1` vem do C e tem três problemas. A quantidade de valores possíveis pode ser pequena: a regra só garante 32.768. O resto da divisão favorece os primeiros números quando a conta não é exata. E há um estado global, dividido por todo o programa, que qualquer parte pode bagunçar.

> [!nao] A mesma semente em outro compilador
>
> O `mt19937` dá os mesmos números em qualquer lugar, pela regra da linguagem. As **distribuições**, não: cada biblioteca encaixa na faixa do seu jeito. Se Windows e Linux precisam gerar o mesmo mundo, escreva a conta da faixa você mesmo.

> [!atencao] Não serve para segredo
>
> Quem vê muitos números do `mt19937` consegue prever os próximos. Para senhas, chaves e sorteios com dinheiro, use uma biblioteca de criptografia. Para dano crítico e mapas, ele é ótimo.
