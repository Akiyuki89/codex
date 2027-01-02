> [!definicao]
>
> **Composição** é construir um objeto **com outros objetos dentro**. Em vez de dizer "um drone armado é um drone, que é um inimigo", diz-se "este inimigo **tem** vida, **tem** um jeito de andar e **tem** uma arma".

> [!analogia] Blocos de montar
>
> Um trenzinho esculpido em uma peça única é lindo, até a criança pedir "agora com asas": é preciso **esculpir outro**. Com blocos de montar, as asas encaixam no que já existe. Tirou, virou trem de novo. E o bloco da roda serve no trem, no carro e no avião.

```animacao
blocos-de-montar-cpp
```

## A árvore que não para de crescer

Três jeitos de andar (chão, ar, água) e três armas (nenhuma, laser, gosma). Com herança, cada mistura pede uma classe:

```arvore
Inimigo
├── InimigoTerrestre
│   ├── InimigoTerrestreComLaser
│   └── InimigoTerrestreComGosma
├── InimigoVoador
│   ├── InimigoVoadorComLaser
│   └── InimigoVoadorComGosma
└── InimigoAquatico
    ├── InimigoAquaticoComLaser
    └── InimigoAquaticoComGosma
```

Já são nove tipos de inimigo, e o código do laser foi copiado três vezes. Uma quarta arma traz mais três classes. E o inimigo que **perde** a arma no meio da fase não tem como existir: um objeto não muda de classe.

## Com peças

```cpp pecas.cpp
#include <algorithm>
#include <optional>
#include <print>
#include <string>

class Vida {
public:
  explicit Vida(int v) : atual_(v) {}
  void ferir(int d) { atual_ = std::max(0, atual_ - d); }
  int atual() const { return atual_; }

private:
  int atual_;
};

struct Movimento {
  std::string modo;
  double velocidade;
};

struct Arma {
  std::string nome;
  int dano;
};

struct Inimigo {
  std::string nome;
  Vida vida;
  Movimento movimento;
  std::optional<Arma> arma;
};

void mostrar(const Inimigo& e) {
  std::println("{}: vida {}, {} a {}, arma: {}", e.nome, e.vida.atual(),
               e.movimento.modo, e.movimento.velocidade,
               e.arma ? e.arma->nome : "nenhuma");
}

int main() {
  Arma laser{"laser", 8};

  Inimigo drone{"Drone", Vida(10), {"voa", 4.0}, laser};
  Inimigo aspirador{"Aspirador", Vida(30), {"rola", 1.5}, laser};

  mostrar(drone);
  mostrar(aspirador);

  drone.vida.ferir(6);
  drone.arma.reset();
  drone.movimento = {"rola", 0.5};
  mostrar(drone);
}
```

```bash
g++ -std=c++23 -Wall -Wextra pecas.cpp -o pecas && ./pecas
```

```text saída
Drone: vida 10, voa a 4, arma: laser
Aspirador: vida 30, rola a 1.5, arma: laser
Drone: vida 4, rola a 0.5, arma: nenhuma
```

- `Vida`, `Movimento` e `Arma` são peças pequenas. Cada uma se testa sozinha.
- O laser foi escrito uma vez e está em dois inimigos.
- [std::optional](/conceitos/optional-variant-e-expected-em-cpp) quer dizer "pode ter ou não ter".
- No fim, o drone foi abatido: perdeu a arma e passou a rolar. **No mesmo objeto**, com o jogo rodando.

Um inimigo novo agora é uma linha de dados, que pode até vir de um arquivo.

## Repassar o trabalho

O objeto maior recebe a ordem e entrega para a peça que entende do assunto:

```cpp repasse.cpp
#include <print>

class Motor {
public:
  void acelerar(double f) { giro_ += f; }
  double giro() const { return giro_; }

private:
  double giro_ = 0;
};

class Carrinho {
public:
  void acelerar() { motor_.acelerar(turbo_ ? 20 : 10); }
  void ligar_turbo() { turbo_ = true; }
  double giro() const { return motor_.giro(); }

private:
  Motor motor_;
  bool turbo_ = false;
};

int main() {
  Carrinho c;
  c.acelerar();
  c.ligar_turbo();
  c.acelerar();
  std::println("giro {}", c.giro());
}
```

```bash
g++ -std=c++23 -Wall -Wextra repasse.cpp -o repasse && ./repasse
```

```text saída
giro 30
```

O carrinho não **é** um motor. Ele tem um, e ninguém de fora precisa saber disso. Trocar o motor por outro não mexe em quem dirige.

## Lado a lado

| | Herança | Composição |
| --- | --- | --- |
| A frase | É um | Tem um |
| Combinar três por três | Até nove classes | Cinco peças |
| Trocar durante o jogo | Não dá | Dá |
| Tratar tipos diferentes pela mesma porta | Dá, com `virtual` | Precisa de uma interface na peça |
| Mudar a base quebra | Todas as filhas | Só quem usa aquela peça |

As duas andam juntas. Uma peça pode ser uma [interface](/conceitos/classes-abstratas-e-interfaces-em-cpp): o inimigo **tem** um `Cerebro`, e há o cérebro que patrulha e o que persegue. Esse desenho se chama [Strategy](/conceitos/strategy-e-comportamentos-trocaveis-em-cpp).

> [!nao] O passo seguinte
>
> Engines levam a ideia até o fim: a entidade vira um número, e as peças ficam em listas separadas, uma por assunto. Isso é o [ECS](/conceitos/entity-component-system-ecs), e ele chega no módulo 10.

> [!atencao] Peça que conhece o dono
>
> Se a `Arma` guarda um ponteiro para o `Inimigo` que a carrega, as duas ficam grudadas e a arma não serve em mais ninguém. Prefira entregar à peça só o que ela precisa na hora: a posição e o alvo.
