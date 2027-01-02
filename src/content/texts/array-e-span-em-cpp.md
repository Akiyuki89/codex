> [!definicao]
>
> **`std::array<T, N>`** é uma fileira com **exatamente N** itens, decidida ao escrever o programa. **`std::span<T>`** não guarda nada: é um endereço e uma quantidade, que dizem "**estes** itens aqui, que são de outra pessoa".

> [!analogia] A caixa de doze lápis
>
> A caixa de lápis de cor tem **doze** furos. Não cabe o décimo terceiro, nem se você insistir. Já quando a professora diz "passe os lápis daqui até aqui", ela **aponta um trecho** com as duas mãos. Ela não precisou de outra caixa, e o trecho pode ser da caixa, do estojo ou da mesa.

```animacao
caixa-de-doze-lapis-cpp
```

## array: o tamanho faz parte do tipo

```cpp cores.cpp
#include <algorithm>
#include <array>
#include <print>

int main() {
  std::array<int, 4> danos{5, 8, 3, 12};
  danos[2] = 9;

  std::println("{} itens, {} bytes", danos.size(), sizeof(danos));
  std::println("maior golpe: {}", std::ranges::max(danos));

  std::array copia = danos;
  copia[0] = 0;
  std::println("{} {}", danos, copia);
}
```

```bash
g++ -std=c++23 -Wall -Wextra cores.cpp -o cores && ./cores
```

```text saída
4 itens, 16 bytes
maior golpe: 12
[5, 8, 9, 12] [0, 8, 9, 12]
```

Dezesseis bytes: quatro `int` e mais nada. Não há ponteiro, não há pedido ao heap. Copiar copia tudo, comparar compara tudo, e `std::array copia` descobriu o tipo e o tamanho sozinho. O [array antigo do C](/conceitos/arrays-no-estilo-c-e-por-que-evitar-em-cpp) não faz nada disso.

| | `std::array` | `std::vector` |
| --- | --- | --- |
| Tamanho | Fixo, conhecido ao compilar | Muda quando você quiser |
| Onde moram os itens | Dentro da própria variável | No heap |
| Custo de criar | Nenhum pedido de memória | Um pedido |
| Bom para | Quatro direções, nove casas do jogo da velha, tabelas | Inimigos, balas, mochila |

## span: uma função para todas as fileiras

Sem ele, seria preciso escrever uma versão para `vector` e outra para cada tamanho de `array`:

```cpp soma.cpp
#include <array>
#include <print>
#include <span>
#include <vector>

int somar(std::span<const int> valores) {
  int total = 0;
  for (int v : valores) total += v;
  return total;
}

void curar(std::span<int> vidas, int quanto) {
  for (int& v : vidas) v += quanto;
}

int main() {
  std::vector<int> fase{10, 20, 30, 40};
  std::array<int, 3> chefes{100, 200, 300};

  std::println("{} {}", somar(fase), somar(chefes));
  std::println("{}", somar(std::span(fase).subspan(1, 2)));

  curar(std::span(fase).first(2), 5);
  std::println("{}", fase);
}
```

```bash
g++ -std=c++23 -Wall -Wextra soma.cpp -o soma && ./soma
```

```text saída
100 600
50
[15, 25, 30, 40]
```

- `std::span<const int>` só olha. `std::span<int>` pode mudar os itens do dono.
- `subspan(1, 2)` é "a partir da posição 1, dois itens". `first(2)` e `last(2)` pegam as pontas.
- `curar` mexeu nos dois primeiros itens **da fase**, e não em uma cópia.

Ele é o primo da [string_view](/conceitos/string-e-string-view-em-cpp), para qualquer tipo de item. Passe por valor: são dois números.

## Dividir o trabalho

Um uso comum em jogos é repartir uma lista grande em blocos, por exemplo um para cada núcleo do processador:

```cpp blocos.cpp
#include <algorithm>
#include <print>
#include <span>
#include <vector>

int main() {
  std::vector<int> particulas(10);
  for (int i = 0; i < 10; ++i) particulas[i] = i;

  std::span<int> resto = particulas;
  while (!resto.empty()) {
    auto bloco = resto.first(std::min<std::size_t>(4, resto.size()));
    std::println("{}", bloco);
    resto = resto.subspan(bloco.size());
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra blocos.cpp -o blocos && ./blocos
```

```text saída
[0, 1, 2, 3]
[4, 5, 6, 7]
[8, 9]
```

Nada foi copiado. Três janelas mostraram a mesma lista.

## Os bytes de um objeto

Para gravar ou enviar, `std::as_bytes` mostra os itens como bytes crus:

```cpp bytes.cpp
#include <array>
#include <print>
#include <span>

int main() {
  std::array<short, 2> posicao{1, 258};
  for (std::byte b : std::as_bytes(std::span(posicao))) std::print("{:02x} ", std::to_integer<int>(b));
  std::println("");
}
```

```bash
g++ -std=c++23 -Wall -Wextra bytes.cpp -o bytes && ./bytes
```

```text saída
01 00 02 01 
```

O 258 é 1 × 256 + 2, e apareceu como `02 01`: nos processadores comuns, o byte menos importante vem primeiro. Quem grava arquivos para trocar entre máquinas precisa combinar essa ordem.

## Quando a janela fica sem a parede

O span não sabe se os dados ainda existem:

| Situação | Por que dá errado |
| --- | --- |
| Devolver um span de um `vector` local | O `vector` morreu no fim da função |
| Guardar o span e depois dar `push_back` no `vector` | A lista pode ter [mudado de lugar](/conceitos/capacidade-reserve-e-invalidacao-de-iteradores-em-cpp) |
| Guardar o span em um campo de classe | Só funciona se o dono viver mais |

A regra é usar span em **parâmetros** e em contas rápidas. Para guardar, guarde o contêiner.

> [!nao] E o limite?
>
> `v[10]` em um span de três itens é comportamento indefinido, como no `vector`. A opção `-D_GLIBCXX_ASSERTIONS` confere durante o desenvolvimento. O método `at` para `span` chega no C++26.

> [!atencao] array não nasce zerado
>
> `std::array<int, 4> a;` sem chaves, dentro de uma função, traz lixo. Escreva `std::array<int, 4> a{};` para começar com zeros.
