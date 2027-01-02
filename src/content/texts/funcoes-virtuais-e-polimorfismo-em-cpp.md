> [!definicao]
>
> **Polimorfismo** ("muitas formas") é dar **a mesma ordem** a objetos de tipos diferentes, e cada um cumprir à sua maneira. Em C++ isso se pede com a palavra **`virtual`** no método da classe base.

> [!analogia] O maestro
>
> O maestro levanta a mão e faz um gesto só: **toquem**. O violino passa o arco, o tambor bate, a flauta sopra. O maestro não precisa saber como se toca cada um. Se amanhã entrar um triângulo na orquestra, o gesto continua o mesmo.

```animacao
maestro-e-instrumentos-cpp
```

## Sem virtual, o maestro erra

Uma variável do tipo base pode apontar para uma filha. Veja quem responde:

```cpp surdo.cpp
#include <print>

struct Inimigo {
  void agir() const { std::println("fica parado"); }
};

struct Aspirador : Inimigo {
  void agir() const { std::println("suga o chão"); }
};

int main() {
  Aspirador a;
  const Inimigo& quem = a;
  a.agir();
  quem.agir();
}
```

```bash
g++ -std=c++23 -Wall -Wextra surdo.cpp -o surdo && ./surdo
```

```text saída
suga o chão
fica parado
```

É o mesmo objeto nas duas linhas. Na segunda, o compilador só olhou o **tipo da variável**, `Inimigo`, e decidiu ali mesmo.

## Com virtual, o objeto responde

```cpp orquestra.cpp
#include <memory>
#include <print>
#include <vector>

class Inimigo {
public:
  virtual ~Inimigo() = default;
  virtual void agir() { std::println("fica parado"); }
};

class Aspirador : public Inimigo {
public:
  void agir() override { std::println("suga o chão"); }
};

class Drone : public Inimigo {
public:
  void agir() override { std::println("voa em círculos, altura {}", ++altura_); }

private:
  int altura_ = 2;
};

class Caixa : public Inimigo {};

int main() {
  std::vector<std::unique_ptr<Inimigo>> fase;
  fase.push_back(std::make_unique<Aspirador>());
  fase.push_back(std::make_unique<Drone>());
  fase.push_back(std::make_unique<Caixa>());

  for (int quadro = 1; quadro <= 2; ++quadro) {
    std::println("quadro {}", quadro);
    for (auto& inimigo : fase) inimigo->agir();
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra orquestra.cpp -o orquestra && ./orquestra
```

```text saída
quadro 1
suga o chão
voa em círculos, altura 3
fica parado
quadro 2
suga o chão
voa em círculos, altura 4
fica parado
```

Leia o laço de dentro com calma. Ele tem **uma linha** e não pergunta o tipo de ninguém. O aspirador, o drone e a caixa fazem cada um a sua parte.

- `virtual` na base diz: "esta ordem pode ser cumprida de outro jeito pelas filhas".
- `override` na filha diz: "este é o meu jeito". Ele faz o compilador conferir o nome e os parâmetros.
- `Caixa` não disse nada e ficou com o comportamento da base.
- `virtual ~Inimigo() = default;` garante que o objeto certo seja desmontado. O motivo está em [override, final e destrutor virtual](/conceitos/override-final-e-destrutor-virtual-em-cpp).

## Por que unique_ptr na lista

Os três tipos têm tamanhos diferentes, e uma lista precisa de vagas iguais. Com `std::vector<Inimigo>`, cada filha seria [cortada](/conceitos/heranca-em-cpp) ao entrar e todas ficariam paradas. A lista guarda então **endereços**, que têm todos o mesmo tamanho, e o [unique_ptr](/conceitos/unique-ptr-em-cpp) cuida de apagar os objetos no fim.

## Aproveitar o da base

A filha pode fazer o trabalho da mãe e acrescentar o seu:

```cpp soma.cpp
#include <print>

struct Inimigo {
  virtual ~Inimigo() = default;
  virtual void morrer() { std::println("some da tela"); }
};

struct Chefe : Inimigo {
  void morrer() override {
    std::println("solta uma chave");
    Inimigo::morrer();
  }
};

int main() {
  Chefe c;
  Inimigo& alvo = c;
  alvo.morrer();
}
```

```bash
g++ -std=c++23 -Wall -Wextra soma.cpp -o soma && ./soma
```

```text saída
solta uma chave
some da tela
```

`Inimigo::morrer()`, com o nome da classe na frente, chama a versão da base de propósito.

## Dentro do construtor não funciona

Enquanto a base está sendo construída, a filha **ainda não existe**. Uma função virtual chamada ali usa a versão da base:

```cpp cedo.cpp
#include <print>

struct Inimigo {
  Inimigo() { apresentar(); }
  virtual ~Inimigo() = default;
  virtual void apresentar() { std::println("sou um inimigo qualquer"); }
};

struct Chefe : Inimigo {
  void apresentar() override { std::println("SOU O CHEFE"); }
};

int main() { Chefe c; }
```

```bash
g++ -std=c++23 -Wall -Wextra cedo.cpp -o cedo && ./cedo
```

```text saída
sou um inimigo qualquer
```

Se a apresentação depende da filha, chame-a depois que o objeto estiver pronto.

> [!nao] Quanto custa
>
> Uma chamada virtual faz dois saltos na memória em vez de um. Para cinquenta inimigos, não se percebe. Para cem mil partículas por quadro, existem jeitos melhores, como [separar por tipo](/conceitos/data-oriented-design-em-cpp). A mecânica por dentro está em [A vtable](/conceitos/a-vtable-como-a-chamada-virtual-acontece-em-cpp).

> [!atencao] O if que pergunta o tipo
>
> Se o laço virar "se for aspirador faça isto, se for drone faça aquilo", o polimorfismo foi embora. Cada inimigo novo obriga a caçar todos os `if` do programa. Ponha o comportamento dentro da classe.
