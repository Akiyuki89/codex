> [!definicao]
>
> **Pimpl** vem de *pointer to implementation*, "ponteiro para a implementação". A classe pública guarda apenas um ponteiro; os membros de verdade ficam em uma struct definida **dentro do `.cpp`**. Quem inclui o `.h` não vê, não compila e não depende do que há lá dentro.

> [!analogia] O relógio de parede
>
> Quem olha o relógio vê dois ponteiros e o mostrador. Atrás da tampa estão as engrenagens. O relojoeiro pode trocar tudo por um **motor a pilha**, e o dono da casa nem percebe: o mostrador é o mesmo. Se as engrenagens ficassem à vista, encaixadas **na parede**, trocar uma delas exigiria reformar a sala.

```animacao
relogio-de-parede-cpp
```

## O que o .h arrasta

O C++ precisa saber o tamanho de um objeto para criá-lo, e por isso os membros privados têm de estar no `.h`. Com eles vêm os includes:

```cpp antes.h
#pragma once
#include <filesystem>
#include <map>
#include <regex>
#include <string>

class Dialogos {
 public:
  void carregar(const std::string& texto);
  std::string fala(const std::string& quem) const;

 private:
  std::map<std::string, std::string> falas_;
  std::regex formato_;
  std::filesystem::path origem_;
};
```

Todo arquivo que usa `Dialogos` passa a ler `<regex>` e `<filesystem>`, mesmo sem saber que existem. E trocar `std::map` por `std::unordered_map` recompila todos eles.

## Com a tampa

```cpp dialogos.h
#pragma once
#include <memory>
#include <string>

class Dialogos {
 public:
  Dialogos();
  ~Dialogos();                                         // declarado aqui, escrito no .cpp
  Dialogos(Dialogos&&) noexcept;
  Dialogos& operator=(Dialogos&&) noexcept;

  void carregar(const std::string& texto);
  std::string fala(const std::string& quem) const;

 private:
  struct Dentro;                                       // um nome, e mais nada
  std::unique_ptr<Dentro> d_;
};
```

```cpp dialogos.cpp
#include "dialogos.h"
#include <map>
#include <regex>

struct Dialogos::Dentro {                              // as engrenagens
  std::map<std::string, std::string> falas;
  std::regex formato{R"((\w+): (.+))"};
};

Dialogos::Dialogos() : d_(std::make_unique<Dentro>()) {}
Dialogos::~Dialogos() = default;
Dialogos::Dialogos(Dialogos&&) noexcept = default;
Dialogos& Dialogos::operator=(Dialogos&&) noexcept = default;

void Dialogos::carregar(const std::string& texto) {
  for (std::sregex_iterator i(texto.begin(), texto.end(), d_->formato), fim; i != fim; ++i)
    d_->falas[(*i)[1]] = (*i)[2];
}

std::string Dialogos::fala(const std::string& quem) const {
  auto it = d_->falas.find(quem);
  return it == d_->falas.end() ? "..." : it->second;
}
```

```cpp main.cpp
#include <print>
#include "dialogos.h"

int main() {
  Dialogos d;
  d.carregar("faisca: cadê minha bateria?\ngato: miau\n");
  std::println("{} / {} / {}", d.fala("faisca"), d.fala("gato"), d.fala("drone"));
}
```

```bash
g++ -std=c++23 -Wall -Wextra main.cpp dialogos.cpp -o main && ./main
```

```text saída
cadê minha bateria? / miau / ...
```

## Contar o peso

O compilador junta todos os includes em um texto só antes de trabalhar. Dá para contar as linhas desse texto em um arquivo que só usa a classe:

```bash
echo '#include "antes.h"'    | g++ -std=c++23 -E -P -x c++ -I. - | wc -l
echo '#include "dialogos.h"' | g++ -std=c++23 -E -P -x c++ -I. - | wc -l
```

```text saída
83228
38300
```

A segunda conta é menos da metade da primeira, e o que sobra vem de `<string>` e `<memory>`. São as linhas que **cada** arquivo usuário compila. Multiplique por duzentos arquivos e pelo número de vezes que você aperta "compilar" em um dia.

E quem é refeito ao mexer nas engrenagens? O `make` e o [Ninja](/conceitos/ninja-e-make-em-cpp) decidem pelos includes:

```bash
g++ -std=c++23 -MM main.cpp dialogos.cpp
```

```text saída
main.o: main.cpp dialogos.h
dialogos.o: dialogos.cpp dialogos.h
```

Mudar a `struct Dentro` mexe só no `dialogos.cpp`. O `main.o` não é refeito.

## Por que o destrutor vai para o .cpp

Um [`std::unique_ptr`](/conceitos/unique-ptr-em-cpp) precisa conhecer o objeto inteiro na hora de destruí-lo. Se o destrutor fosse gerado sozinho, no `.h`, a struct ainda seria um nome vazio. O compilador reclama com `invalid application of 'sizeof' to incomplete type`. Escrevendo `= default` no `.cpp`, depois da struct, tudo está à vista.

## Vale para quem?

```ramos
Que classe é?
Poucas no jogo, com includes pesados: som, rede, diálogos -> Pimpl
Faz parte de uma biblioteca entregue pronta -> Pimpl, também pela ABI
Há outra implementação para trocar -> Uma interface
Pequena e aos milhares: vetor, partícula -> Nunca. Cada uma pediria memória à parte
```

Cada chamada passa pelo ponteiro, e cada objeto mora em dois lugares. Para um sistema de diálogos, não se nota.

## Outros ganhos de tempo

Antes do Pimpl, tente o mais barato: [declarações antecipadas](/conceitos/interfaces-e-dependencias-em-cpp), tirar includes que sobraram, [cabeçalhos pré-compilados](/conceitos/cabecalhos-pre-compilados-em-cpp) e [ccache](/conceitos/ccache-e-builds-rapidas). Com [módulos](/conceitos/modulos-do-cpp-20), parte desse problema desaparece.

> [!atencao] const não atravessa o ponteiro
>
> Em um método `const`, `d_` não pode apontar para outro lugar, mas o conteúdo **pode** ser mudado, e o compilador não avisa. Tome esse cuidado nos métodos que prometem só ler.
