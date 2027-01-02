> [!definicao]
>
> Os operadores de **comparação** fazem uma pergunta sobre dois valores e respondem `true` ou `false`. Os operadores **lógicos** juntam essas respostas: **e** (`&&`), **ou** (`||`), **não** (`!`).

> [!analogia] O porteiro da festa
>
> Na porta do baile, o porteiro tem uma regra: "entra quem tem convite **e** está de sapato". Chegou alguém sem convite? Ele **nem olha para os pés**. Na porta dos fundos a regra é outra: "entra quem é da banda **ou** da cozinha". Mostrou o violão, passou; ninguém pergunta pela cozinha.

```animacao
porteiro-da-festa-cpp
```

## Comparar

| Sinal | Pergunta |
| --- | --- |
| `==` | É igual? |
| `!=` | É diferente? |
| `<` e `>` | É menor? É maior? |
| `<=` e `>=` | É menor ou igual? É maior ou igual? |

```cpp compara.cpp
#include <print>
#include <string>

int main() {
  int baterias = 10;
  std::string nome = "Faísca";

  std::println("{}", baterias == 10);
  std::println("{}", baterias != 10);
  std::println("{}", baterias >= 11);
  std::println("{}", nome == "Faísca");
}
```

```bash
g++ -std=c++23 -Wall -Wextra compara.cpp -o compara && ./compara
```

```text saída
true
false
false
true
```

Textos do tipo `std::string` se comparam com `==` sem problema.

## Juntar perguntas

```cpp junta.cpp
#include <print>

int main() {
  bool temChave = true;
  int baterias = 2;
  bool modoDeus = false;

  std::println("abre a porta: {}", temChave && baterias >= 5);
  std::println("abre com truque: {}", modoDeus || temChave);
  std::println("porta trancada: {}", !temChave);
}
```

```bash
g++ -std=c++23 -Wall -Wextra junta.cpp -o junta && ./junta
```

```text saída
abre a porta: false
abre com truque: true
porta trancada: false
```

Todas as combinações cabem em uma tabela:

| a | b | `a && b` | `a \|\| b` | `!a` |
| --- | --- | --- | --- | --- |
| falso | falso | falso | falso | verdadeiro |
| falso | verdadeiro | falso | **verdadeiro** | verdadeiro |
| verdadeiro | falso | falso | **verdadeiro** | falso |
| verdadeiro | verdadeiro | **verdadeiro** | **verdadeiro** | falso |

## O porteiro que não olha o resto

Quando o lado esquerdo já decide, o direito **não é avaliado**. Isso se chama **curto-circuito**. A função abaixo avisa quando é chamada:

```cpp curto.cpp
#include <print>

bool estaDeSapato() {
  std::println("  (olhou os pés)");
  return true;
}

int main() {
  std::println("Sem convite:");
  bool entra = false && estaDeSapato();
  std::println("  entra? {}", entra);

  std::println("Com convite:");
  entra = true && estaDeSapato();
  std::println("  entra? {}", entra);
}
```

```bash
g++ -std=c++23 -Wall -Wextra curto.cpp -o curto && ./curto
```

```text saída
Sem convite:
  entra? false
Com convite:
  (olhou os pés)
  entra? true
```

Isso protege contas perigosas. Aqui a divisão só acontece quando há tiros:

```cpp protege.cpp
#include <print>

int main() {
  int tiros = 0;
  int acertos = 0;
  bool bomDeMira = tiros > 0 && acertos / tiros >= 1;
  std::println("{}", bomDeMira);
}
```

```bash
g++ -std=c++23 -Wall -Wextra protege.cpp -o protege && ./protege
```

```text saída
false
```

Trocando a ordem dos dois lados, o programa dividiria por zero. **Ponha a proteção na esquerda.**

## Entre dois valores

Na matemática se escreve 1 < x < 10. No C++ isso compila e mente:

```cpp entre.cpp
#include <print>

int main() {
  int x = 50;
  std::println("errado: {}", 1 < x < 10);
  std::println("certo: {}", 1 < x && x < 10);
}
```

```bash
g++ -std=c++23 entre.cpp -o entre && ./entre
```

```text saída
errado: true
certo: false
```

O primeiro calculou `1 < 50`, que é verdadeiro, ou seja, 1. Depois perguntou se 1 é menor que 10. Com `-Wall` há um aviso.

## Quem vem primeiro

Ordem de leitura: `!`, depois as comparações, depois `&&`, por último `||`. Assim, `a || b && c` é lido como `a || (b && c)`. Quase ninguém lembra disso na hora do aperto, então escreva os parênteses.

O `!` tem uma armadilha: `!x == 5` nega o `x` primeiro. O que você quer é `x != 5` ou `!(x == 5)`.

> [!nao] Em palavras
>
> O C++ aceita `and`, `or` e `not` no lugar de `&&`, `||` e `!`. Fazem o mesmo. Quase todo código que você vai encontrar usa os símbolos.

> [!atencao] & não é &&
>
> Um `&` sozinho trabalha com [bits](/conceitos/operadores-de-bits-e-flags-em-cpp) e **não** faz curto-circuito: os dois lados são avaliados sempre. Com `bool` ele às vezes dá a resposta certa por acaso, e o engano fica escondido.
