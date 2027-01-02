> [!definicao]
>
> Uma **interface fluente** é aquela em que as chamadas se encadeiam e se leem como uma frase: `onda.com(5).aspiradores().aCada(2)`. O **[Builder](/conceitos/builder)** ("construtor", no sentido de montador) usa essa forma para juntar as escolhas aos poucos e, no fim, **conferir** e entregar o objeto pronto.

> [!analogia] O sanduíche no balcão
>
> No balcão, você vai dizendo: pão integral, queijo, **sem** cebola, tomate. A atendente anota e só monta quando você diz "**é isso**". Aí ela confere: "pediu sem pão?". Compare com um formulário de doze quadradinhos sem legenda, em que o sétimo é "picles". Ninguém acerta de primeira.

```animacao
sanduiche-no-balcao-cpp
```

## Os quadradinhos sem legenda

```cpp antes.cpp trecho
criarInimigo(10, 2, 5, true, false, 3, 0);      // o que é o 5?
```

Trocar o 2 pelo 5 compila, e o inimigo sai errado.

## Antes do Builder: campos com nome

O C++20 permite preencher uma struct pelo **nome** dos campos. Com valores padrão, só se escreve o que foge do comum:

```cpp campos.cpp
#include <print>
#include <string>

struct OpcoesDeInimigo {
  std::string nome = "aspirador";
  int vida = 10;
  float velocidade = 2;
  bool voa = false;
  int baterias = 1;
};

void criar(const OpcoesDeInimigo& o) {
  std::println("{}: vida {}, velocidade {}, voa {}, baterias {}", o.nome, o.vida, o.velocidade, o.voa, o.baterias);
}

int main() {
  criar({});
  criar({.nome = "drone", .velocidade = 6, .voa = true});
}
```

```bash
g++ -std=c++23 -Wall -Wextra campos.cpp -o campos && ./campos
```

```text saída
aspirador: vida 10, velocidade 2, voa false, baterias 1
drone: vida 10, velocidade 6, voa true, baterias 1
```

Os nomes precisam vir **na ordem** em que foram declarados, e pular é permitido. Para a grande maioria dos casos, pare aqui. É menos código, e mais claro.

## Quando o Builder compensa

Quando há **regras** entre as opções, ou quando se repete algo várias vezes. Uma onda de inimigos tem grupos, intervalo e um chefe que só pode vir por último:

```cpp onda.h
#pragma once
#include <expected>
#include <string>
#include <vector>

struct Chegada { double segundo; std::string quem; };
using Onda = std::vector<Chegada>;

class MontarOnda {
 public:
  MontarOnda& mandar(int quantos, std::string quem) {
    for (int i = 0; i < quantos; ++i) { chegadas_.push_back({agora_, quem}); agora_ += intervalo_; }
    return *this;                                       // é isto que permite encadear
  }
  MontarOnda& aCada(double segundos) { intervalo_ = segundos; return *this; }
  MontarOnda& esperar(double segundos) { agora_ += segundos; return *this; }
  MontarOnda& chefe(std::string quem) { ++chefes_; mandar(1, std::move(quem)); posChefe_ = chegadas_.size(); return *this; }

  std::expected<Onda, std::string> pronta() const {     // "é isso": confere tudo de uma vez
    if (chegadas_.empty()) return std::unexpected("a onda está vazia");
    if (intervalo_ <= 0) return std::unexpected("o intervalo precisa ser maior que zero");
    if (chefes_ > 1) return std::unexpected("só cabe um chefe por onda");
    if (chefes_ == 1 && posChefe_ != chegadas_.size()) return std::unexpected("o chefe precisa vir por último");
    return chegadas_;
  }

 private:
  Onda chegadas_;
  double agora_ = 0, intervalo_ = 1;
  int chefes_ = 0;
  std::size_t posChefe_ = 0;
};
```

```cpp fase.cpp
#include <print>
#include "onda.h"

void mostrar(const std::expected<Onda, std::string>& o) {
  if (!o) { std::println("não deu: {}", o.error()); return; }
  for (auto& [s, quem] : *o) std::print("{}s {}; ", s, quem);
  std::println("");
}

int main() {
  mostrar(MontarOnda().aCada(0.5).mandar(3, "aspirador").esperar(2).mandar(1, "drone").chefe("turbo").pronta());
  mostrar(MontarOnda().chefe("turbo").mandar(2, "drone").pronta());
  mostrar(MontarOnda().pronta());
}
```

```bash
g++ -std=c++23 -Wall -Wextra fase.cpp -o fase && ./fase
```

```text saída
0s aspirador; 0.5s aspirador; 1s aspirador; 3.5s drone; 4s turbo; 
não deu: o chefe precisa vir por último
não deu: a onda está vazia
```

Quem lê a primeira linha do `main` entende a onda inteira. As regras estão em `pronta()`, e uma onda errada **nunca chega** ao jogo. O retorno é um [`std::expected`](/conceitos/optional-variant-e-expected-em-cpp): a onda ou o motivo.

O encadeamento funciona porque cada método devolve `*this`, assunto de [Métodos encadeados](/conceitos/o-ponteiro-this-e-metodos-encadeados-em-cpp).

## Obrigar a ordem

Dá para fazer o compilador exigir os passos. Cada método devolve um **tipo diferente**, que só oferece o passo seguinte:

```cpp passos.cpp
#include <print>
#include <string>

struct Janela { std::string titulo; int largura, altura; };

struct ComTamanho { Janela j; Janela abrir() const { return j; } };
struct ComTitulo { std::string t; ComTamanho tamanho(int l, int a) const { return {{t, l, a}}; } };
inline ComTitulo janela(std::string titulo) { return {std::move(titulo)}; }

int main() {
  Janela j = janela("Faísca").tamanho(800, 450).abrir();
  std::println("{} {}x{}", j.titulo, j.largura, j.altura);
  // janela("Faísca").abrir();      não compila: falta o tamanho
}
```

```bash
g++ -std=c++23 -Wall -Wextra passos.cpp -o passos && ./passos
```

```text saída
Faísca 800x450
```

Bonito, e caro de manter. Guarde para uma biblioteca usada por muita gente.

## Resumo da escolha

```ramos
Como é a configuração?
Dois ou três valores obrigatórios -> Um construtor comum
Muitas opções independentes -> Struct com inicializadores com nome
Regras entre as opções, ou partes repetidas -> Builder
Vem de um arquivo -> Leia os dados; veja Type Object
```

O último caso está em [Type Object](/conceitos/type-object-tipos-criados-por-dados-em-cpp).

> [!atencao] A referência para quem já morreu
>
> `auto& m = MontarOnda().aCada(1);` guarda uma referência para um objeto temporário, que morre no ponto e vírgula. Encadeie até o `pronta()` na mesma linha, ou dê um nome ao montador antes: `MontarOnda m; m.aCada(1);`.
