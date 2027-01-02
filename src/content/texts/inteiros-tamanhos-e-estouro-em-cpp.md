> [!definicao]
>
> Um **inteiro** é um número sem vírgula. Cada tipo de inteiro ocupa uma quantidade fixa de bytes, e por isso tem um **maior** e um **menor** valor possíveis. Tentar passar do limite se chama **estouro** (*overflow*).

> [!analogia] O contador de quilômetros
>
> O painel do carro antigo tem **cinco rodinhas** com números de 0 a 9. Em 99999 elas acabam. Mais um quilômetro, e o painel mostra **00000**: o carro parece novo. Ninguém apagou nada. Só faltou uma rodinha para escrever o 1 da frente.

```animacao
contador-de-quilometros-cpp
```

## De onde vem o limite

Um byte tem oito casas que só guardam 0 ou 1. Cada casa é um **bit**. Com oito delas dá para formar 256 combinações. Com 32, pouco mais de quatro bilhões, divididas entre negativos e positivos.

```cpp limites.cpp
#include <limits>
#include <print>

int main() {
  std::println("int: {} até {}", std::numeric_limits<int>::min(), std::numeric_limits<int>::max());
  std::println("long long: até {}", std::numeric_limits<long long>::max());
  std::println("unsigned int: {} até {}", std::numeric_limits<unsigned>::min(), std::numeric_limits<unsigned>::max());
}
```

```bash
g++ -std=c++23 -Wall -Wextra limites.cpp -o limites && ./limites
```

```text saída
int: -2147483648 até 2147483647
long long: até 9223372036854775807
unsigned int: 0 até 4294967295
```

`std::numeric_limits` é a tabela de limites da linguagem. Você pergunta pelo tipo, entre `<` e `>`, e ela responde.

## Quando estoura

Um placar com pontos demais:

```cpp placar.cpp
#include <print>

int main() {
  int pontos = 2147483647;
  pontos = pontos + 1;
  std::println("{}", pontos);
}
```

```bash
g++ -std=c++23 -Wall -Wextra placar.cpp -o placar && ./placar
```

```text saída
-2147483648
```

O recorde virou dívida. E nem esse resultado é garantido: para o C++, estourar um `int` é [comportamento indefinido](/conceitos/comportamento-indefinido-o-que-e-e-por-que-evitar-em-cpp). O compilador pode supor que **isso nunca acontece** e montar o programa com base nessa suposição.

Há uma opção que vigia enquanto o programa roda:

```bash
g++ -std=c++23 -fsanitize=undefined placar.cpp -o placar && ./placar
```

```text saída
placar.cpp:5:19: runtime error: signed integer overflow: 2147483647 + 1 cannot be represented in type 'int'
-2147483648
```

Agora ele diz a linha. Use essa opção enquanto estiver desenvolvendo.

## unsigned: sem negativos

`unsigned` quer dizer "sem sinal". O tipo troca os negativos por mais espaço nos positivos. Aqui a volta é garantida, como no painel do carro, e costuma pegar as pessoas no **zero**:

```cpp volta.cpp
#include <print>

int main() {
  unsigned int vidas = 0;
  vidas = vidas - 1;
  std::println("Vidas: {}", vidas);
}
```

```bash
g++ -std=c++23 -Wall -Wextra volta.cpp -o volta && ./volta
```

```text saída
Vidas: 4294967295
```

A Faísca morreu e ganhou mais de quatro bilhões de vidas. Por isso, `unsigned` **não** é um bom jeito de dizer "nunca fica negativo". Para contar coisas, use `int` e confira.

## Tipos com o tamanho no nome

O padrão só garante tamanhos mínimos para `int` e `long`. O `long`, por exemplo, tem 8 bytes no Linux e 4 no Windows. Quando o tamanho precisa ser certo, como em um arquivo salvo ou em uma mensagem de rede, use os tipos de `<cstdint>`:

| Tipo | Bytes | Vai até |
| --- | --- | --- |
| `std::int8_t` / `std::uint8_t` | 1 | 127 / 255 |
| `std::int16_t` / `std::uint16_t` | 2 | 32.767 / 65.535 |
| `std::int32_t` / `std::uint32_t` | 4 | cerca de 2 bilhões / 4 bilhões |
| `std::int64_t` / `std::uint64_t` | 8 | cerca de 9 quintilhões / 18 quintilhões |

O `u` do começo é de *unsigned*.

## Números grandes ficam mais legíveis

O apóstrofo separa os milhares e o compilador o ignora. Dá para escrever também em outras bases:

```cpp bases.cpp
#include <print>

int main() {
  int recorde = 1'000'000;
  int vermelho = 0xFF;
  int painel = 0b1010;
  std::println("{} {} {}", recorde, vermelho, painel);
}
```

```bash
g++ -std=c++23 -Wall -Wextra bases.cpp -o bases && ./bases
```

```text saída
1000000 255 10
```

`0x` é base 16, comum em cores. `0b` é base 2, comum em [flags](/conceitos/operadores-de-bits-e-flags-em-cpp).

## Qual escolher

```ramos
O que você vai guardar?
Contar vidas, itens, pontos comuns -> int
Número que pode passar de 2 bilhões -> long long ou int64_t
Arquivo, rede ou cor de pixel -> Os tipos com tamanho no nome
Tamanho de uma lista -> size_t, que é o que as listas devolvem
```

> [!atencao] Zero na frente muda o número
>
> `int fase = 010;` não guarda dez, guarda **oito**. Um zero no começo pede a base 8, herança da linguagem C. Não alinhe números com zeros à esquerda.
