> [!definicao]
>
> A **regra de uma definição**, conhecida pela sigla inglesa **ODR**, diz que cada função e cada variável global tem **uma e só uma** definição no programa inteiro. Quem confere boa parte disso é o **linker**, o programa que junta os arquivos compilados.

> [!analogia] A certidão no cartório
>
> Muita gente pode **falar** do casamento da Ana e do Pedro: a vizinha, o padeiro, o jornal do bairro. Falar é livre. Mas a **certidão** existe em um cartório só. Se alguém procura e não há certidão em lugar nenhum, o casamento não vale. Se aparecem **duas**, com datas diferentes, a confusão é ainda maior.

```animacao
certidao-no-cartorio-cpp
```

## Falar e registrar

| | Declaração | Definição |
| --- | --- | --- |
| O que é | "Existe uma coisa assim" | "É assim que ela funciona" |
| Função | `int dobro(int n);` | `int dobro(int n) { return n * 2; }` |
| Variável global | `extern int pontos;` | `int pontos = 0;` |
| Quantas vezes | Quantas quiser | **Uma** |

`extern` quer dizer "está definida em outro arquivo; confie".

## Ninguém registrou

```cpp some.cpp
int dobro(int n);

int main() { return dobro(2); }
```

```bash
g++ -std=c++23 some.cpp -o some
```

```text saída
some.o: in function `main':
some.cpp:(.text+0xe): undefined reference to `dobro(int)'
collect2: error: ld returned 1 exit status
```

*Undefined reference* é "referência sem definição". As causas de sempre:

- Você esqueceu um `.cpp` no comando.
- Esqueceu de ligar uma biblioteca, como `-lraylib`.
- A assinatura não bate: declarou `dobro(int)` e escreveu `dobro(double)`.

## Dois registros

```cpp placar.cpp
int pontos = 0;
```

```cpp loja.cpp
int pontos = 50;

int main() { return pontos; }
```

```bash
g++ -std=c++23 placar.cpp loja.cpp -o jogo
```

```text saída
loja.o:(.data+0x0): multiple definition of `pontos'; placar.o:(.bss+0x0): first defined here
collect2: error: ld returned 1 exit status
```

*Multiple definition*: a mesma variável nasceu em dois arquivos. Cada `.cpp` compila bem sozinho. Só quem junta percebe.

O jeito certo é um registra e o outro fala:

```cpp certo1.cpp
int pontos = 50;
```

```cpp certo2.cpp
#include <print>

extern int pontos;

int main() { std::println("{}", pontos); }
```

```bash
g++ -std=c++23 certo1.cpp certo2.cpp -o certo && ./certo
```

```text saída
50
```

## O caso do .h

O erro mais comum é definir uma função comum dentro de um `.h`. Como o texto é **colado** em cada `.cpp`, a definição se multiplica:

```ramos
O que você pôs no .h?
Só a declaração, com ponto e vírgula -> Certo. O corpo fica em um .cpp
Uma função com corpo -> Ponha inline na frente
Uma variável global -> Ponha inline, ou use constexpr
Uma struct, uma classe ou um template -> Certo. Esses podem se repetir, um por .cpp
```

O `inline` e o `static` nesse contexto estão em [Variáveis static e funções inline](/conceitos/variaveis-static-e-funcoes-inline-em-cpp).

## O engano que ninguém avisa

O `inline` diz ao linker: "se achar várias iguais, fique com uma". Ele **não confere** se são iguais mesmo:

```cpp fase.cpp
#include <print>

inline int bonus() { return 10; }

void mostrarFase() { std::println("fase: {}", bonus()); }
```

```cpp chefe.cpp
#include <print>

inline int bonus() { return 999; }

void mostrarFase();

int main() {
  mostrarFase();
  std::println("chefe: {}", bonus());
}
```

```bash
g++ -std=c++23 -Wall -Wextra fase.cpp chefe.cpp -o a && ./a
echo "--- trocando a ordem dos arquivos"
g++ -std=c++23 -Wall -Wextra chefe.cpp fase.cpp -o b && ./b
```

```text saída
fase: 10
chefe: 10
--- trocando a ordem dos arquivos
fase: 999
chefe: 999
```

Duas funções diferentes com o mesmo nome. O linker ficou com a **primeira** que encontrou e usou nos dois lugares. Trocar a ordem no comando mudou o jogo, sem uma palavra de aviso. Isso é violar a ODR, e o resultado é [comportamento indefinido](/conceitos/comportamento-indefinido-o-que-e-e-por-que-evitar-em-cpp).

Para não cair nessa:

- Uma função usada em vários arquivos mora em **um** `.h`, e todos o incluem. Nunca copie e cole o corpo.
- Uma função que só um `.cpp` usa vai dentro de um [namespace sem nome](/conceitos/namespaces-em-cpp), que a torna particular.

> [!atencao] struct com o mesmo nome também conta
>
> Dois arquivos, cada um com a sua `struct Item` diferente, violam a mesma regra, e o erro aparece como memória embaralhada. Dê nomes específicos ou ponha cada uma no seu namespace.
