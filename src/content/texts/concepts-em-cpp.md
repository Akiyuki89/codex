> [!definicao]
>
> Um **concept** é uma lista de exigências com nome. Ele responde, **durante a compilação**, se um tipo serve. Com ele, um template para de aceitar qualquer coisa e diz logo na porta quem pode entrar.

> [!analogia] A placa de altura
>
> Na entrada do carrossel há uma placa: "a partir de **1,10 m**". Quem não alcança descobre **na fila**, e não com o brinquedo girando. A placa não pergunta nome nem idade. Interessa só uma coisa: a criança alcança a marca?

```animacao
placa-de-altura-cpp
```

## Sem placa

```cpp semplaca.cpp
#include <string>

template <typename T>
T media(T a, T b) { return (a + b) / 2; }

int main() {
  std::string a = "oi", b = "tchau";
  media(a, b);
}
```

```bash
g++ -std=c++23 semplaca.cpp -o semplaca
```

```text saída
semplaca.cpp:4:36: error: no match for ‘operator/’ (operand types are ‘std::__cxx11::basic_string<char>’ and ‘int’)
```

O erro aponta a linha 4, **dentro** do template, que está certa. Em uma biblioteca grande, a mensagem falaria de um arquivo que você nunca abriu.

## Com placa

```cpp complaca.cpp
#include <concepts>
#include <string>

template <typename T>
concept Numero = std::integral<T> || std::floating_point<T>;

template <Numero T>
T media(T a, T b) { return (a + b) / 2; }

int main() {
  std::string a = "oi", b = "tchau";
  media(a, b);
}
```

```bash
g++ -std=c++23 complaca.cpp -o complaca
```

```text saída
complaca.cpp:12:8: error: no matching function for call to ‘media(std::string&, std::string&)’
complaca.cpp:8:3: note: constraints not satisfied
complaca.cpp:5:9:   required for the satisfaction of ‘Numero<T>’ [with T = std::__cxx11::basic_string<char, std::char_traits<char>, std::allocator<char> >]
```

Agora o erro aponta a linha 12, a **sua**, e avisa: exigências não cumpridas. `std::integral` quer dizer "é um tipo inteiro" e `std::floating_point`, "é número com vírgula". Os dois vêm prontos.

## Escrever a própria exigência

O `requires` lista expressões que precisam **compilar**. Aqui, o que é preciso para algo levar dano:

```cpp alvo.cpp
#include <concepts>
#include <print>

template <typename T>
concept Alvo = requires(T t, int d) {
  { t.vida() } -> std::convertible_to<int>;
  t.levar_dano(d);
};

class Barril {
public:
  int vida() const { return vida_; }
  void levar_dano(int d) { vida_ -= d; }

private:
  int vida_ = 20;
};

struct Nuvem {};

void explodir(Alvo auto& alvo) {
  alvo.levar_dano(15);
  std::println("sobrou {}", alvo.vida());
}

int main() {
  Barril b;
  explodir(b);
  std::println("barril serve? {}", Alvo<Barril>);
  std::println("nuvem serve?  {}", Alvo<Nuvem>);
}
```

```bash
g++ -std=c++23 -Wall -Wextra alvo.cpp -o alvo && ./alvo
```

```text saída
sobrou 5
barril serve? true
nuvem serve?  false
```

- `requires(T t, int d) { ... }` diz: "suponha um `t` e um `d`; estas linhas precisam fazer sentido". Nada ali é executado.
- `{ t.vida() } -> std::convertible_to<int>` exige, além da chamada, que o resultado vire `int`.
- `Alvo auto& alvo` é a forma curta de escrever um template com placa.
- Um concept pode ser usado como pergunta: vale `true` ou `false`.

`Barril` não sabe que `Alvo` existe. Não herdou de nada. Ele **serve** porque tem o que foi pedido.

## Ou uma interface?

[Classe abstrata](/conceitos/classes-abstratas-e-interfaces-em-cpp) e concept respondem à mesma pergunta em momentos diferentes:

| | Interface com `virtual` | Concept |
| --- | --- | --- |
| Quando se decide | Com o jogo rodando | Ao compilar |
| A classe precisa se declarar? | Sim, herdando | Não |
| Lista com tipos misturados | Sim | Não |
| Custo por chamada | Dois saltos | Nenhum |
| Bom para | Inimigos da fase, telas | Contas, algoritmos, contêineres |

## Quem é mais exigente ganha

Duas funções com placas diferentes podem conviver. O compilador escolhe a **mais exigente** que o tipo cumpre:

```cpp escolhe.cpp
#include <concepts>
#include <print>

template <typename T>
concept Movel = requires(T t) { t.mover(); };

template <typename T>
concept Voador = Movel<T> && requires(T t) { t.altura(); };

void descrever(const auto&) { std::println("fica parado"); }
void descrever(const Movel auto&) { std::println("anda"); }
void descrever(const Voador auto&) { std::println("voa"); }

struct Caixa {};
struct Aspirador { void mover() const {} };
struct Drone { void mover() const {} int altura() const { return 3; } };

int main() {
  descrever(Caixa{});
  descrever(Aspirador{});
  descrever(Drone{});
}
```

```bash
g++ -std=c++23 -Wall -Wextra escolhe.cpp -o escolhe && ./escolhe
```

```text saída
fica parado
anda
voa
```

O drone cumpre as três placas. `Voador` foi escrito a partir de `Movel`, então o compilador sabe que é mais específico.

## Prontos que valem conhecer

| Concept | Aceita |
| --- | --- |
| `std::integral`, `std::floating_point` | Inteiros; números com vírgula |
| `std::same_as<T>`, `std::convertible_to<T>` | Exatamente aquele tipo; os que viram ele |
| `std::totally_ordered` | O que tem `<`, `>`, `==` e companhia |
| `std::invocable<Args...>` | O que pode ser chamado com esses argumentos |
| `std::ranges::range` | O que se percorre em um `for` |

> [!nao] O nome SFINAE
>
> Antes do C++20, restringir um template era feito com um truque chamado SFINAE e com `std::enable_if`. Você vai encontrar os dois em bibliotecas antigas. Para código novo, concepts fazem o mesmo com uma linha legível.

> [!atencao] O concept confere a forma, não o sentido
>
> Uma classe cujo `levar_dano` **aumenta** a vida passa na placa. O compilador vê que a função existe; o que ela faz continua por sua conta, e dos seus testes.
