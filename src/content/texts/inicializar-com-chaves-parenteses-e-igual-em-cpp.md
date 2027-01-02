> [!definicao]
>
> **Inicializar** é dar um valor à variável **no instante em que ela é criada**. O C++ aceita três escritas para isso, com `=`, com `( )` e com `{ }`. Na maioria das vezes o resultado é igual. As diferenças que sobram são as que causam erro.

> [!analogia] O brinquedo de encaixar formas
>
> Conhece o cubo de madeira com buracos de estrela, círculo e quadrado? Há quem empurre a estrela no buraco redondo com um **martelo**: entra, e perde as pontas. Um cubo bem feito **não deixa**. As chaves são o cubo bem feito. O `=` e os parênteses aceitam a martelada.

```animacao
cubo-de-encaixar-formas-cpp
```

## Os três jeitos

```cpp tres.cpp
#include <print>

int main() {
  int a = 5;
  int b(5);
  int c{5};
  int d{};
  std::println("{} {} {} {}", a, b, c, d);
}
```

```bash
g++ -std=c++23 -Wall -Wextra tres.cpp -o tres && ./tres
```

```text saída
5 5 5 0
```

Repare no `d`: **chaves vazias** põem o valor neutro do tipo. Zero nos números, `false` no `bool`, texto vazio em um texto. Nunca lixo.

## A martelada

Guardar 2.9 em um `int` joga fora o pedaço depois do ponto. Com `=`, entra calado:

```cpp martelo.cpp
#include <print>

int main() {
  int vidas = 2.9;
  std::println("{}", vidas);
}
```

```bash
g++ -std=c++23 -Wall -Wextra martelo.cpp -o martelo && ./martelo
```

```text saída
2
```

Nem 3 virou: o C++ **corta**, não arredonda. Com chaves, o compilador recusa:

```cpp encaixe.cpp
int main() {
  int vidas{2.9};
}
```

```bash
g++ -std=c++23 encaixe.cpp -o encaixe
```

```text saída
encaixe.cpp: In function ‘int main()’:
encaixe.cpp:2:13: error: narrowing conversion of ‘2.8999999999999999e+0’ from ‘double’ to ‘int’ [-Wnarrowing]
    2 |   int vidas{2.9};
      |             ^~~
```

*Narrowing* quer dizer "estreitar": passar algo largo por um buraco menor.

## Quando a perda é de propósito

Diga isso com todas as letras:

```cpp corte.cpp
#include <cmath>
#include <print>

int main() {
  double medida = 2.9;
  int cortado{static_cast<int>(medida)};
  int arredondado{static_cast<int>(std::round(medida))};
  std::println("{} {}", cortado, arredondado);
}
```

```bash
g++ -std=c++23 -Wall -Wextra corte.cpp -o corte && ./corte
```

```text saída
2 3
```

Quem lê entende que foi uma decisão, e não um descuido.

## A diferença nas listas

Aqui as chaves mudam o sentido. O `std::vector` é uma [lista que cresce](/conceitos/primeiro-contato-com-vector-em-cpp):

```cpp lista.cpp
#include <print>
#include <vector>

int main() {
  std::vector<int> itens{3, 0};
  std::vector<int> vazios(3, 0);
  std::println("{}", itens);
  std::println("{}", vazios);
}
```

```bash
g++ -std=c++23 -Wall -Wextra lista.cpp -o lista && ./lista
```

```text saída
[3, 0]
[0, 0, 0]
```

- `{3, 0}`: **estes são os itens**. Uma lista com o 3 e o 0.
- `(3, 0)`: **três itens, todos zero**. São instruções de como montar.

## A função fantasma

Parênteses vazios têm uma armadilha antiga:

```cpp fantasma.cpp
#include <print>
#include <string>

int main() {
  std::string nome();
  std::println("{}", nome.size());
}
```

```bash
g++ -std=c++23 fantasma.cpp -o fantasma 2>&1 | grep error
```

```text saída
fantasma.cpp:6:27: error: request for member ‘size’ in ‘nome’, which is of non-class type ‘std::string()’ {aka ‘std::__cxx11::basic_string<char>()’}
```

Você queria um texto vazio. O compilador leu "existe uma função chamada `nome` que devolve um texto". Com `std::string nome{};` ou só `std::string nome;`, sai o texto vazio.

## Um combinado que funciona

| Situação | Escreva |
| --- | --- |
| Número ou texto com valor conhecido | `int vidas = 3;` ou `int vidas{3};` |
| Começar do zero | `int pontos{};` ou `int pontos = 0;` |
| Lista com itens conhecidos | `{1, 2, 3}` |
| Lista com N itens iguais | `(N, valor)` |

Esta trilha usa `=` para valores comuns, por ser o mais conhecido, e chaves quando o encaixe importa.

> [!atencao] Não deixe para depois
>
> Criar todas as variáveis no alto da função, sem valor, é um hábito do C antigo. Crie cada uma **perto de onde é usada e já com o valor**. Some o lixo, e some a pergunta "onde isto foi preenchido?".
