> [!definicao]
>
> Nesta prática você junta [herança](/conceitos/heranca-em-cpp), [funções virtuais](/conceitos/funcoes-virtuais-e-polimorfismo-em-cpp) e [posse](/conceitos/quem-e-o-dono-posse-e-emprestimo-em-cpp) em um programa com três arquivos. Faísca fica parado em um corredor e três tipos de aspirador vêm até ele, cada um do seu jeito.

> [!analogia] O elenco da peça
>
> No teatro da escola, todo ator recebe o mesmo aviso: "**sua vez**". A bruxa voa, o lobo sopra, a árvore fica parada. O diretor não entra no palco para dizer a cada um como andar. Quando uma atriz nova chega, ela recebe uma roupa, um papel, e entra na fila. As falas dos outros não mudam.

```animacao
elenco-dos-aspiradores-cpp
```

## O que vamos montar

```arvore
corredor/
├── inimigo.h # a base e as três filhas, só as declarações
├── inimigo.cpp # como cada uma age
└── main.cpp # a fase e o laço do jogo
```

O corredor tem uma dimensão: a posição é um número. Faísca está no zero. Quem chegar a zero dá uma trombada e sai da fase.

| Inimigo | Jeito de agir |
| --- | --- |
| Comum | Anda um passo por turno |
| Turbo | Anda três, mas descansa um turno sim, outro não |
| Medroso | Anda dois; se Faísca estiver com muita vida, recua um |

## O cabeçalho

```cpp inimigo.h
#pragma once
#include <string>

struct Mundo {
  int vida_do_faisca = 10;
  int turno = 0;
};

class Inimigo {
public:
  Inimigo(std::string nome, int posicao, int dano);
  virtual ~Inimigo() = default;

  void atualizar(Mundo& mundo);
  bool saiu() const { return saiu_; }
  int posicao() const { return posicao_; }
  const std::string& nome() const { return nome_; }

private:
  virtual int passos(const Mundo& mundo) = 0;

  std::string nome_;
  int posicao_;
  int dano_;
  bool saiu_ = false;
};

class Comum final : public Inimigo {
public:
  explicit Comum(int posicao) : Inimigo("comum", posicao, 1) {}

private:
  int passos(const Mundo&) override { return 1; }
};

class Turbo final : public Inimigo {
public:
  explicit Turbo(int posicao) : Inimigo("turbo", posicao, 3) {}

private:
  int passos(const Mundo& mundo) override;
};

class Medroso final : public Inimigo {
public:
  explicit Medroso(int posicao) : Inimigo("medroso", posicao, 2) {}

private:
  int passos(const Mundo& mundo) override;
};
```

- A base é **abstrata**: `passos` termina com `= 0`. Não existe "inimigo genérico" andando por aí.
- `passos` é privada. Só a base chama. As filhas respondem a uma pergunta pequena, e a regra da trombada mora em um lugar só.
- O `Mundo` entra como parâmetro. O inimigo sabe o que precisa, e um teste pode inventar um mundo qualquer.

## Como cada um age

```cpp inimigo.cpp
#include "inimigo.h"

#include <algorithm>
#include <utility>

Inimigo::Inimigo(std::string nome, int posicao, int dano)
    : nome_(std::move(nome)), posicao_(posicao), dano_(dano) {}

void Inimigo::atualizar(Mundo& mundo) {
  posicao_ = std::max(0, posicao_ - passos(mundo));
  if (posicao_ == 0) {
    mundo.vida_do_faisca -= dano_;
    saiu_ = true;
  }
}

int Turbo::passos(const Mundo& mundo) {
  return mundo.turno % 2 == 1 ? 3 : 0;
}

int Medroso::passos(const Mundo& mundo) {
  return mundo.vida_do_faisca > 8 ? -1 : 2;
}
```

Passos negativos afastam. Foi só por isso que a conta `posicao_ - passos` serviu também para o recuo.

## A fase

```cpp main.cpp
#include <memory>
#include <print>
#include <vector>

#include "inimigo.h"

int main() {
  Mundo mundo;
  std::vector<std::unique_ptr<Inimigo>> fase;
  fase.push_back(std::make_unique<Comum>(4));
  fase.push_back(std::make_unique<Turbo>(6));
  fase.push_back(std::make_unique<Medroso>(5));

  while (!fase.empty() && mundo.turno < 20) {
    ++mundo.turno;
    for (auto& inimigo : fase) inimigo->atualizar(mundo);

    std::print("turno {}: vida {} |", mundo.turno, mundo.vida_do_faisca);
    for (const auto& inimigo : fase) {
      if (inimigo->saiu()) std::print(" {} bateu!", inimigo->nome());
      else std::print(" {} em {}", inimigo->nome(), inimigo->posicao());
    }
    std::println("");

    std::erase_if(fase, [](const auto& inimigo) { return inimigo->saiu(); });
  }
  std::println("fim com vida {}", mundo.vida_do_faisca);
}
```

```bash
g++ -std=c++23 -Wall -Wextra main.cpp inimigo.cpp -o corredor && ./corredor
```

```text saída
turno 1: vida 10 | comum em 3 turbo em 3 medroso em 6
turno 2: vida 10 | comum em 2 turbo em 3 medroso em 7
turno 3: vida 7 | comum em 1 turbo bateu! medroso em 5
turno 4: vida 6 | comum bateu! medroso em 3
turno 5: vida 6 | medroso em 1
turno 6: vida 4 | medroso bateu!
fim com vida 4
```

Siga o medroso. Enquanto Faísca tinha mais de 8 de vida, ele recuou. Depois da trombada do turbo, criou coragem. Ninguém escreveu esse encontro: ele apareceu porque cada um olhou o mesmo `Mundo`.

O `std::erase_if` tira da lista quem já saiu, e o `unique_ptr` apaga o objeto. Não há `delete` em nenhum arquivo.

## Por que só apagar no fim

Apagar **dentro** do laço que atualiza muda a lista enquanto ela é percorrida, e isso quebra o programa. O padrão é sempre este: atualizar todos, mostrar, e **depois** limpar. Mais sobre o assunto em [Remover elementos](/conceitos/remover-elementos-erase-if-e-a-troca-com-o-ultimo-em-cpp).

## Agora você

1. Crie o `Teimoso`: anda um passo e, na primeira vez em que chegaria a zero, para na posição 1 por um turno. Ele precisa de um campo próprio.
2. Faça Faísca se defender: a cada turno, quem estiver em posição menor que 2 é empurrado 3 para trás. Onde essa regra deve morar?
3. Leia a fase de um texto como `"comum 4 turbo 6"`. Uma função recebe o nome e devolve um `unique_ptr<Inimigo>`. Esse desenho se chama [Factory](/conceitos/factory-e-registro-de-tipos-em-cpp).

> [!nao] Herança ou peças?
>
> Três tipos com uma diferença pequena cabem bem em herança. Quando surgirem "turbo medroso" e "comum com laser", troque: o inimigo passa a **ter** um jeito de andar, como em [Composição no lugar da herança](/conceitos/composicao-no-lugar-da-heranca-em-cpp).

> [!atencao] Onde mora a regra
>
> Se você se pegar escrevendo `if (inimigo->nome() == "turbo")` na `main`, pare. Essa diferença pertence à classe `Turbo`. A `main` só sabe que existem inimigos.
