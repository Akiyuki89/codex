> [!definicao]
>
> **`std::string`** é um texto **com dono**: guarda as letras, cresce e se devolve sozinho. **`std::string_view`** é uma **janela** para um texto que já existe em outro lugar. Ela guarda onde começa e quantas letras olhar, e mais nada.

> [!analogia] A moldura de papelão
>
> Para mostrar só um parágrafo de uma página, a professora não copia o parágrafo. Ela põe por cima uma **moldura de papelão** com um furo retangular. Mover a moldura não custa nada. Mas se alguém levar o livro embora, a moldura fica mostrando a **mesa**.

```animacao
moldura-na-pagina-cpp
```

## O que uma string sabe fazer

O básico está em [Primeiro contato com std::string](/conceitos/primeiro-contato-com-string-em-cpp). Aqui, procurar, trocar e recortar:

```cpp recado.cpp
#include <print>
#include <string>

int main() {
  std::string aviso = "Faísca pegou uma bateria";

  std::println("{}", aviso.contains("bateria"));
  std::println("{}", aviso.starts_with("Faísca"));

  auto onde = aviso.find("uma");
  aviso.replace(onde, 3, "a última");
  std::println("{}", aviso);

  if (aviso.find("chave") == std::string::npos) std::println("sem chave por aqui");

  aviso += '!';
  aviso.insert(0, ">> ");
  std::println("{}", aviso);
}
```

```bash
g++ -std=c++23 -Wall -Wextra recado.cpp -o recado && ./recado
```

```text saída
true
true
Faísca pegou a última bateria
sem chave por aqui
>> Faísca pegou a última bateria!
```

- `find` devolve a posição. Se não achar, devolve `npos`, um número enorme que quer dizer "em lugar nenhum". Compare sempre com ele antes de usar.
- `replace(onde, 3, ...)` troca 3 letras a partir dali.
- `+=` acrescenta no fim, e é barato. `insert` no começo empurra todo o resto.

## Uma função que só quer ler

Como receber um texto? Com `std::string`, copia-se. Com `const std::string&`, não se copia uma `string`, mas um texto entre aspas precisa virar uma antes, o que pode pedir memória. A view aceita os dois sem copiar nada:

```cpp olha.cpp
#include <print>
#include <string>
#include <string_view>

int contar(std::string_view texto, char qual) {
  int n = 0;
  for (char c : texto) {
    if (c == qual) ++n;
  }
  return n;
}

int main() {
  std::string mapa = "#..B..B..#";
  std::println("{}", contar(mapa, 'B'));
  std::println("{}", contar("B.B.B", 'B'));

  std::string_view meio = std::string_view(mapa).substr(3, 4);
  std::println("{} ({} letras)", meio, meio.size());
  std::println("{} bytes", sizeof(meio));
}
```

```bash
g++ -std=c++23 -Wall -Wextra olha.cpp -o olha && ./olha
```

```text saída
2
3
B..B (4 letras)
16 bytes
```

O `substr` de uma **string** cria um texto novo. O de uma **view** só move a moldura. A view tem sempre o mesmo tamanho: um endereço e uma quantidade, seja para três letras ou três milhões.

Passe a view **por valor**, sem `&`. Ela é pequena.

## Cortar uma linha em pedaços

Ler `"vida=80;fase=3"` sem copiar nenhum pedaço:

```cpp cortar.cpp
#include <print>
#include <string_view>

void ler(std::string_view linha) {
  while (!linha.empty()) {
    auto fim = linha.find(';');
    std::string_view pedaco = linha.substr(0, fim);

    auto igual = pedaco.find('=');
    if (igual != std::string_view::npos) {
      std::println("{} -> {}", pedaco.substr(0, igual), pedaco.substr(igual + 1));
    }

    if (fim == std::string_view::npos) break;
    linha.remove_prefix(fim + 1);
  }
}

int main() { ler("vida=80;fase=3;nome=Faísca"); }
```

```bash
g++ -std=c++23 -Wall -Wextra cortar.cpp -o cortar && ./cortar
```

```text saída
vida -> 80
fase -> 3
nome -> Faísca
```

`remove_prefix` anda com o começo da moldura. O texto original continua inteiro. E `substr(0, npos)` quer dizer "até o fim", por isso o último pedaço funciona sem `;`.

## O livro que foi embora

```cpp sumiu.cpp
#include <print>
#include <string>
#include <string_view>

std::string nome_completo(int fase) { return "fase secreta numero " + std::to_string(fase); }

int main() {
  std::string_view v = nome_completo(7);
  std::println("{}", v);
}
```

```bash
g++ -std=c++23 -g -fsanitize=address sumiu.cpp -o sumiu && ./sumiu
```

```text saída
ERROR: AddressSanitizer: heap-use-after-free
```

A função devolveu uma `string` temporária. Ela morreu no fim daquela linha, e `v` ficou olhando para a mesa. O compilador não avisou: quem pegou foi o [AddressSanitizer](/conceitos/addresssanitizer-e-valgrind-em-cpp). O conserto é `std::string v = nome_completo(7);`.

## Qual usar

| Onde | Use |
| --- | --- |
| Parâmetro que só lê | `std::string_view` |
| Campo de uma classe | `std::string` |
| Retorno de função que monta texto | `std::string` |
| Constante conhecida ao compilar | `constexpr std::string_view` |
| Entregar a uma biblioteca em C | `std::string` e `.c_str()` |

O último caso tem motivo. Funções em C param na primeira letra de valor zero, que marca o fim do texto. Uma view pode terminar no meio de um texto maior e **não tem** essa marca.

> [!nao] Textos curtos não vão ao heap
>
> Até uns 15 bytes, a `std::string` do GCC guarda as letras dentro dela mesma, sem pedir memória. Por isso nomes curtos são tão baratos. O nome dessa técnica é *small string optimization*.

> [!atencao] Índice não é letra
>
> `texto[0]` devolve um **byte**. Em "água", o primeiro byte é só metade do "á". Antes de cortar textos com acento por posição, leia [Acentos e UTF-8](/conceitos/acentos-e-utf-8-em-cpp).
