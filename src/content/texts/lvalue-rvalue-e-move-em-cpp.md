> [!definicao]
>
> Toda expressão em C++ é de um de dois grupos. **lvalue** é algo que tem **lugar e nome**, como uma variável. **rvalue** é um valor **passageiro**, que some no fim da linha. O compilador usa essa diferença para decidir entre copiar e mover.

> [!analogia] A caixa na calçada
>
> Uma caixa com o **seu nome** na etiqueta, na porta de casa: ninguém leva, no máximo tiram uma foto para fazer outra igual. Uma caixa **sem nome** na calçada, com um papel "**pode levar**": quem passa leva embora, sem culpa. Escrever "pode levar" em uma caixa não faz a caixa andar. Só **dá permissão** a quem passar.

```animacao
caixa-na-calcada-cpp
```

## Separar os dois

Pergunta prática: **dá para tirar o endereço dela com `&`**?

| Expressão | Grupo | Por quê |
| --- | --- | --- |
| `vida` | lvalue | Tem nome |
| `lista[0]` | lvalue | Tem lugar fixo |
| `42` | rvalue | É só um valor |
| `vida + 1` | rvalue | Resultado de uma conta |
| `criarNome()` | rvalue | Devolvido por valor, sem nome |
| `std::move(vida)` | Vale como rvalue | Você deu permissão |

Os nomes vêm de *left* e *right*: antigamente, o que podia ficar à esquerda ou só à direita do `=`. Hoje a ideia de "fica" e "passageiro" ajuda mais.

## Dois parâmetros, duas portas

Com dois `&&`, um parâmetro só aceita passageiros. Assim dá para ter uma versão para cada caso:

```cpp portas.cpp
#include <print>
#include <string>
#include <utility>

void guardar(const std::string& s) { std::println("copiar  \"{}\"", s); }
void guardar(std::string&& s) { std::println("levar   \"{}\"", s); }

std::string criarNome() { return "novo"; }

int main() {
  std::string nome = "meu";
  guardar(nome);
  guardar(criarNome());
  guardar("direto");
  guardar(std::move(nome));
}
```

```bash
g++ -std=c++23 -Wall -Wextra portas.cpp -o portas && ./portas
```

```text saída
copiar  "meu"
levar   "novo"
levar   "direto"
levar   "meu"
```

O compilador escolheu a porta olhando se a caixa tinha dono. É assim que `push_back` sabe quando copiar e quando mover: ele tem essas duas versões.

## std::move não move

```cpp nada.cpp
#include <print>
#include <string>
#include <utility>

int main() {
  std::string a = "uma frase comprida o bastante para morar no heap";
  std::string&& papel = std::move(a);
  std::println("ainda está aqui: {}", !papel.empty());

  std::string b = std::move(a);
  std::println("e agora? {}", !a.empty());
}
```

```bash
g++ -std=c++23 -Wall -Wextra nada.cpp -o nada && ./nada
```

```text saída
ainda está aqui: true
e agora? false
```

Na primeira vez, só se colou o papel "pode levar". `papel` é apenas outro nome para `a`, e ninguém levou nada. Quem leva é o **construtor** ou a **atribuição** que recebe o valor, na linha do `b`. Um nome mais honesto seria `std::pode_levar`.

## Quem tem nome volta a ser lvalue

Dentro da função, o parâmetro `&&` **tem nome**. Logo, é tratado como lvalue, e para passá-lo adiante é preciso pedir de novo:

```cpp nome.cpp
#include <print>
#include <string>
#include <utility>

void fim(const std::string&) { std::println("copiou"); }
void fim(std::string&&) { std::println("levou"); }

void meio(std::string&& s) {
  fim(s);
  fim(std::move(s));
}

int main() { meio("oi"); }
```

```bash
g++ -std=c++23 -Wall -Wextra nome.cpp -o nome && ./nome
```

```text saída
copiou
levou
```

É uma proteção: você ainda pode usar `s` nas linhas seguintes, então o compilador não o entrega sem ordem.

## Três enganos com std::move

**Mover algo `const`.** O papel está colado, mas a caixa está trancada. Ele copia, sem avisar:

```cpp trancada.cpp
#include <print>
#include <string>
#include <utility>

int main() {
  const std::string nome = "um nome comprido demais para caber na ficha";
  std::string outro = std::move(nome);
  std::println("o original continua cheio: {}", !nome.empty());
}
```

```bash
g++ -std=c++23 -Wall -Wextra trancada.cpp -o trancada && ./trancada
```

```text saída
o original continua cheio: true
```

**Mover no `return`.** O compilador já faz melhor do que mover, e o `std::move` atrapalha:

```cpp retorno.cpp
#include <string>
#include <utility>

std::string criar() {
  std::string s = "oi";
  return std::move(s);
}

int main() { return criar().empty(); }
```

```bash
g++ -std=c++23 -Wall -Wextra retorno.cpp -o retorno 2>&1 | grep warning
```

```text saída
retorno.cpp:6:19: warning: moving a local object in a return statement prevents copy elision [-Wpessimizing-move]
```

**Usar depois de mover.** Leia `std::move(x)` como "**não toco mais em `x`**", a não ser para dar a ele um valor novo.

> [!nao] O terceiro &&
>
> Em um template, `T&&` tem outro significado: aceita os dois grupos. Essa história está em [Perfect forwarding](/conceitos/perfect-forwarding-e-forward-em-cpp).

> [!atencao] Na maior parte do tempo, não escreva nada
>
> Passar temporários e devolver variáveis já move sozinho. Um código cheio de `std::move` costuma ter vários que não fazem nada, e um que causa erro. Use quando entrega uma variável **com nome** pela última vez.
