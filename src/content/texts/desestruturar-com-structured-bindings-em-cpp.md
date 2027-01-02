> [!definicao]
>
> **Structured binding** ("ligação estruturada") é a escrita que tira os campos de um objeto e dá um **nome** a cada um, em uma linha só: `auto [x, y] = posicao;`. Chegou no C++17.

> [!analogia] Esvaziar a sacola
>
> Você chega da feira com uma sacola. Pode deixar tudo lá dentro e, a cada vez, dizer "**da sacola**, a cebola; **da sacola**, o alho". Ou pode esvaziar sobre a mesa, uma vez, e daí em diante pegar direto "a cebola", "o alho". As coisas são as mesmas. Só ficaram à mão.

```animacao
esvaziar-a-sacola-cpp
```

## A primeira sacola

```cpp sacola.cpp
#include <print>

struct Posicao {
  double x;
  double y;
};

Posicao ondeEstaABateria() { return {4, 7}; }

int main() {
  auto [x, y] = ondeEstaABateria();
  std::println("ande {} para o lado e {} para baixo", x, y);
}
```

```bash
g++ -std=c++23 -Wall -Wextra sacola.cpp -o sacola && ./sacola
```

```text saída
ande 4 para o lado e 7 para baixo
```

Os nomes seguem a **ordem** dos campos, e não o nome deles. `auto [y, x]` também compilaria, com os valores trocados, sem aviso nenhum. Essa é a parte que pede atenção.

## Cópia ou original

As regras são as mesmas do [`auto`](/conceitos/auto-e-inferencia-de-tipos-em-cpp):

```cpp original.cpp
#include <print>

struct Robo {
  int vida = 100;
  int baterias = 0;
};

int main() {
  Robo faisca;

  auto [v1, b1] = faisca;
  v1 = 1;
  b1 = 1;
  std::println("com auto:  {} {}", faisca.vida, faisca.baterias);

  auto& [v2, b2] = faisca;
  v2 = 50;
  b2 = 3;
  std::println("com auto&: {} {}", faisca.vida, faisca.baterias);
}
```

```bash
g++ -std=c++23 original.cpp -o original && ./original
```

```text saída
com auto:  100 0
com auto&: 50 3
```

| Escrita | Você recebe |
| --- | --- |
| `auto [a, b]` | Uma cópia da sacola |
| `auto& [a, b]` | A própria sacola, para mexer |
| `const auto& [a, b]` | A própria sacola, só para olhar |

## Onde ela brilha: dicionários

O `std::map` guarda pares de **chave** e **valor**, como "nome" e "pontos". Sem desestruturar, cada par só oferece `first` e `second`, que não dizem nada:

```cpp placar.cpp
#include <map>
#include <print>
#include <string>

int main() {
  std::map<std::string, int> placar{{"Lia", 300}, {"Beto", 120}};

  for (const auto& par : placar) {
    std::println("{} fez {}", par.first, par.second);
  }

  for (const auto& [nome, pontos] : placar) {
    std::println("{} fez {}", nome, pontos);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra placar.cpp -o placar && ./placar
```

```text saída
Beto fez 120
Lia fez 300
Beto fez 120
Lia fez 300
```

As duas metades fazem o mesmo. Na segunda, o código conta o que está acontecendo. Repare que o `std::map` mostra em ordem de chave: Beto veio antes de Lia.

## Duas respostas de uma função

Algumas funções prontas devolvem um par. O `insert` do dicionário diz **onde** pôs e **se** pôs:

```cpp insere.cpp
#include <map>
#include <print>
#include <string>

int main() {
  std::map<std::string, int> bolso{{"mola", 1}};

  if (auto [lugar, entrou] = bolso.insert({"mola", 9}); !entrou) {
    std::println("já existia, com valor {}", lugar->second);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra insere.cpp -o insere && ./insere
```

```text saída
já existia, com valor 1
```

A variável criada dentro do `if` some no fim dele, como você viu em [Escopo](/conceitos/escopo-e-tempo-de-vida-em-cpp).

## Com listas de tamanho fixo

```cpp cor.cpp
#include <array>
#include <print>

int main() {
  std::array<int, 3> laranja{255, 136, 0};
  auto [vermelho, verde, azul] = laranja;
  std::println("{} {} {}", vermelho, verde, azul);
}
```

```bash
g++ -std=c++23 -Wall -Wextra cor.cpp -o cor && ./cor
```

```text saída
255 136 0
```

Com `std::vector` não funciona: o compilador não sabe quantos itens haverá.

## Tem que esvaziar tudo

```cpp faltou.cpp
struct Cor { int r, g, b; };

int main() {
  Cor c{1, 2, 3};
  auto [r, g] = c;
}
```

```bash
g++ -std=c++23 faltou.cpp -o faltou 2>&1 | grep error
```

```text saída
faltou.cpp:5:8: error: only 2 names provided for structured binding
```

Para ignorar um, dê um nome que diga isso, como `_`: `auto [r, g, _] = c;`. Até o C++23, só dá para usar `_` **uma vez** em cada bloco; o C++26 libera a repetição.

> [!atencao] Não serve para campos fechados
>
> A desestruturação comum só alcança campos públicos. Se você abrir sempre o mesmo objeto de sete campos, isso é sinal de que a função deveria morar **perto** do objeto, e não de que faltam nomes.
