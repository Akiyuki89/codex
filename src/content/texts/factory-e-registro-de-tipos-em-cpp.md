> [!definicao]
>
> Uma **factory** ("fábrica") é uma função que decide qual objeto criar. Um **registro de tipos** é a fábrica com uma lista que cresce: cada tipo se cadastra com um **nome**, e o jogo pede pelo nome. É o que liga o texto de um arquivo de fase às classes do programa. A família toda está em [Factory Method](/conceitos/factory-method).

> [!analogia] A máquina de massinha
>
> A máquina de massinha é uma só: põe a massa, gira a manivela. O que sai depende do **molde** encaixado. Na parede há um quadro de moldes, cada um com uma etiqueta: estrela, macarrão, dinossauro. Chegou um molde novo? Pendura-se no quadro. A máquina não muda, e quem gira a manivela diz só **o nome**.

```animacao
maquina-de-massinha-cpp
```

## O problema

O arquivo da fase diz `aspirador 3 4`. Em C++, não existe `new "aspirador"`. A primeira solução é uma corrente de perguntas:

```cpp corrente.cpp trecho
if (nome == "aspirador") return std::make_unique<Aspirador>();
else if (nome == "drone") return std::make_unique<Drone>();
else if (nome == "gato") return std::make_unique<Gato>();
```

Com três tipos, está ótimo. Fique nela enquanto couber na tela. Com trinta, ou com mods, é hora do quadro de moldes.

## O quadro

```cpp fabrica.h
#pragma once
#include <functional>
#include <map>
#include <memory>
#include <string>
#include <vector>

struct Inimigo {
  float x = 0, y = 0;
  virtual ~Inimigo() = default;
  virtual std::string fala() const = 0;
};

class Fabrica {
 public:
  using Molde = std::function<std::unique_ptr<Inimigo>()>;

  template <class T>
  void registrar(const std::string& nome) { moldes_[nome] = [] { return std::make_unique<T>(); }; }
  void registrar(const std::string& nome, Molde m) { moldes_[nome] = std::move(m); }

  std::unique_ptr<Inimigo> criar(const std::string& nome) const {
    auto it = moldes_.find(nome);
    return it == moldes_.end() ? nullptr : it->second();
  }

  std::vector<std::string> nomes() const {
    std::vector<std::string> v;
    for (auto& [n, m] : moldes_) v.push_back(n);
    return v;
  }

 private:
  std::map<std::string, Molde> moldes_;
};
```

O valor do mapa é uma **função que cria**. O tipo `T` desaparece ali dentro: o mapa guarda só funções que devolvem `Inimigo`. Quem chama recebe um [`unique_ptr`](/conceitos/unique-ptr-em-cpp) e vira o dono.

## Ler a fase

```cpp fase.cpp
#include <print>
#include <sstream>
#include "fabrica.h"

struct Aspirador : Inimigo { std::string fala() const override { return "vruum"; } };
struct Drone : Inimigo {
  int helices = 4;
  explicit Drone(int h = 4) : helices(h) {}
  std::string fala() const override { return "bzzz com " + std::to_string(helices) + " hélices"; }
};

void registrarTudo(Fabrica& f) {                     // a lista completa, em um lugar só
  f.registrar<Aspirador>("aspirador");
  f.registrar<Drone>("drone");
  f.registrar("drone-pequeno", [] { return std::make_unique<Drone>(2); });
}

int main() {
  Fabrica fabrica;
  registrarTudo(fabrica);

  std::istringstream arquivo("aspirador 3 4\ndrone-pequeno 9 1\nfantasma 0 0\n");
  std::string nome;
  for (float x, y; arquivo >> nome >> x >> y;) {
    auto i = fabrica.criar(nome);
    if (!i) { std::println("não conheço '{}'. Tenho: {}", nome, fabrica.nomes()); continue; }
    i->x = x; i->y = y;
    std::println("{} em ({}, {}): {}", nome, i->x, i->y, i->fala());
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra fase.cpp -o fase && ./fase
```

```text saída
aspirador em (3, 4): vruum
drone-pequeno em (9, 1): bzzz com 2 hélices
não conheço 'fantasma'. Tenho: ["aspirador", "drone", "drone-pequeno"]
```

O nome errado virou uma mensagem que **ajuda**: ela diz o que existe. Quem monta a fase descobre o erro de digitação sozinho.

## O registro automático

Há um truque em que cada `.cpp` se cadastra sozinho, com uma variável global que roda antes do `main`:

```cpp drone.cpp trecho
namespace {
const bool cadastrado = (fabricaGlobal().registrar<Drone>("drone"), true);
}
```

Parece ótimo e esconde três armadilhas:

- **A ordem** em que variáveis globais de arquivos diferentes nascem não é garantida. A fábrica pode não existir ainda.
- Em uma **biblioteca estática**, o linker descarta o `.o` que ninguém menciona, e o tipo some em silêncio.
- Ninguém sabe onde está a lista completa.

Uma função `registrarTudo` com uma linha por tipo é menos engenhosa e nunca falha.

## Registro ou dados?

Muitas vezes, "aspirador azul" e "aspirador vermelho" não merecem duas classes: só mudam a vida e a velocidade.

```ramos
O que muda de um inimigo para outro?
Só números e imagens -> Um tipo só, com dados lidos do arquivo
O comportamento, com código próprio -> Registro de tipos
Um conjunto de comportamentos combinados -> Componentes
```

O primeiro caso é o [Type Object](/conceitos/type-object-tipos-criados-por-dados-em-cpp). O último é a base do [Entity Component System](/conceitos/entity-component-system-ecs).

> [!nao] E a reflexão?
>
> O C++26, com publicação oficial pendente em janeiro de 2027, permite ao programa examinar os próprios tipos durante a compilação. Com ela, a lista de registro poderá ser gerada. Veja [Reflexão](/conceitos/reflexao-em-cpp).

> [!atencao] O nome é um contrato
>
> Depois que uma fase foi salva com "aspirador", renomear para "aspirador-comum" quebra todas as fases antigas. Separe o nome do arquivo do nome da classe, e mantenha um apelido para os antigos.
