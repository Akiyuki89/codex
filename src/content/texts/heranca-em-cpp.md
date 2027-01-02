> [!definicao]
>
> **Herança** é criar uma classe a partir de outra. A primeira se chama **base** e a nova, **derivada**. A derivada já nasce com os dados e métodos da base e acrescenta os seus. A relação se lê como "**é um**": um aspirador *é um* inimigo.

> [!analogia] O chassi comum
>
> Caminhão, ambulância e guincho saem da mesma bancada com o mesmo **chassi**: eixo, quatro rodas e para-choque. Depois cada um ganha a sua parte: caçamba, maca ou gancho. Quando seu Tião melhora o chassi, os três melhoram juntos.

```animacao
chassi-comum-cpp
```

## Um chassi, dois brinquedos

```cpp inimigos.cpp
#include <print>
#include <string>

class Inimigo {
public:
  Inimigo(std::string nome, int vida) : nome_(nome), vida_(vida) {}

  void levar_dano(int d) { vida_ -= d; }
  void mostrar() const { std::println("{}: vida {}", nome_, vida_); }

private:
  std::string nome_;
  int vida_;
};

class Aspirador : public Inimigo {
public:
  Aspirador() : Inimigo("Aspirador", 30) {}
  void sugar() { ++sujeira_; std::println("sugou, sujeira {}", sujeira_); }

private:
  int sujeira_ = 0;
};

class Drone : public Inimigo {
public:
  explicit Drone(double altura) : Inimigo("Drone", 10), altura_(altura) {}
  void subir() { altura_ += 1; std::println("altura {}", altura_); }

private:
  double altura_;
};

int main() {
  Aspirador a;
  Drone d(2.5);

  a.levar_dano(5);
  a.mostrar();
  a.sugar();

  d.mostrar();
  d.subir();
}
```

```bash
g++ -std=c++23 -Wall -Wextra inimigos.cpp -o inimigos && ./inimigos
```

```text saída
Aspirador: vida 25
sugou, sujeira 1
Drone: vida 10
altura 3.5
```

- `class Aspirador : public Inimigo` se lê "Aspirador é um Inimigo".
- `levar_dano` e `mostrar` foram escritos uma vez e servem aos dois.
- `: Inimigo("Aspirador", 30)` chama o **construtor da base**. Ela precisa nascer primeiro.
- `sugar` só existe no aspirador, e `subir`, só no drone.

Não esqueça do `public` depois dos dois-pontos. Sem ele, em uma `class`, a herança é privada: o aspirador recebe as peças, mas ninguém de fora consegue usá-las.

## Quem nasce primeiro

```cpp ordem.cpp
#include <print>

struct Base {
  Base() { std::println("base pronta"); }
  ~Base() { std::println("base desfeita"); }
};

struct Filha : Base {
  Filha() { std::println("filha pronta"); }
  ~Filha() { std::println("filha desfeita"); }
};

int main() { Filha f; }
```

```bash
g++ -std=c++23 -Wall -Wextra ordem.cpp -o ordem && ./ordem
```

```text saída
base pronta
filha pronta
filha desfeita
base desfeita
```

Chassi primeiro, caçamba depois. Para desmontar, o contrário.

## Três portas

| Palavra | A própria classe | As derivadas | O resto do programa |
| --- | --- | --- | --- |
| `public` | Entra | Entra | Entra |
| `protected` | Entra | Entra | Não |
| `private` | Entra | Não | Não |

O aspirador **tem** uma `vida_`, mas não enxerga o campo: ele é `private` da base, e a única forma de mexer é `levar_dano`. Isso é bom. Use `protected` para **métodos** que só interessam às filhas. Campo `protected` deixa qualquer neta quebrar a regra da avó.

## O corte

Este programa compila sem nenhum aviso:

```cpp corte.cpp
#include <print>
#include <string>

struct Inimigo {
  std::string nome = "inimigo";
};

struct Chefe : Inimigo {
  Chefe() { nome = "chefe"; }
  int escudo = 500;
};

int main() {
  Chefe chefe;
  Inimigo copia = chefe;
  std::println("{}: {} bytes", chefe.nome, sizeof(chefe));
  std::println("{}: {} bytes", copia.nome, sizeof(copia));
}
```

```bash
g++ -std=c++23 -Wall -Wextra corte.cpp -o corte && ./corte
```

```text saída
chefe: 40 bytes
chefe: 32 bytes
```

A variável `copia` é uma vaga do tamanho de um `Inimigo`. O chefe não cabe inteiro, então só entra a parte da base. O escudo ficou de fora. Esse corte se chama *object slicing* ("fatiar o objeto").

Para tratar um chefe como inimigo **sem cortar**, use referência ou ponteiro: `Inimigo& alvo = chefe;`. E uma lista que mistura tipos guarda ponteiros, `std::vector<std::unique_ptr<Inimigo>>`, assunto de [Funções virtuais](/conceitos/funcoes-virtuais-e-polimorfismo-em-cpp).

## Quando herdar

Troque a frase "é um" na sua cabeça e veja se ela fica de pé:

| Frase | Faz sentido? | O que usar |
| --- | --- | --- |
| Um drone é um inimigo | Sim | Herança |
| Um robô é uma bateria | Não: ele **tem** uma | Um campo `Bateria` |
| Uma fase é uma lista de inimigos | Não: ela **tem** uma | Um campo `std::vector` |

Herdar só para reaproveitar código costuma dar arrependimento. O outro caminho está em [Composição no lugar da herança](/conceitos/composicao-no-lugar-da-heranca-em-cpp).

> [!nao] Duas palavras para a mesma coisa
>
> Livros dizem base e derivada, mãe e filha, superclasse e subclasse. Os três pares são a mesma ideia.

> [!atencao] Andares demais
>
> Entidade, entidade viva, criatura, inimigo, inimigo voador, drone. Com seis andares, ninguém sabe mais onde um comportamento está escrito. Dois andares resolvem quase tudo.
