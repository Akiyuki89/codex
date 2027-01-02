> [!definicao]
>
> **`char`** guarda **um** símbolo: uma letra, um algarismo, um sinal. **`bool`** guarda a resposta de uma pergunta de sim ou não. Os dois ocupam um byte e, por dentro, os dois são números.

> [!analogia] Os carimbos numerados
>
> Na oficina, cada carimbo de letra tem um **número gravado embaixo**: 65 é o A, 66 é o B, 67 é o C. No pedido ninguém escreve "passe o A". Escreve "passe o 65". Quem olha a caixa de baixo vê números; quem olha o papel carimbado vê letras. **É a mesma peça, vista de dois lados.**

```animacao
carimbos-numerados-cpp
```

## A letra e o número dela

```cpp letra.cpp
#include <print>

int main() {
  char nivel = 'A';
  std::println("{} é o número {}", nivel, static_cast<int>(nivel));

  nivel = nivel + 1;
  std::println("A próxima é {}", nivel);
}
```

```bash
g++ -std=c++23 -Wall -Wextra letra.cpp -o letra && ./letra
```

```text saída
A é o número 65
A próxima é B
```

`static_cast<int>(...)` é o jeito de dizer "trate isto como `int`". Você pediu o outro lado do carimbo.

## A tabela

Os números seguem uma lista combinada nos anos 1960, chamada **ASCII**. Não precisa decorar; três trechos ajudam:

| Símbolos | Números | Para que serve saber |
| --- | --- | --- |
| `'0'` a `'9'` | 48 a 57 | Estão em ordem |
| `'A'` a `'Z'` | 65 a 90 | Maiúsculas em ordem |
| `'a'` a `'z'` | 97 a 122 | Minúsculas, 32 a mais que as maiúsculas |

Como os algarismos estão em ordem, dá para tirar o valor de um deles:

```cpp algarismo.cpp
#include <print>

int main() {
  char tecla = '7';
  int valor = tecla - '0';
  std::println("Errado: {}  Certo: {}", tecla + 1, valor + 1);
}
```

```bash
g++ -std=c++23 -Wall -Wextra algarismo.cpp -o algarismo && ./algarismo
```

```text saída
Errado: 56  Certo: 8
```

O `'7'` vale 55 na tabela. Por isso `tecla + 1` deu 56. Tirando o `'0'`, que vale 48, sobra 7.

## Aspas simples ou duplas

| Escrito | É | Tamanho |
| --- | --- | --- |
| `'A'` | Um `char` | Um símbolo |
| `"A"` | Um texto com uma letra | Uma letra **mais** uma marca de fim, que você não vê |

Trocar uma pela outra dá erro ou aviso. Aspas simples são para **um** símbolo só.

## Símbolos que não se digitam

Uma barra invertida dentro das aspas começa um símbolo especial:

| Código | Faz |
| --- | --- |
| `\n` | Pula para a linha de baixo |
| `\t` | Avança como a tecla Tab |
| `\\` | Uma barra invertida de verdade |
| `\"` | Aspas dentro de um texto |

Por isso um caminho do Windows se escreve `"C:\\jogo\\fase.txt"`.

## Perguntas prontas sobre letras

```cpp perguntas.cpp
#include <cctype>
#include <print>

int main() {
  unsigned char tecla = 'w';
  std::println("É letra? {}", std::isalpha(tecla) != 0);
  std::println("É algarismo? {}", std::isdigit(tecla) != 0);
  std::println("Maiúscula: {}", static_cast<char>(std::toupper(tecla)));
}
```

```bash
g++ -std=c++23 -Wall -Wextra perguntas.cpp -o perguntas && ./perguntas
```

```text saída
É letra? true
É algarismo? false
Maiúscula: W
```

As funções de `<cctype>` pedem um `unsigned char`. Com um `char` comum, um símbolo fora da tabela pode virar número negativo e dar problema.

## bool: sim ou não

```cpp chao.cpp
#include <iostream>
#include <print>

int main() {
  int altura = 0;
  bool noChao = altura == 0;

  std::println("{}", noChao);
  std::cout << noChao << '\n';
  std::cout << true + true << '\n';
}
```

```bash
g++ -std=c++23 -Wall -Wextra chao.cpp -o chao && ./chao
```

```text saída
true
1
2
```

O `std::println` escreve `true`. O `std::cout` escreve `1`, porque mostra o número de dentro. E como `true` é 1, somar dois deles dá 2.

No caminho contrário, qualquer número diferente de zero conta como verdadeiro. Evite depender disso: `if (baterias > 0)` é mais claro que `if (baterias)`.

> [!atencao] Acento não cabe
>
> `char letra = 'ã';` não funciona como parece. Em UTF-8, o jeito atual de guardar textos, o "ã" ocupa **dois** bytes, e o `char` tem um. Para letras com acento, use textos e leia [Acentos e UTF-8](/conceitos/acentos-e-utf-8-em-cpp).
