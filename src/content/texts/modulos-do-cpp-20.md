> [!definicao]
>
> Um **módulo** é um arquivo que oferece funções e tipos a outros arquivos **sem ser copiado** para dentro deles. Ele é compilado uma vez, e quem usa escreve `import` no lugar de `#include`. Chegou no C++20.

> [!analogia] A apostila xerocada
>
> Para estudar, cada aluno tirava **xerox da apostila inteira**, quinhentas folhas, mesmo que fosse ler uma página. Trinta alunos, trinta pilhas. Aí a escola montou uma **biblioteca**: a apostila fica lá, encadernada uma vez, com um índice na porta. Cada um consulta o que precisa. E as anotações do professor ficam **na gaveta dele**, e não na estante.

```animacao
apostila-xerocada-cpp
```

## Um módulo pequeno

```cpp robo.cppm
module;

#include <string>

export module robo;

int reforco = 7;

export struct Robo {
  std::string nome;
  int vida = 100;
};

export int dano(int forca) { return forca + reforco; }
```

```cpp main.cpp
#include <print>

import robo;

int main() {
  Robo faisca{"Faísca"};
  faisca.vida -= dano(3);
  std::println("{} com {}", faisca.nome, faisca.vida);
}
```

No GCC, os módulos pedem uma opção, e o arquivo do módulo vem **antes** de quem o usa:

```bash
g++ -std=c++23 -fmodules robo.cppm main.cpp -o jogo && ./jogo
```

```text saída
Faísca com 90
```

| Linha | O que diz |
| --- | --- |
| `module;` | Daqui até o nome do módulo ficam os `#include` antigos |
| `export module robo;` | "Este arquivo é o módulo `robo`" |
| `export` na frente de algo | "Isto fica na estante" |
| Sem `export` | "Isto fica na gaveta" |

A extensão `.cppm` é um costume. O MSVC prefere `.ixx`.

## A gaveta é fechada de verdade

Com `.h`, tudo o que está escrito nele vaza para quem inclui. Aqui, não:

```cpp curioso.cpp
import robo;

int main() { return reforco; }
```

```bash
g++ -std=c++23 -fmodules -c curioso.cpp 2>&1 | grep error
```

```text saída
curioso.cpp:3:21: error: ‘reforco’ was not declared in this scope
```

Macros também não atravessam: um `#define` dentro do módulo não escapa para o seu código, e um seu não estraga o módulo.

## A biblioteca padrão em uma linha

O C++23 oferece a biblioteca inteira como módulo:

```cpp tudo.cpp
import std;

int main() {
  std::vector<std::string> itens{"mola", "roda"};
  std::println("{}", itens);
}
```

No GCC 15 é preciso mandar montar esse módulo junto na primeira vez. Ele já vem com o compilador, no arquivo `bits/std.cc`:

```bash
g++ -std=c++23 -fmodules -fsearch-include-path bits/std.cc tudo.cpp -o tudo && ./tudo
```

```text saída
["mola", "roda"]
```

A montagem leva alguns segundos e fica guardada na pasta `gcm.cache`. Das próximas vezes, o `std` já está pronto.

## Lado a lado

| | `#include` | `import` |
| --- | --- | --- |
| Como funciona | Cola o texto em cada `.cpp` | Consulta algo já compilado |
| Ordem importa? | Às vezes | Não |
| Macros passam? | Sim | Não |
| Esconde detalhes? | Não | Sim |
| Suporte | Tudo, em todo lugar | Compiladores novos, com diferenças |

## Por que ainda não está em todo lugar

- **A ordem de compilar mudou.** Com `.h`, qualquer `.cpp` pode ser traduzido a qualquer hora. Com módulos, `robo` precisa estar pronto antes da `main`, e a ferramenta que monta o projeto tem de descobrir isso. O CMake sabe fazer, com um compilador e um Ninja recentes.
- **Cada compilador guarda o módulo no seu formato.** O arquivo montado pelo GCC não serve para o Clang.
- **As bibliotecas de jogos usam `.h`.** raylib, SDL e a Unreal são feitas com cabeçalhos.

```ramos
O que fazer hoje?
Estudando C++ -> Saiba ler. Use .h e .cpp nos exercícios
Projeto novo, equipe pequena, um compilador só -> Dá para experimentar, começando por import std
Jogo com várias plataformas -> Fique com .h e .cpp por enquanto
```

> [!atencao] Não misture sem cuidado
>
> Ter `import std;` e `#include <vector>` no mesmo arquivo ainda causa erros em algumas versões dos compiladores. Se precisar dos dois, ponha os `#include` **antes** dos `import`.
