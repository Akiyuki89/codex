> [!definicao]
>
> Arquivos, teclado e internet entregam **texto**. Contas pedem **números**. Converter é ler os símbolos `'1'` e `'2'` e chegar ao valor doze. A ferramenta mais segura para isso é **`std::from_chars`**, que avisa quando o texto não era um número.

> [!analogia] A palavra "doze"
>
> Escreva "doze ovos" em um papel e ponha na geladeira. Não dá para fazer um bolo com ele. O papel **fala** de doze ovos, e ninguém quebra um papel na tigela. Alguém precisa ler, entender e buscar os ovos. E se estiver escrito "dzoe"? Esse alguém tem de voltar e perguntar.

```animacao
palavra-doze-cpp
```

## O tropeço clássico

```cpp soma.cpp
#include <print>
#include <string>

int main() {
  std::string a = "12", b = "3";
  std::println("texto: {}", a + b);
  std::println("número: {}", std::stoi(a) + std::stoi(b));
}
```

```bash
g++ -std=c++23 -Wall -Wextra soma.cpp -o soma && ./soma
```

```text saída
texto: 123
número: 15
```

O `+` entre textos **emenda**. `std::stoi` ("texto para inteiro") converte.

## stoi: curta e generosa demais

```cpp generosa.cpp
#include <exception>
#include <print>
#include <string>

int main() {
  for (const char* t : {"42", "  42", "42abc", "abc", "99999999999"}) {
    try {
      std::println("\"{}\" -> {}", t, std::stoi(t));
    } catch (const std::exception& e) {
      std::println("\"{}\" -> exceção {}", t, e.what());
    }
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra generosa.cpp -o generosa && ./generosa
```

```text saída
"42" -> 42
"  42" -> 42
"42abc" -> 42
"abc" -> exceção stoi
"99999999999" -> exceção stoi
```

Ela pula espaços no começo, aceita `42abc` como 42 e lança exceção nos dois últimos. Para um teste rápido serve. Para ler um arquivo de fases, `42abc` deveria ser um erro.

## from_chars: a que diz a verdade

```cpp segura.cpp
#include <charconv>
#include <optional>
#include <print>
#include <string_view>

template <typename Numero>
std::optional<Numero> ler(std::string_view texto) {
  Numero valor{};
  const char* fim = texto.data() + texto.size();
  auto [parou, erro] = std::from_chars(texto.data(), fim, valor);
  if (erro != std::errc{} || parou != fim) return std::nullopt;
  return valor;
}

int main() {
  for (const char* t : {"42", "-7", "42abc", "abc", "99999999999", ""}) {
    if (auto n = ler<int>(t)) std::println("\"{}\" -> {}", t, *n);
    else std::println("\"{}\" -> não é um int", t);
  }
  std::println("{}", ler<double>("2.75").value_or(0));
}
```

```bash
g++ -std=c++23 -Wall -Wextra segura.cpp -o segura && ./segura
```

```text saída
"42" -> 42
"-7" -> -7
"42abc" -> não é um int
"abc" -> não é um int
"99999999999" -> não é um int
"" -> não é um int
2.75
```

- `from_chars` recebe o começo, o fim e a variável que vai receber o valor.
- Ela devolve **onde parou** e **que erro houve**. Os dois são abertos com [structured bindings](/conceitos/desestruturar-com-structured-bindings-em-cpp).
- `erro != std::errc{}` quer dizer "houve um problema": não era número ou não coube.
- `parou != fim` quer dizer "sobrou texto". É a conferência que a `stoi` não faz.

A função `ler` devolve um [optional](/conceitos/optional-variant-e-expected-em-cpp): tem número ou não tem. Guarde-a; ela serve para qualquer tipo de número.

## Lado a lado

| | `std::stoi` e família | `std::from_chars` | `atoi`, do C |
| --- | --- | --- | --- |
| Erro | Exceção | Valor devolvido | Devolve 0 em silêncio |
| Lixo no fim | Ignora, sem avisar | Diz onde parou | Ignora |
| Espaço no começo | Pula | Não aceita | Pula |
| Pede memória | Pode criar uma `string` | Não | Não |
| Use | Testes rápidos | Arquivos, rede, jogos | Nunca |

## Do número para o texto

```cpp volta.cpp
#include <format>
#include <print>
#include <string>

int main() {
  int pontos = 1250;
  double tempo = 73.4;

  std::println("{}", "pontos: " + std::to_string(pontos));
  std::println("{}", std::to_string(tempo));
  std::println("{}", std::format("{}", tempo));
  std::println("{}", std::format("{:.2f}", tempo));
}
```

```bash
g++ -std=c++23 -Wall -Wextra volta.cpp -o volta && ./volta
```

```text saída
pontos: 1250
73.400000
73.4
73.40
```

`std::to_string` serve bem para inteiros. Com vírgula, ela sempre escreve seis casas no C++23. O [std::format](/conceitos/format-e-a-formatacao-de-texto-em-cpp) mostra o menor texto que volta a ser o mesmo número, ou as casas que você pedir.

## Letra e número

Um algarismo sozinho tem um atalho, porque os símbolos de `'0'` a `'9'` são vizinhos na [tabela](/conceitos/char-bool-e-a-tabela-de-caracteres-em-cpp):

```cpp digito.cpp
#include <print>

int main() {
  char tecla = '7';
  int numero = tecla - '0';
  std::println("{} {}", numero, static_cast<int>(tecla));
}
```

```bash
g++ -std=c++23 -Wall -Wextra digito.cpp -o digito && ./digito
```

```text saída
7 55
```

Sem o `- '0'`, sai a posição do símbolo na tabela, e não o algarismo.

> [!nao] Outras bases
>
> `std::from_chars(inicio, fim, valor, 16)` lê hexadecimal, sem o `0x`. Cores de arquivos de imagem e de páginas aparecem assim: `ff8800`.

> [!atencao] Vírgula ou ponto
>
> `from_chars` e `std::format` usam sempre o **ponto**, qualquer que seja o idioma do computador. Isso é bom para arquivos: o jogo gravado no Brasil abre em qualquer país. A `std::stod` segue a configuração do programa, e pode ler "2.75" como 2 em uma máquina e certo em outra.
