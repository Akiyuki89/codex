> [!definicao]
>
> O computador guarda bytes. **UTF-8** é a combinação mais usada para transformar letras em bytes: letras sem acento usam **um**, letras acentuadas usam **dois**, emojis usam **quatro**. A `std::string` não sabe disso. Ela conta bytes.

> [!analogia] A letra que ocupa dois quadradinhos
>
> Em um caderno quadriculado, a regra é: letra comum, um quadradinho; letra com acento, **dois**, um para a letra e outro para o chapéu. A palavra "água" ocupa cinco quadradinhos. Se a tesoura cortar no segundo risco, sobra um pedaço de "á" de cada lado, e nenhum dos dois é letra.

```animacao
letra-de-duas-casas-cpp
```

## Contar letras

```cpp conta.cpp
#include <print>
#include <string>
#include <string_view>

int letras(std::string_view texto) {
  int n = 0;
  for (unsigned char byte : texto) {
    if ((byte & 0b1100'0000) != 0b1000'0000) ++n;
  }
  return n;
}

int main() {
  for (std::string t : {"agua", "água", "Faísca", "pão 🔋"}) {
    std::println("{}: {} bytes, {} letras", t, t.size(), letras(t));
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra conta.cpp -o conta && ./conta
```

```text saída
agua: 4 bytes, 4 letras
água: 5 bytes, 4 letras
Faísca: 7 bytes, 6 letras
pão 🔋: 9 bytes, 5 letras
```

O truque está em uma regra do UTF-8: todo byte que é **continuação** de uma letra começa com `10`. A função conta os que não são continuação. O espaço também entra na conta. As [operações de bits](/conceitos/operadores-de-bits-e-flags-em-cpp) olham só os dois primeiros.

## Ver os bytes

```cpp bytes.cpp
#include <print>
#include <string_view>

int main() {
  for (unsigned char b : std::string_view("aá🔋")) std::print("{:08b} ", b);
  std::println("");
}
```

```bash
g++ -std=c++23 -Wall -Wextra bytes.cpp -o bytes && ./bytes
```

```text saída
01100001 11000011 10100001 11110000 10011111 10010100 10001011 
```

| Começo do primeiro byte | Bytes | Exemplos |
| --- | --- | --- |
| `0` | 1 | `a`, `7`, `!` |
| `110` | 2 | `á`, `ç`, `ñ` |
| `1110` | 3 | `€`, letras japonesas |
| `11110` | 4 | Emojis |

Uma boa consequência: um texto sem acento é igual em UTF-8 e na tabela antiga. Programas velhos leem sem perceber.

## O que quebra

```cpp quebra.cpp
#include <cctype>
#include <print>
#include <string>

int main() {
  std::string nome = "água";

  std::string curto = nome.substr(0, 1);
  std::println("primeiro byte: {:x}", static_cast<unsigned char>(curto[0]));

  for (char& c : nome) c = static_cast<char>(std::toupper(static_cast<unsigned char>(c)));
  std::println("{}", nome);
}
```

```bash
g++ -std=c++23 -Wall -Wextra quebra.cpp -o quebra && ./quebra
```

```text saída
primeiro byte: c3
áGUA
```

O `substr(0, 1)` levou meio "á". E o `toupper`, que trabalha byte por byte, deixou o acento minúsculo no meio das maiúsculas.

| Funciona | Não funciona |
| --- | --- |
| Guardar, copiar, emendar, comparar se é igual | `size()` como número de letras |
| Procurar um texto dentro de outro com `find` | `texto[i]` como "a letra i" |
| Gravar em arquivo e ler de volta | `toupper`, `tolower` e `isalpha` |
| Cortar onde há espaço ou `;` | Inverter o texto com `reverse` |

Procurar e cortar em símbolos comuns é seguro, porque nenhum pedaço de letra acentuada se parece com `;` ou com espaço.

## Cortar sem quebrar

Para limitar o nome do jogador a oito letras, recue até o começo de uma:

```cpp corta.cpp
#include <print>
#include <string>
#include <string_view>

std::string primeiras(std::string_view texto, int quantas) {
  std::size_t i = 0;
  while (i < texto.size()) {
    bool comeco = (static_cast<unsigned char>(texto[i]) & 0xC0) != 0x80;
    if (comeco && quantas-- == 0) break;
    ++i;
  }
  return std::string(texto.substr(0, i));
}

int main() {
  std::println("{}", primeiras("Conceição", 7));
  std::println("{}", primeiras("Zé", 7));
}
```

```bash
g++ -std=c++23 -Wall -Wextra corta.cpp -o corta && ./corta
```

```text saída
Conceiç
Zé
```

## Caracteres estranhos no terminal

Apareceu `Ã¡gua` ou `├ígua`? O texto está certo. Quem **mostra** está usando outra tabela. No Linux e no macOS, UTF-8 é o padrão. No Windows, são três conferências:

**Acentos no Windows**

```fluxo
O arquivo .cpp | Salve em UTF-8. No VS Code aparece no canto de baixo
O compilador | No MSVC, acrescente a opção /utf-8
O terminal | std::println cuida disso. Com std::cout, chame SetConsoleOutputCP(CP_UTF8) no começo da main
```

Os passos do Windows vêm da documentação da Microsoft e do padrão da linguagem; os exemplos desta página foram rodados no Linux. A função `SetConsoleOutputCP` está em `<windows.h>`.

> [!nao] Letras que são duas
>
> O "é" também pode ser escrito como "e" seguido de um acento solto: duas letras que se desenham como uma. E alguns emojis juntam vários. Para maiúsculas, ordem alfabética e contagem de verdade em qualquer idioma, use uma biblioteca, como a ICU.

> [!atencao] A fonte do jogo também conta
>
> O texto pode estar perfeito e a tela mostrar `?`. Uma fonte carregada só com as letras básicas não tem o desenho do "ç". Na raylib, é preciso pedir essas letras ao carregar a fonte, como em [Texto, placar e menu](/conceitos/texto-placar-e-menu).
