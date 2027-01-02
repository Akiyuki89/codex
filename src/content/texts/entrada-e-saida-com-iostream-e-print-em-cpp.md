> [!definicao]
>
> **Saída** é o que o programa mostra. **Entrada** é o que ele recebe. No terminal, a saída vai para a tela e a entrada vem do teclado. O C++ tem duas famílias de ferramentas para isso: a antiga, **iostream**, e a nova, **std::print**.

> [!analogia] O balcão de atendimento
>
> A oficina tem um balcão com **duas janelinhas**. Por uma, seu Tião entrega recados para fora. Pela outra, recebe o que o cliente escreve. Entre as duas há uma **bandeja**: o cliente põe os papéis ali, e seu Tião pega **um de cada vez**. Se sobrar papel na bandeja, o próximo a ser lido é esse, mesmo que seja velho.

```animacao
balcao-de-duas-janelinhas-cpp
```

## Mostrar

```cpp mostra.cpp
#include <iostream>
#include <print>

int main() {
  int baterias = 3;
  double tempo = 12.3456;

  std::cout << "Baterias: " << baterias << '\n';
  std::println("Baterias: {}", baterias);
  std::println("Tempo: {:.1f} s", tempo);
  std::println("[{:>6}] [{:<6}] [{:^6}]", "dir", "esq", "meio");
}
```

```bash
g++ -std=c++23 -Wall -Wextra mostra.cpp -o mostra && ./mostra
```

```text saída
Baterias: 3
Baterias: 3
Tempo: 12.3 s
[   dir] [esq   ] [ meio ]
```

Com o `std::cout`, as setas `<<` empurram cada pedaço para a tela. Com o `std::println`, você escreve a frase inteira e deixa `{}` nos buracos. Dentro das chaves, depois de `:`, vai o formato: `.1f` é uma casa depois da vírgula; `>6` encosta à direita em seis espaços.

| | `std::cout` | `std::print` |
| --- | --- | --- |
| Desde | O começo do C++ | C++23 |
| Arquivo | `<iostream>` | `<print>` |
| Onde você vai ver | Em todo lugar | Em código novo |
| Erro no formato | Não tem formato | O compilador confere |

## Ler uma palavra ou um número

```cpp pergunta.cpp
#include <iostream>
#include <print>
#include <string>

int main() {
  std::string nome;
  int idade = 0;

  std::print("Seu nome: ");
  std::cin >> nome;
  std::print("Sua idade: ");
  std::cin >> idade;

  std::println("{}, daqui a dez anos você terá {}.", nome, idade + 10);
}
```

```bash
g++ -std=c++23 -Wall -Wextra pergunta.cpp -o pergunta && ./pergunta
```

```text saída
Seu nome: Lia
Sua idade: 12
Lia, daqui a dez anos você terá 22.
```

As setas `>>` apontam **para a variável**: o que foi digitado vai para dentro dela. O `std::cin` já converte o texto "12" em número, porque `idade` é um `int`.

## Ler a linha inteira

O `>>` para no primeiro espaço. Quem digitar "Ana Maria" entrega só "Ana", e a "Maria" **fica na bandeja** para a próxima leitura. Para pegar tudo até o Enter:

```cpp linha.cpp
#include <iostream>
#include <print>
#include <string>

int main() {
  std::string nome;
  std::print("Nome completo: ");
  std::getline(std::cin, nome);
  std::println("Olá, {}!", nome);
}
```

```bash
g++ -std=c++23 -Wall -Wextra linha.cpp -o linha && ./linha
```

```text saída
Nome completo: Ana Maria
Olá, Ana Maria!
```

## O Enter esquecido

Misturar os dois causa a dúvida mais repetida dos fóruns:

```cpp pulou.cpp
#include <iostream>
#include <print>
#include <string>

int main() {
  int idade = 0;
  std::string nome;

  std::print("Idade: ");
  std::cin >> idade;
  std::print("Nome: ");
  std::getline(std::cin, nome);
  std::println("idade {}, nome [{}]", idade, nome);
}
```

```bash
g++ -std=c++23 -Wall -Wextra pulou.cpp -o pulou && ./pulou
```

```text saída
Idade: 12
Nome: idade 12, nome []
```

O programa nem esperou o nome. O `>>` pegou o 12 e deixou o **Enter** na bandeja. O `getline` encontrou esse Enter, achou que a linha tinha acabado e devolveu um texto vazio.

O conserto é pular os espaços e Enters que sobraram, com `std::ws`:

```cpp consertou.cpp
#include <iostream>
#include <print>
#include <string>

int main() {
  int idade = 0;
  std::string nome;

  std::print("Idade: ");
  std::cin >> idade;
  std::print("Nome: ");
  std::getline(std::cin >> std::ws, nome);
  std::println("idade {}, nome [{}]", idade, nome);
}
```

```bash
g++ -std=c++23 -Wall -Wextra consertou.cpp -o consertou && ./consertou
```

```text saída
Idade: 12
Nome: Lia
idade 12, nome [Lia]
```

E se a pessoa digitar "doze" na idade? O `std::cin` trava, e isso tem [artigo próprio](/conceitos/validar-o-que-a-pessoa-digitou-em-cpp).

> [!nao] std::endl ou '\n'?
>
> Os dois pulam a linha. O `std::endl` também obriga o programa a entregar na hora tudo o que estava esperando para sair, e isso é lento dentro de um laço. Use `'\n'`.

> [!atencao] Não use using namespace std; no começo do arquivo
>
> Ele deixa escrever `cout` sem o `std::`, e por isso aparece em muitos tutoriais. Em troca, joga centenas de nomes no seu arquivo, e um dia o seu `count` ou `distance` briga com o de lá. Os detalhes estão em [Namespaces](/conceitos/namespaces-em-cpp).
