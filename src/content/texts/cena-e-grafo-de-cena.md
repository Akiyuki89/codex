> [!definicao]
>
> A **cena** é o conjunto de objetos da fase carregada: herói, inimigos, luzes, câmera. O **grafo de cena** guarda esses objetos em forma de **árvore**, em que cada um tem um pai e pode ter filhos.

> [!analogia] O caminhão de mudança
>
> As meias estão na gaveta, a gaveta está na cômoda, a cômoda está no caminhão. Ninguém leva as meias até a casa nova. **Leva-se o caminhão**, e tudo que está dentro vai junto. Se a cômoda ficar na calçada, as meias ficam com ela.

```animacao
caminhao-de-mudanca-cpp
```

## Por que uma árvore

Uma lista solta funciona no primeiro jogo. Ela começa a atrapalhar quando os objetos têm partes: o Faísca tem uma antena, a antena tem uma luz. Mover o robô sem levar a luz é defeito. Apagar o robô e deixar a luz flutuando também.

```arvore
fase/
├── cenario/
│   └── chao
├── faisca/
│   ├── corpo
│   └── antena/
│       └── luz
└── aspirador
```

Quem é de quem fica escrito na estrutura. As operações passam a valer para o galho inteiro:

| Pedido | Efeito |
| --- | --- |
| Mover `faisca` | Corpo, antena e luz vão junto |
| Esconder `antena` | A luz some também |
| Apagar `faisca` | O galho inteiro é destruído |
| Copiar `faisca` | Nasce outro com todas as partes |

Como a posição passa de pai para filho tem um artigo só dela: [Hierarquia de transformações](/conceitos/hierarquia-de-transformacoes-em-jogos).

## Um nó em C++

O pai é dono dos filhos, então os guarda em [`std::unique_ptr`](/conceitos/unique-ptr-em-cpp). O filho conhece o pai por um ponteiro comum, sem posse:

```cpp cena.h
#pragma once
#include <algorithm>
#include <memory>
#include <print>
#include <string>
#include <utility>
#include <vector>

class No {
public:
  std::string nome;
  bool visivel = true;

  explicit No(std::string n) : nome(std::move(n)) {}
  ~No() { std::println("  - {}", nome); }
  No(const No&) = delete;
  No& operator=(const No&) = delete;

  No& criar(std::string n) {                            // devolve o filho, para continuar dele
    filhos.push_back(std::make_unique<No>(std::move(n)));
    filhos.back()->pai = this;
    return *filhos.back();
  }

  No* achar(const std::string& n) {
    if (nome == n) return this;
    for (auto& f : filhos)
      if (No* a = f->achar(n)) return a;
    return nullptr;
  }

  void apagar() {                                       // o pai solta; o galho inteiro some
    if (pai) std::erase_if(pai->filhos, [this](const auto& f) { return f.get() == this; });
  }

  void mostrar(int nivel = 0) const {
    if (!visivel) return;                               // pula o galho todo
    std::println("{}{}", std::string(nivel * 2, ' '), nome);
    for (const auto& f : filhos) f->mostrar(nivel + 1);
  }

private:
  No* pai = nullptr;
  std::vector<std::unique_ptr<No>> filhos;
};
```

```cpp fase.cpp
#include "cena.h"

int main() {
  No fase("fase");
  No& faisca = fase.criar("faisca");
  faisca.criar("corpo");
  faisca.criar("antena").criar("luz");
  fase.criar("aspirador");

  fase.mostrar();
  fase.achar("antena")->visivel = false;
  std::println("com a antena escondida:");
  fase.mostrar();

  std::println("apagando o Faísca:");
  faisca.apagar();                                      // a partir daqui, faisca não existe
  fase.mostrar();
  std::println("fim do programa:");
}
```

```bash
g++ -std=c++23 -Wall -Wextra fase.cpp -o fase && ./fase
```

```text saída
fase
  faisca
    corpo
    antena
      luz
  aspirador
com a antena escondida:
fase
  faisca
    corpo
  aspirador
apagando o Faísca:
  - faisca
  - corpo
  - antena
  - luz
fase
  aspirador
fim do programa:
  - fase
  - aspirador
```

Ao apagar o Faísca, corpo, antena e luz foram destruídos junto, sem nenhuma lista escrita à mão. O pai sai primeiro na impressão porque a mensagem do destrutor dele vem antes de os membros, os filhos, serem destruídos.

## Trocar de cena

Passar da fase 1 para a 2 é destruir uma árvore e montar outra. O perigo é **quando**. Se o herói encosta na porta e a troca acontece ali mesmo, a função que está rodando pertence a um objeto que acabou de ser apagado.

A saída é anotar o pedido e cumpri-lo na fase de limpeza do [laço](/conceitos/o-game-loop):

```cpp troca.cpp
#include <functional>
#include <optional>
#include "cena.h"

class Cenas {
  std::unique_ptr<No> atual;
  std::optional<std::string> pedida;
public:
  void pedir(std::string nome) { pedida = std::move(nome); }        // pode chamar de qualquer lugar
  void fimDoQuadro() {
    if (!pedida) return;
    atual.reset();                                                  // solta a velha antes
    atual = std::make_unique<No>(*pedida);
    std::println("  + {}", *pedida);
    pedida.reset();
  }
  No& cena() { return *atual; }
};

int main() {
  Cenas cenas;
  cenas.pedir("fase1");
  cenas.fimDoQuadro();

  for (int quadro = 1; quadro <= 3; ++quadro) {
    if (quadro == 2) cenas.pedir("fase2");                          // encostou na porta
    std::println("quadro {} na {}", quadro, cenas.cena().nome);     // a fase1 ainda existe aqui
    cenas.fimDoQuadro();
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra troca.cpp -o troca && ./troca
```

```text saída
  + fase1
quadro 1 na fase1
quadro 2 na fase1
  - fase1
  + fase2
quadro 3 na fase2
  - fase2
```

O pedido veio no meio do quadro 2, e o quadro 2 terminou inteiro na fase antiga.

Soltar a velha **antes** de montar a nova evita ter as duas na memória ao mesmo tempo. O que precisa sobreviver, como a vida e as baterias do jogador, mora fora da cena.

## Árvore para tudo?

O grafo de cena responde bem a "quem está preso em quem". Ele responde mal a "quem está perto de quem" e a "desenhe tudo que usa a mesma textura". Para essas perguntas a engine mantém outras estruturas ao lado, como uma [grade de vizinhança](/conceitos/spatial-partition-quem-esta-perto-de-mim-em-cpp) e [listas de desenho](/conceitos/draw-calls-lotes-e-instancing). Tentar espremer tudo na árvore é um erro antigo e conhecido.

> [!atencao] Pastas que viram pais
>
> É tentador criar um objeto vazio "Inimigos" e pendurar duzentos aspiradores nele, para arrumar a lista. Só que qualquer mudança no pai passa a custar duzentas contas. Use pastas do editor ou etiquetas para arrumar, e pai e filho para o que **se move junto**.
