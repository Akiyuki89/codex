> [!definicao]
>
> São três **caixas** da biblioteca padrão. **`std::optional<T>`** guarda um valor ou **nada**. **`std::variant<A, B>`** guarda **um** entre vários tipos. **`std::expected<T, E>`** guarda o resultado ou **o motivo** de não haver um.

> [!analogia] Três respostas do correio
>
> Você pergunta se chegou encomenda. Resposta um: "**não chegou** nada" ou a encomenda. Resposta dois: chegou **uma** coisa, que pode ser carta, caixa ou tubo. Resposta três: a encomenda ou um **papel explicando** por que não foi entregue. O pior carteiro é o quarto, que entrega uma caixa vazia e vai embora sem dizer nada.

```animacao
encomenda-e-bilhete-cpp
```

## O número mágico

```text o jeito antigo
int procurar(std::string nome);   // devolve -1 se não achar
```

Quem usa precisa lembrar do `-1`. Esqueceu, e a posição -1 vira índice de uma lista. O tipo `int` não conta que pode dar errado.

## optional: tem ou não tem

```cpp procura.cpp
#include <optional>
#include <print>
#include <string>
#include <vector>

std::optional<int> procurar(const std::vector<std::string>& mochila, const std::string& item) {
  for (int i = 0; i < static_cast<int>(mochila.size()); ++i) {
    if (mochila[i] == item) return i;
  }
  return std::nullopt;
}

int main() {
  std::vector<std::string> mochila{"corda", "chave", "bateria"};

  if (auto onde = procurar(mochila, "chave")) {
    std::println("a chave está no bolso {}", *onde);
  }
  std::println("lanterna? {}", procurar(mochila, "lanterna").has_value());
  std::println("ou no bolso {}", procurar(mochila, "lanterna").value_or(0));
}
```

```bash
g++ -std=c++23 -Wall -Wextra procura.cpp -o procura && ./procura
```

```text saída
a chave está no bolso 1
lanterna? false
ou no bolso 0
```

- `return i;` guarda o valor. `return std::nullopt;` devolve a caixa vazia.
- `if (auto onde = ...)` já confere. Dentro do `if`, `*onde` abre a caixa.
- `value_or(0)` abre ou usa um reserva.

Abrir vazia com `*` é [comportamento indefinido](/conceitos/comportamento-indefinido-o-que-e-e-por-que-evitar-em-cpp). Com `.value()`, sai uma exceção, `std::bad_optional_access`.

## variant: um destes

O que há em um baú? Uma chave, moedas ou uma armadilha. Nunca duas coisas:

```cpp bau.cpp
#include <print>
#include <string>
#include <variant>

struct Chave { std::string cor; };
struct Moedas { int quantas; };
struct Armadilha { int dano; };

using Bau = std::variant<Chave, Moedas, Armadilha>;

int main() {
  Bau b = Moedas{30};
  std::println("é chave? {}", std::holds_alternative<Chave>(b));

  if (auto* m = std::get_if<Moedas>(&b)) {
    std::println("{} moedas", m->quantas);
  }

  b = Armadilha{5};
  std::println("agora é o tipo número {}", b.index());
  std::println("{} bytes", sizeof(Bau));
}
```

```bash
g++ -std=c++23 -Wall -Wextra bau.cpp -o bau && ./bau
```

```text saída
é chave? false
30 moedas
agora é o tipo número 2
40 bytes
```

`index()` conta a partir do zero: 2 é o terceiro da lista. O tamanho é o do maior tipo mais uma marcação de qual está dentro. Nada vai para o heap por causa do `variant`.

Tratar cada caso sem uma fila de `if` é assunto de [std::visit](/conceitos/visit-e-o-lugar-do-polimorfismo-em-cpp).

## expected: o resultado ou o motivo

O `optional` diz que não deu, e não diz **por quê**:

```cpp abrir.cpp
#include <expected>
#include <print>
#include <string>

enum class Erro { nao_existe, versao_antiga };

struct Jogo { int fase; };

std::expected<Jogo, Erro> carregar(const std::string& nome) {
  if (nome == "novo.sav") return Jogo{4};
  if (nome == "velho.sav") return std::unexpected(Erro::versao_antiga);
  return std::unexpected(Erro::nao_existe);
}

void tentar(const std::string& nome) {
  auto r = carregar(nome);
  if (r) {
    std::println("{}: continua na fase {}", nome, r->fase);
  } else if (r.error() == Erro::versao_antiga) {
    std::println("{}: gravado em outra versão", nome);
  } else {
    std::println("{}: não achei", nome);
  }
}

int main() {
  tentar("novo.sav");
  tentar("velho.sav");
  tentar("outro.sav");
}
```

```bash
g++ -std=c++23 -Wall -Wextra abrir.cpp -o abrir && ./abrir
```

```text saída
novo.sav: continua na fase 4
velho.sav: gravado em outra versão
outro.sav: não achei
```

## Emendar sem um monte de if

Com três passos que podem falhar, os `if` se empilham. Desde o C++23 dá para emendar:

```cpp corrente.cpp
#include <optional>
#include <print>

std::optional<int> ler_fase(bool tem) { return tem ? std::optional(3) : std::nullopt; }
std::optional<int> proxima(int f) { return f < 9 ? std::optional(f + 1) : std::nullopt; }

int main() {
  for (bool tem : {true, false}) {
    int pontos = ler_fase(tem)
                     .and_then(proxima)
                     .transform([](int f) { return f * 100; })
                     .value_or(0);
    std::println("{}", pontos);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra corrente.cpp -o corrente && ./corrente
```

```text saída
400
0
```

`and_then` chama um passo que **também pode falhar**. `transform` chama um que sempre dá certo. Na primeira caixa vazia, os próximos são pulados. `std::expected` tem os mesmos nomes e leva o erro até o fim.

## Qual caixa

| Situação | Caixa |
| --- | --- |
| Não achar é normal | `optional` |
| Um campo que pode faltar | `optional` |
| Estados diferentes, com dados diferentes | `variant` |
| Pode falhar, e quem chama decide o que fazer | `expected` |
| A falha impede o programa de continuar | [Exceção](/conceitos/excecoes-e-noexcept-em-cpp) |

> [!nao] E o ponteiro nulo?
>
> `Robo*` com `nullptr` também quer dizer "pode não haver". Use ponteiro quando o objeto **mora em outro lugar** e você só quer apontar. Use `optional` quando a caixa **guarda** o valor.

> [!atencao] optional de referência
>
> `std::optional<Robo&>` não existe no C++23 e está previsto no C++26. Até lá, para "achei este robô aqui dentro ou nenhum", devolva um ponteiro comum.
