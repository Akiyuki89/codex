> [!definicao]
>
> **`break`** abandona o laço na hora. **`continue`** abandona só a volta atual e vai para a próxima. E um laço pode morar dentro de outro: para cada volta do de fora, o de dentro dá **todas** as suas.

> [!analogia] A esteira de inspeção
>
> As peças passam por uma **esteira**. Peça com um arranhãozinho: a inspetora **deixa passar sem carimbar** e olha a próxima. Peça pegando fogo: ela aperta o **botão vermelho** e a esteira para, não importa quantas faltem. O primeiro gesto é `continue`; o segundo é `break`.

```animacao
esteira-de-inspecao-cpp
```

## Pular e parar

```cpp esteira.cpp
#include <print>
#include <vector>

int main() {
  std::vector<int> baterias{80, 0, 55, -1, 90};

  for (int carga : baterias) {
    if (carga == 0) {
      std::println("vazia, pula");
      continue;
    }
    if (carga < 0) {
      std::println("vazando! para tudo");
      break;
    }
    std::println("usa a de {}%", carga);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra esteira.cpp -o esteira && ./esteira
```

```text saída
usa a de 80%
vazia, pula
usa a de 55%
vazando! para tudo
```

A de 90% nem foi vista: o `break` veio antes dela.

## Procurar e parar quando achar

O uso mais comum do `break` é a busca. Achou, não há por que continuar:

```cpp procura.cpp
#include <print>
#include <vector>

int main() {
  std::vector<int> portas{4, 8, 15, 16, 23};
  int achada = -1;

  for (int i = 0; i < std::ssize(portas); ++i) {
    if (portas[i] == 15) {
      achada = i;
      break;
    }
  }
  std::println("posição: {}", achada);
}
```

```bash
g++ -std=c++23 -Wall -Wextra procura.cpp -o procura && ./procura
```

```text saída
posição: 2
```

O `-1` é um combinado: posição nenhuma vale -1, então ele quer dizer "não achei". Mais adiante você troca esse laço por `std::find`, já pronto na [biblioteca padrão](/conceitos/algoritmos-da-biblioteca-padrao-em-cpp).

## Linhas e colunas

Uma grade é "para cada linha, todas as colunas". Este é o mapa de uma sala da Faísca:

```cpp mapa.cpp
#include <print>

int main() {
  constexpr int linhas = 5;
  constexpr int colunas = 12;
  int robox = 4;
  int roboy = 2;

  for (int y = 0; y < linhas; ++y) {
    for (int x = 0; x < colunas; ++x) {
      bool parede = y == 0 || y == linhas - 1 || x == 0 || x == colunas - 1;
      if (parede) std::print("#");
      else if (x == robox && y == roboy) std::print("F");
      else std::print(".");
    }
    std::println("");
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra mapa.cpp -o mapa && ./mapa
```

```text saída
############
#..........#
#...F......#
#..........#
############
```

O laço de dentro escreve uma linha inteira. O `std::println("")` no fim dele desce para a próxima. Foram 5 vezes 12, ou seja, 60 voltas. Repare na conta: com uma grade de 1000 por 1000 já é um milhão.

Nos jogos, `y` costuma ser a linha e cresce **para baixo**. `x` é a coluna.

## O break só sai do mais perto

```cpp perto.cpp
#include <print>

int main() {
  for (int y = 0; y < 3; ++y) {
    for (int x = 0; x < 3; ++x) {
      if (x == 1) break;
      std::print("({},{}) ", x, y);
    }
  }
  std::println("");
}
```

```bash
g++ -std=c++23 -Wall -Wextra perto.cpp -o perto && ./perto
```

```text saída
(0,0) (0,1) (0,2) 
```

O laço de fora seguiu normalmente. Para sair dos dois, a forma mais limpa é uma função: o `return` abandona tudo.

```cpp sai.cpp
#include <print>
#include <string>
#include <vector>

struct Posicao {
  int x = -1;
  int y = -1;
};

Posicao procurar(const std::vector<std::string>& mapa, char alvo) {
  for (int y = 0; y < std::ssize(mapa); ++y) {
    for (int x = 0; x < std::ssize(mapa[y]); ++x) {
      if (mapa[y][x] == alvo) return {x, y};
    }
  }
  return {};
}

int main() {
  std::vector<std::string> mapa{"#####", "#..B#", "#####"};
  Posicao p = procurar(mapa, 'B');
  std::println("bateria em x={} y={}", p.x, p.y);
}
```

```bash
g++ -std=c++23 -Wall -Wextra sai.cpp -o sai && ./sai
```

```text saída
bateria em x=3 y=1
```

De quebra, o laço ganhou um nome: `procurar`.

> [!nao] goto
>
> O C++ tem uma ordem chamada `goto`, que salta para qualquer ponto da função. Ela também sai de dois laços, e por isso ainda aparece em código antigo. Em código novo, a função com `return` faz o mesmo e é mais clara.

> [!atencao] continue em while esquece o passo
>
> No `for`, o `continue` ainda executa o `++i`. Em um `while`, não: se a soma fica no fim do bloco, o `continue` pula por cima dela e o laço **não termina nunca**.
