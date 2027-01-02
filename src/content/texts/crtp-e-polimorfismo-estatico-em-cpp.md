> [!definicao]
>
> **Polimorfismo estático** é escolher qual função chamar **durante a compilação**, sem a tabela de funções virtuais. **CRTP** é a receita clássica para isso: a classe herda de um template e passa **a si mesma** como parâmetro, `struct Robo : Base<Robo>`. Assim, a base sabe quem é a filha.

> [!analogia] A camiseta da turma
>
> A malharia tem um modelo: "**Turma do 5º B, aluno: ______**". Cada pessoa manda o **próprio nome**, e a camiseta sai com ele estampado. Depois de pronta, ninguém precisa olhar uma lista para saber de quem é. Com o crachá de papel, o porteiro lê o número e **procura na lista** toda vez: é a chamada virtual.

```animacao
camiseta-da-turma-cpp
```

## A receita

A base oferece `apanhar`, igual para todos, e pede à filha o que é diferente:

```cpp crtp.cpp
#include <print>

template <class Filha>
class ComVida {
 public:
  void apanhar(int dano) {
    Filha& eu = static_cast<Filha&>(*this);     // a base sabe que é esta filha
    vida_ -= dano - eu.armadura();
    if (vida_ <= 0) eu.morrer();
  }
  int vida() const { return vida_; }

 private:
  int vida_ = 10;
};

struct Aspirador : ComVida<Aspirador> {         // passa o próprio nome
  int armadura() const { return 2; }
  void morrer() { std::println("aspirador: pffff"); }
};

struct Gato : ComVida<Gato> {
  int armadura() const { return 0; }
  void morrer() { std::println("gato: vai embora ofendido"); }
};

int main() {
  Aspirador a;
  Gato g;
  a.apanhar(6); g.apanhar(6);
  std::println("aspirador {}, gato {}", a.vida(), g.vida());
  a.apanhar(8); g.apanhar(8);
  std::println("bytes por objeto: {}", sizeof(Gato));
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra crtp.cpp -o crtp && ./crtp
```

```text saída
aspirador 6, gato 4
aspirador: pffff
gato: vai embora ofendido
bytes por objeto: 4
```

Quatro bytes por objeto, a vida e mais nada. Com funções virtuais, cada um levaria também um [ponteiro de 8 bytes](/conceitos/a-vtable-como-a-chamada-virtual-acontece-em-cpp) para a tabela. E, como o compilador sabe qual `armadura()` chamar, pode [embuti-la](/conceitos/inlining-e-otimizacoes-do-compilador-em-cpp).

O nome vem de *curiously recurring template pattern*, o "padrão de template curiosamente recorrente": a classe aparece dentro da própria definição.

## No C++23, sem a parte curiosa

O C++23 permite escrever o `this` como um parâmetro comum, e o tipo dele é **deduzido** de quem chamou. A base deixa de ser um template:

```cpp novo.cpp
#include <print>

class ComVida {
 public:
  void apanhar(this auto& eu, int dano) {       // eu é Aspirador& ou Gato&
    eu.vida -= dano - eu.armadura();
    if (eu.vida <= 0) eu.morrer();
  }
  int vida = 10;
};

struct Aspirador : ComVida {
  int armadura() const { return 2; }
  void morrer() { std::println("aspirador: pffff"); }
};

int main() {
  Aspirador a;
  a.apanhar(6);
  a.apanhar(8);
  std::println("vida {}", a.vida);
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra novo.cpp -o novo && ./novo
```

```text saída
aspirador: pffff
vida 0
```

Sem `static_cast`, sem repetir o nome. Em código novo, prefira este. O CRTP continua em muitas bibliotecas, e vale saber lê-lo.

## Para que serve em jogos

| Uso | O que a base oferece |
| --- | --- |
| Dar funções prontas a muitos tipos (*mixin*) | Contar quantos existem, registrar no log, comparar |
| Matemática | `Vetor2`, `Vetor3` e `Vetor4` dividem `tamanho()` e `normalizar()` |
| Componentes com um número por tipo | Cada `Componente<T>` ganha um `id` próprio |

Um exemplo do primeiro. Cada classe tem o **próprio** contador, porque `Contado<Bala>` e `Contado<Gato>` são classes diferentes:

```cpp contar.cpp
#include <print>

template <class T>
struct Contado {
  static inline int vivos = 0;
  Contado() { ++vivos; }
  Contado(const Contado&) { ++vivos; }
  ~Contado() { --vivos; }
};

struct Bala : Contado<Bala> {};
struct Gato : Contado<Gato> {};

int main() {
  Bala a, b;
  { Gato g; std::println("balas {}, gatos {}", Bala::vivos, Gato::vivos); }
  std::println("balas {}, gatos {}", Bala::vivos, Gato::vivos);
}
```

```bash
g++ -std=c++23 -Wall -Wextra contar.cpp -o contar && ./contar
```

```text saída
balas 2, gatos 1
balas 2, gatos 0
```

Aqui o CRTP ainda ganha do `this` explícito, porque o dado `static` precisa ser separado por tipo.

## Estático ou dinâmico?

```ramos
Quando se sabe o tipo?
Ao escrever o código -> Template, CRTP ou this explícito
Só com o jogo rodando, e os tipos são conhecidos -> variant com visit
Só com o jogo rodando, e podem surgir outros -> Funções virtuais
```

Com CRTP, `Aspirador` e `Gato` **não têm** uma base em comum. Um `std::vector` com os dois não existe. Se você precisa da lista misturada, use [funções virtuais](/conceitos/funcoes-virtuais-e-polimorfismo-em-cpp), [`std::variant`](/conceitos/visit-e-o-lugar-do-polimorfismo-em-cpp) ou uma lista por tipo.

## Exigir o que falta

Se a filha esquece `armadura()`, o erro aparece dentro da base, em uma mensagem longa. Um [concept](/conceitos/concepts-em-cpp) conferido depois da classe dá uma mensagem curta:

```cpp exigir.cpp trecho
template <class T>
concept Alvo = requires(T t) { { t.armadura() } -> std::convertible_to<int>; t.morrer(); };
static_assert(Alvo<Aspirador>);
```

> [!atencao] O nome trocado
>
> `struct Gato : ComVida<Aspirador>` compila, e o `static_cast` transforma um gato em aspirador na marra: [comportamento indefinido](/conceitos/comportamento-indefinido-o-que-e-e-por-que-evitar-em-cpp). Acontece ao copiar e colar. A proteção é deixar o construtor da base `private` e declarar `friend Filha;`: só a filha certa consegue nascer.
