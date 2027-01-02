> [!definicao]
>
> **`std::string`** é o tipo de texto do C++. Ele guarda uma sequência de caracteres, cresce quando precisa e devolve a memória sozinho. Para usá-lo, inclua `<string>`.

> [!analogia] O colar de letrinhas
>
> Sabe aquelas miçangas com letras? Você enfia uma a uma no cordão e forma um nome. Dá para **pendurar mais** no fim, contar quantas há, trocar a terceira, procurar onde está o F. O cordão é comprido o quanto for preciso: você não precisa escolher o tamanho antes.

```animacao
colar-de-letrinhas-cpp
```

## As operações de todo dia

```cpp colar.cpp
#include <print>
#include <string>

int main() {
  std::string nome = "Robo";
  nome += " Faisca";
  nome = nome + "!";

  std::println("{}", nome);
  std::println("tamanho: {}", nome.size());
  std::println("primeira: {}  última: {}", nome.front(), nome.back());
  std::println("a de número 5: {}", nome[5]);

  nome[0] = 'B';
  std::println("{}", nome);
  std::println("vazio? {}", nome.empty());
}
```

```bash
g++ -std=c++23 -Wall -Wextra colar.cpp -o colar && ./colar
```

```text saída
Robo Faisca!
tamanho: 12
primeira: R  última: !
a de número 5: F
Bobo Faisca!
vazio? false
```

As posições começam do zero, e o espaço também conta como uma posição.

## Comparar

```cpp compara.cpp
#include <print>
#include <string>

int main() {
  std::string digitado = "sair";
  std::println("{}", digitado == "sair");
  std::println("{}", digitado == "Sair");
  std::println("{}", std::string("abacaxi") < std::string("banana"));
  std::println("{}", std::string("Zebra") < std::string("abelha"));
}
```

```bash
g++ -std=c++23 -Wall -Wextra compara.cpp -o compara && ./compara
```

```text saída
true
false
true
true
```

Maiúscula e minúscula são diferentes. E o `<` segue a [tabela de caracteres](/conceitos/char-bool-e-a-tabela-de-caracteres-em-cpp), em que todas as maiúsculas vêm antes: para ele, "Zebra" vem antes de "abelha". Não serve para ordem alfabética de verdade.

## Procurar e recortar

```cpp procura.cpp
#include <print>
#include <string>

int main() {
  std::string comando = "pegar bateria azul";

  auto espaco = comando.find(' ');
  std::string verbo = comando.substr(0, espaco);
  std::string resto = comando.substr(espaco + 1);
  std::println("[{}] [{}]", verbo, resto);

  if (comando.find("vermelha") == std::string::npos) {
    std::println("não fala em vermelha");
  }
  std::println("{} {} {}", comando.contains("azul"), comando.starts_with("pegar"), comando.ends_with("azul"));
}
```

```bash
g++ -std=c++23 -Wall -Wextra procura.cpp -o procura && ./procura
```

```text saída
[pegar] [bateria azul]
não fala em vermelha
true true true
```

| Função | Responde |
| --- | --- |
| `find(x)` | Em que posição está, ou `npos` |
| `contains(x)` | Está aí? |
| `starts_with(x)` e `ends_with(x)` | Começa com? Termina com? |
| `substr(começo, quantos)` | Uma cópia daquele pedaço |

`npos` é um número enorme que significa "em lugar nenhum". Compare com ele antes de usar a posição.

## Letra por letra

```cpp letras.cpp
#include <print>
#include <string>

int main() {
  std::string palavra = "bateria";
  int vogais = 0;
  for (char c : palavra) {
    if (std::string("aeiou").contains(c)) ++vogais;
  }
  std::println("{} vogais", vogais);

  for (char& c : palavra) {
    if (c == 'a') c = '*';
  }
  std::println("{}", palavra);
}
```

```bash
g++ -std=c++23 -Wall -Wextra letras.cpp -o letras && ./letras
```

```text saída
4 vogais
b*teri*
```

Com `char c`, cada letra é uma cópia. Com `char& c`, você mexe no texto original.

## Juntar texto com número

`"Fase " + 3` **não** dá "Fase 3". Use `std::format`, com os mesmos buracos do `println`:

```cpp junta.cpp
#include <format>
#include <print>
#include <string>

int main() {
  std::string titulo = std::format("Fase {} - {}", 3, "Porão");
  std::println("{}", titulo);
  std::println("{}", std::to_string(3) + " vidas");
  std::println("{}", std::stoi("42") + 1);
}
```

```bash
g++ -std=c++23 -Wall -Wextra junta.cpp -o junta && ./junta
```

```text saída
Fase 3 - Porão
3 vidas
43
```

`std::to_string` transforma número em texto. `std::stoi` faz o contrário.

## O susto do acento

```cpp acento.cpp
#include <print>
#include <string>

int main() {
  std::println("{}", std::string("Faisca").size());
  std::println("{}", std::string("Faísca").size());
}
```

```bash
g++ -std=c++23 -Wall -Wextra acento.cpp -o acento && ./acento
```

```text saída
6
7
```

Seis letras, sete bytes: em UTF-8 o "í" ocupa dois. Para mostrar na tela não muda nada. Muda quando você conta, recorta ou percorre letra por letra. O que fazer está em [Acentos e UTF-8](/conceitos/acentos-e-utf-8-em-cpp).

> [!atencao] Duas aspas não se somam
>
> `"Olá, " + "mundo"` não compila: textos entre aspas são arrays do C, e não `std::string`. Um dos lados precisa ser `std::string`. Outra saída é encostar um no outro, `"Olá, " "mundo"`: o compilador junta os dois.
