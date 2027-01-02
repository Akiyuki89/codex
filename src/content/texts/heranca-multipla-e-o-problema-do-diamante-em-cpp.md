> [!definicao]
>
> **Herança múltipla** é uma classe ter mais de uma base. O **problema do diamante** aparece quando duas dessas bases vêm da **mesma** classe: o objeto acaba com duas cópias dela, e o compilador não sabe de qual você está falando.

> [!analogia] O álbum em dobro
>
> O avô mandou fazer um álbum de família para cada filho. O tio João e a tia Rosa, sem combinar, deram o deles de presente ao mesmo sobrinho. Agora ele tem **dois álbuns iguais**. Quando alguém pede "anote no álbum que o primo nasceu", ele pergunta: em **qual** dos dois?

```animacao
album-em-dobro-cpp
```

## O uso tranquilo

Herdar de várias **interfaces** não traz problema. É assim que um objeto diz "sei fazer isto e aquilo":

```cpp papeis.cpp
#include <print>

struct Desenhavel {
  virtual ~Desenhavel() = default;
  virtual void desenhar() const = 0;
};

struct Atingivel {
  virtual ~Atingivel() = default;
  virtual void atingir(int dano) = 0;
};

class Barril final : public Desenhavel, public Atingivel {
public:
  void desenhar() const override { std::println("barril, vida {}", vida_); }
  void atingir(int dano) override { vida_ -= dano; }

private:
  int vida_ = 20;
};

void explosao(Atingivel& alvo) { alvo.atingir(15); }
void quadro(const Desenhavel& coisa) { coisa.desenhar(); }

int main() {
  Barril b;
  quadro(b);
  explosao(b);
  quadro(b);
}
```

```bash
g++ -std=c++23 -Wall -Wextra papeis.cpp -o papeis && ./papeis
```

```text saída
barril, vida 20
barril, vida 5
```

A explosão só enxerga algo que pode ser atingido. O desenho só enxerga algo que se desenha. Nenhum sabe que é um barril.

## O diamante

Agora com bases que guardam dados. Um robô aquático que anda e nada:

```cpp diamante.cpp
#include <print>

struct Entidade {
  int vida = 100;
};
struct Terrestre : Entidade {};
struct Aquatico : Entidade {};
struct Anfibio : Terrestre, Aquatico {};

int main() {
  Anfibio robo;
  std::println("{}", robo.vida);
}
```

```bash
g++ -std=c++23 diamante.cpp -o diamante
```

```text saída
diamante.cpp:12:27: error: request for member ‘vida’ is ambiguous
```

```arvore
Anfibio
├── Terrestre
│   └── Entidade (vida = 100)
└── Aquatico
    └── Entidade (vida = 100)
```

Desenhada com as duas avós juntas no alto, a figura parece um losango, e daí vem o nome. Dá para provar que há duas vidas dizendo de qual se fala:

```cpp duas.cpp
#include <print>

struct Entidade {
  int vida = 100;
};
struct Terrestre : Entidade {};
struct Aquatico : Entidade {};
struct Anfibio : Terrestre, Aquatico {};

int main() {
  Anfibio robo;
  robo.Terrestre::vida -= 40;
  std::println("na terra {}, na água {}", robo.Terrestre::vida, robo.Aquatico::vida);
}
```

```bash
g++ -std=c++23 -Wall -Wextra duas.cpp -o duas && ./duas
```

```text saída
na terra 60, na água 100
```

O robô se machuca na terra e fica inteiro na água. Compila, roda, e está errado.

## Herança virtual: um álbum para os dois

A palavra `virtual` na herança pede que a avó seja **repartida**:

```cpp repartida.cpp
#include <print>

struct Entidade {
  explicit Entidade(int v) : vida(v) {}
  int vida;
};
struct Terrestre : virtual Entidade { Terrestre() : Entidade(50) {} };
struct Aquatico : virtual Entidade { Aquatico() : Entidade(70) {} };
struct Anfibio : Terrestre, Aquatico { Anfibio() : Entidade(100) {} };

int main() {
  Anfibio robo;
  robo.vida -= 40;
  std::println("vida {}", robo.vida);
  std::println("{} e {} bytes", sizeof(Entidade), sizeof(Anfibio));
}
```

```bash
g++ -std=c++23 -Wall -Wextra repartida.cpp -o repartida && ./repartida
```

```text saída
vida 60
4 e 24 bytes
```

Agora há uma vida só. Mas olhe os custos:

- Quem constrói a avó é a **última da fila**, `Anfibio`. Os valores 50 e 70 foram ignorados sem aviso.
- O objeto ganhou ponteiros escondidos para achar a parte repartida.
- Quem escreveu `Terrestre` precisou adivinhar, anos antes, que um dia haveria um anfíbio.

## Um caminho mais leve

Nadar e andar não precisam ser **tipos** de robô. Podem ser coisas que o robô **tem**:

```cpp partes.cpp
#include <print>

struct Pernas { double passo = 1.5; };
struct Nadadeiras { double impulso = 3.0; };

struct Anfibio {
  int vida = 100;
  Pernas pernas;
  Nadadeiras nadadeiras;
};

int main() {
  Anfibio robo;
  robo.vida -= 40;
  std::println("vida {}, passo {}, impulso {}", robo.vida, robo.pernas.passo, robo.nadadeiras.impulso);
}
```

```bash
g++ -std=c++23 -Wall -Wextra partes.cpp -o partes && ./partes
```

```text saída
vida 60, passo 1.5, impulso 3
```

O losango sumiu. Essa ideia continua em [Composição no lugar da herança](/conceitos/composicao-no-lugar-da-heranca-em-cpp) e, levada até o fim, vira o [sistema de entidades e componentes](/conceitos/entidades-e-componentes-em-jogos) das engines.

```ramos
Preciso de mais de uma base?
Todas são interfaces, sem campos -> Pode herdar das várias
Uma tem dados e as outras são interfaces -> Funciona bem também
Duas têm dados -> Troque por campos dentro da classe
Duas têm dados e a mesma avó -> É o diamante: redesenhe antes de usar herança virtual
```

> [!atencao] virtual com dois sentidos
>
> `virtual void agir()` e `struct A : virtual B` usam a mesma palavra para ideias diferentes. A primeira escolhe a função certa enquanto o programa roda. A segunda reparte uma base entre duas filhas. Uma não substitui a outra.
