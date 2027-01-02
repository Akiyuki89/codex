> [!definicao]
>
> **[State](/conceitos/state)** deixa um objeto mudar de comportamento conforme o **estado** em que está. **[Command](/conceitos/command)** transforma uma ordem, "ande para a direita", em um **valor** que se guarda, repete e desfaz. Em C++ moderno, os dois se escrevem com menos classes do que nos livros.

> [!analogia] O ursinho e os bilhetes
>
> O ursinho de pilha tem **um botão**. Dormindo, apertar o acorda. Acordado, ele canta. Cantando, ele se cala. O botão é o mesmo; quem decide é o **estado** do urso. Na parede da oficina há **bilhetes de pedido**: "pinte de azul", "ponha rodas". Como estão em papel, dá para deixar para amanhã, refazer um, ou olhar o último e **desmanchar**.

```animacao
ursinho-e-bilhetes-cpp
```

## State com variant

Nos livros, cada estado é uma classe com métodos virtuais. Com [`std::variant`](/conceitos/optional-variant-e-expected-em-cpp), cada estado é uma struct com **os seus dados**:

```cpp estado.cpp
#include <array>
#include <print>
#include <string>
#include <variant>

struct NoChao {};
struct Pulando { float subindo; };
struct Atordoado { int quadros; };
using Estado = std::variant<NoChao, Pulando, Atordoado>;

template <class... F> struct Casos : F... { using F::operator()...; };

Estado apertouPulo(const Estado& e) {
  return std::visit(Casos{
      [](const NoChao&) -> Estado { return Pulando{12}; },
      [](const Pulando& p) -> Estado { return p; },              // sem pulo duplo
      [](const Atordoado& a) -> Estado { return a; }}, e);       // nem ouve
}

Estado quadro(const Estado& e) {
  return std::visit(Casos{
      [](const NoChao& n) -> Estado { return n; },
      [](const Pulando& p) -> Estado { if (p.subindo <= -12) return NoChao{}; return Pulando{p.subindo - 8}; },
      [](const Atordoado& a) -> Estado { if (a.quadros <= 1) return NoChao{}; return Atordoado{a.quadros - 1}; }}, e);
}

std::string nome(const Estado& e) { return std::array{"no chão", "pulando", "atordoado"}[e.index()]; }

int main() {
  Estado faisca = NoChao{};
  faisca = apertouPulo(faisca);
  std::println("apertou: {}", nome(faisca));
  for (int i = 0; i < 4; ++i) faisca = quadro(faisca);
  std::println("quatro quadros depois: {}", nome(faisca));
  faisca = Atordoado{2};
  faisca = apertouPulo(faisca);
  std::println("apertou atordoado: {}", nome(faisca));
}
```

```bash
g++ -std=c++23 -Wall -Wextra estado.cpp -o estado && ./estado
```

```text saída
apertou: pulando
quatro quadros depois: no chão
apertou atordoado: atordoado
```

Os ganhos sobre um punhado de `bool pulando, atordoado, nadando`:

- É **impossível** estar pulando e atordoado ao mesmo tempo.
- `quadros` de atordoamento só existe enquanto ele está atordoado.
- Ao criar um estado novo, o compilador aponta **todos** os lugares que ainda não o tratam.

O `Casos` é uma receita pronta, explicada em [std::visit](/conceitos/visit-e-o-lugar-do-polimorfismo-em-cpp). A máquina completa do herói está em [Máquina de estados do personagem](/conceitos/maquina-de-estados-do-personagem).

## Command: a ordem no papel

Um jogo de empurrar caixas precisa de "desfazer". Cada jogada vira um valor:

```cpp comando.cpp
#include <print>
#include <vector>

struct Mundo { int x = 0, y = 0; };
struct Andar { int dx, dy; };                       // o bilhete

void fazer(Mundo& m, Andar a) { m.x += a.dx; m.y += a.dy; }
void desmanchar(Mundo& m, Andar a) { m.x -= a.dx; m.y -= a.dy; }

class Historia {
 public:
  void executar(Mundo& m, Andar a) {
    fazer(m, a);
    feitos_.resize(ate_);                            // quem desfez e andou de novo perde o "refazer"
    feitos_.push_back(a);
    ++ate_;
  }
  bool desfazer(Mundo& m) { if (ate_ == 0) return false; desmanchar(m, feitos_[--ate_]); return true; }
  bool refazer(Mundo& m) { if (ate_ == feitos_.size()) return false; fazer(m, feitos_[ate_++]); return true; }
  const std::vector<Andar>& feitos() const { return feitos_; }

 private:
  std::vector<Andar> feitos_;
  std::size_t ate_ = 0;
};

int main() {
  Mundo m;
  Historia h;
  auto onde = [&](const char* que) { std::println("{:<10} ({}, {})", que, m.x, m.y); };
  h.executar(m, {1, 0}); h.executar(m, {1, 0}); h.executar(m, {0, 1});
  onde("andou 3");
  h.desfazer(m); h.desfazer(m);
  onde("desfez 2");
  h.refazer(m);
  onde("refez 1");

  Mundo outro;                                        // replay: a mesma história em um mundo novo
  for (auto a : h.feitos()) fazer(outro, a);
  std::println("replay termina em ({}, {})", outro.x, outro.y);
}
```

```bash
g++ -std=c++23 -Wall -Wextra comando.cpp -o comando && ./comando
```

```text saída
andou 3    (2, 1)
desfez 2   (1, 0)
refez 1    (2, 0)
replay termina em (2, 1)
```

O replay refez as três jogadas, inclusive a última, que estava desfeita. Com a história em mãos, ganha-se também:

| Com a lista de comandos dá para | Como |
| --- | --- |
| [Gravar e repetir uma partida](/conceitos/gravar-e-repetir-uma-partida) | Salvar a lista |
| Jogar em rede | Mandar os comandos, e não o mundo |
| Trocar as teclas | A tecla escolhe o comando |
| Controlar inimigos | A inteligência produz os mesmos comandos que o jogador |

## Quando desmanchar é difícil

`Andar` tem volta. "Explodir a parede" não: é preciso lembrar quais blocos havia. Duas saídas: o comando **guarda o que destruiu**, ou a história guarda uma **foto** do mundo antes de cada jogada. Em mundos pequenos, a foto dá menos chance de erro.

Se os comandos forem muito diferentes entre si, use um `std::variant<Andar, Empurrar, Abrir>`. Classe base com `executar()` virtual também serve, e é comum em [editores](/conceitos/desfazer-e-refazer-em-jogos).

> [!atencao] Comando que depende da sorte
>
> Um replay só repete a partida se tudo for igual: a mesma semente de sorteio e o mesmo passo de tempo. Um comando "ataque" que sorteia o dano ao ser repetido conta outra história. Guarde a semente junto.
