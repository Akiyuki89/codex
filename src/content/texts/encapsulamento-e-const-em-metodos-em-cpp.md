> [!definicao]
>
> **Encapsular** é esconder os dados e oferecer ações que nunca deixam o objeto em estado inválido. O **`const`** no fim de um método é uma promessa conferida pelo compilador: "eu só olho, não mexo".

> [!analogia] O cofrinho com janelinha
>
> O cofrinho de madeira tem uma **fenda** em cima, onde a moeda entra, e uma **janelinha** de vidro, por onde se vê quanto tem. Pela janelinha ninguém tira nada: ela serve para olhar. E pela fenda só passa moeda. Para quebrar as regras, seria preciso quebrar o cofrinho.

```animacao
cofrinho-com-janelinha-cpp
```

## Fenda e janelinha em código

```cpp bateria.cpp
#include <algorithm>
#include <print>

class Bateria {
public:
  void carregar(int quanto) {
    if (quanto > 0) carga_ = std::min(100, carga_ + quanto);
  }

  bool gastar(int quanto) {
    if (quanto > carga_) return false;
    carga_ -= quanto;
    return true;
  }

  int carga() const { return carga_; }
  bool vazia() const { return carga_ == 0; }

private:
  int carga_ = 50;
};

int main() {
  Bateria b;
  b.carregar(80);
  std::println("depois de carregar: {}", b.carga());

  bool deu = b.gastar(130);
  std::println("gastar 130: {} e a carga ficou {}", deu, b.carga());
}
```

```bash
g++ -std=c++23 -Wall -Wextra bateria.cpp -o bateria && ./bateria
```

```text saída
depois de carregar: 100
gastar 130: false e a carga ficou 100
```

Não existe sequência de chamadas que deixe a carga em 130 ou em -30. Quem usa a classe não precisa lembrar das regras.

Repare no `const` **depois dos parênteses** em `carga()` e `vazia()`. São as janelinhas.

## Para que serve a promessa

O costume em C++ é passar objetos por referência constante, para não copiar. Quem recebe assim só pode **olhar**, e por isso só pode chamar métodos que prometeram olhar:

```cpp promessa.cpp
#include <print>

class Bateria {
public:
  int carga() { return carga_; }

private:
  int carga_ = 50;
};

void desenhar(const Bateria& b) {
  std::println("[{}]", b.carga());
}

int main() {
  Bateria b;
  desenhar(b);
}
```

```bash
g++ -std=c++23 promessa.cpp -o promessa
```

```text saída
promessa.cpp:12:31: error: passing ‘const Bateria’ as ‘this’ argument discards qualifiers [-fpermissive]
```

"discards qualifiers" quer dizer: você ia jogar fora a promessa de não mexer. O `carga()` daqui não mexe em nada, mas **não disse isso**. O conserto é uma palavra: `int carga() const`.

E a promessa vale de verdade. Se um método `const` tentar mudar um campo, o compilador barra:

```cpp mentira.cpp
class Bateria {
public:
  int carga() const { return carga_--; }

private:
  int carga_ = 50;
};

int main() {}
```

```bash
g++ -std=c++23 mentira.cpp -o mentira
```

```text saída
mentira.cpp:3:30: error: decrement of member ‘Bateria::carga_’ in read-only object
```

## Ações no lugar de botões soltos

Um erro comum é esconder os campos e criar, para cada um, um par `getVida` e `setVida`. O cofrinho volta a ficar aberto, com mais código:

| Com setter | Com ação | O que muda |
| --- | --- | --- |
| `setVida(getVida() - 10)` | `levar_dano(10)` | A regra do zero mora na classe |
| `setVida(100)` | `curar_tudo()` | O nome conta a intenção |
| `setX(x + 1)` | `andar(direita)` | Dá para conferir se há parede |

Se um campo aceita qualquer valor e pode mudar à vontade, ele não precisa de porta: use uma `struct` com o campo aberto.

## Devolver sem entregar a chave

```cpp mochila.cpp
#include <print>
#include <string>
#include <vector>

class Mochila {
public:
  void guardar(std::string item) { itens_.push_back(item); }
  const std::vector<std::string>& itens() const { return itens_; }

private:
  std::vector<std::string> itens_;
};

int main() {
  Mochila m;
  m.guardar("chave");
  m.guardar("bateria");
  for (const auto& item : m.itens()) std::println("- {}", item);
}
```

```bash
g++ -std=c++23 -Wall -Wextra mochila.cpp -o mochila && ./mochila
```

```text saída
- chave
- bateria
```

O `itens()` mostra a lista sem copiar e sem deixar mexer. Se ele devolvesse `std::vector<std::string>&`, sem `const`, quem está de fora poderia esvaziar a mochila por conta própria.

> [!nao] A exceção: mutable
>
> Às vezes um método que só lê quer guardar uma anotação interna, como "já fiz esta conta, o resultado é 42". Um campo marcado com `mutable` pode mudar dentro de um método `const`. Use só quando quem está de fora não percebe diferença nenhuma.

> [!atencao] Deixar o const para depois
>
> Colocar `const` em um método obriga os métodos que ele chama a serem `const` também, e assim por diante. Em um projeto sem nenhum, acrescentar o primeiro puxa vinte. Escrevendo desde o começo, não custa nada.
