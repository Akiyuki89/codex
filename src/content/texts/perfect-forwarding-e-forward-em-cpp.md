> [!definicao]
>
> **Perfect forwarding** ("repasse perfeito") é uma função receber um argumento e entregá-lo a outra **sem mudar a natureza dele**. O que veio emprestado segue emprestado; o que veio de presente segue de presente, sem nenhuma cópia no caminho.

> [!analogia] O porteiro e o pacote
>
> O porteiro do prédio recebe pacotes para o seu Tião. Uns são **presentes**: pode abrir e ficar. Outros são **emprestados**: é para olhar e devolver. O bom porteiro entrega o pacote com o **mesmo recado** que recebeu. O porteiro distraído diz "é emprestado" para tudo, e seu Tião tira cópia de coisas que já eram dele.

```animacao
porteiro-do-pacote-cpp
```

## O porteiro distraído

`Som` avisa quando é copiado e quando é levado. A diferença entre os dois está em [lvalue, rvalue e std::move](/conceitos/lvalue-rvalue-e-move-em-cpp):

```cpp distraido.cpp
#include <print>
#include <utility>

struct Som {
  Som() = default;
  Som(const Som&) { std::println("  copiou o som"); }
  Som(Som&&) noexcept { std::println("  levou o som"); }
};

struct Canal {
  explicit Canal(Som s) : som(std::move(s)) {}
  Som som;
};

template <typename T>
Canal abrir(const T& s) {
  return Canal(s);
}

int main() {
  std::println("presente:");
  [[maybe_unused]] Canal c = abrir(Som{});
}
```

```bash
g++ -std=c++23 -Wall -Wextra distraido.cpp -o distraido && ./distraido
```

```text saída
presente:
  copiou o som
  levou o som
```

O som era temporário, ninguém mais ia usar. Mesmo assim foi copiado: o parâmetro `const T&` transforma tudo em empréstimo.

## O porteiro atento

```cpp atento.cpp
#include <print>
#include <utility>

struct Som {
  Som() = default;
  Som(const Som&) { std::println("  copiou o som"); }
  Som(Som&&) noexcept { std::println("  levou o som"); }
};

struct Canal {
  explicit Canal(Som s) : som(std::move(s)) {}
  Som som;
};

template <typename T>
Canal abrir(T&& s) {
  return Canal(std::forward<T>(s));
}

int main() {
  std::println("presente:");
  [[maybe_unused]] Canal a = abrir(Som{});

  std::println("emprestado:");
  Som meu;
  [[maybe_unused]] Canal b = abrir(meu);
}
```

```bash
g++ -std=c++23 -Wall -Wextra atento.cpp -o atento && ./atento
```

```text saída
presente:
  levou o som
  levou o som
emprestado:
  copiou o som
  levou o som
```

O `[[maybe_unused]]` só avisa ao compilador que as variáveis existem para a demonstração. No primeiro caso, nenhuma cópia: o som foi levado até o parâmetro do `Canal` e de lá para o campo. No segundo, uma cópia só, e necessária, porque `meu` continua sendo meu.

Duas mudanças fizeram isso:

- **`T&&` em um template** não quer dizer "só aceito presente". Quando `T` é deduzido na chamada, ele aceita os dois e **anota em `T`** qual foi. Chama-se *forwarding reference* ("referência de repasse").
- **`std::forward<T>(s)`** lê essa anotação. Se veio de presente, repassa como presente. Se veio emprestado, como empréstimo.

## Por que não usar sempre std::move

| | O que faz |
| --- | --- |
| `s` sozinho | Empréstimo, sempre. Uma variável com nome é tratada como emprestada |
| `std::move(s)` | Presente, sempre. Esvaziaria o som de quem só emprestou |
| `std::forward<T>(s)` | Do jeito que chegou |

## Qualquer número de argumentos

Junte com um [pacote](/conceitos/templates-variadicos-e-fold-expressions-em-cpp) e você tem a base de muitas funções da biblioteca. Uma fase que cria inimigos lá dentro:

```cpp fase.cpp
#include <memory>
#include <print>
#include <string>
#include <utility>
#include <vector>

struct Inimigo {
  virtual ~Inimigo() = default;
  virtual void mostrar() const = 0;
};

struct Drone final : Inimigo {
  explicit Drone(double a) : altura(a) {}
  void mostrar() const override { std::println("drone a {}", altura); }
  double altura;
};

struct Chefe final : Inimigo {
  Chefe(std::string n, int v) : nome(std::move(n)), vida(v) {}
  void mostrar() const override { std::println("{} com vida {}", nome, vida); }
  std::string nome;
  int vida;
};

class Fase {
public:
  template <typename T, typename... Args>
  T& criar(Args&&... args) {
    auto novo = std::make_unique<T>(std::forward<Args>(args)...);
    T& ref = *novo;
    inimigos_.push_back(std::move(novo));
    return ref;
  }
  void mostrar() const { for (const auto& e : inimigos_) e->mostrar(); }

private:
  std::vector<std::unique_ptr<Inimigo>> inimigos_;
};

int main() {
  Fase porao;
  porao.criar<Drone>(2.5);
  porao.criar<Chefe>("Rei Pó", 500).vida += 50;
  porao.mostrar();
}
```

```bash
g++ -std=c++23 -Wall -Wextra fase.cpp -o fase && ./fase
```

```text saída
drone a 2.5
Rei Pó com vida 550
```

`std::forward<Args>(args)...` com os três pontos **no fim** se abre em um `forward` para cada argumento. `Fase` não conhece os construtores de ninguém e funciona com inimigos que ainda vão ser inventados.

O `emplace_back` de um `std::vector` faz o mesmo: recebe os argumentos e constrói o item direto no lugar.

## Quando T&& é referência de repasse

```ramos
Este && é de repasse?
template de função, e T é deduzido na chamada: void f(T&& x) -> Sim
auto&& em uma variável ou em uma lambda -> Sim
Tipo escrito por extenso: void f(Som&& x) -> Não. Só aceita presente
Método de uma classe template: void guardar(T&& x) dentro de Lista -> Não. O T já foi decidido pela classe
const T&& -> Não
```

> [!nao] Precisa mesmo?
>
> Quase nunca em código do dia a dia. Uma função que recebe e guarda pode receber por valor e usar `std::move`: custa um movimento a mais e qualquer pessoa entende. Use o repasse em peças genéricas, que servem a muitos tipos.

> [!atencao] Repassar duas vezes
>
> Depois de `std::forward`, o objeto pode ter sido esvaziado. Em um laço que chama `f(std::forward<T>(x))` várias vezes, só a primeira volta é segura. Repasse uma vez, na última linha que usa o valor.
