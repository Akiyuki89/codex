> [!definicao]
>
> Uma **máquina de estados** é uma lista de situações possíveis e das **trocas** permitidas entre elas. O personagem está sempre em **uma**: parado, correndo, pulando, atacando. Cada uma responde aos botões do seu jeito.

> [!analogia] O telefone da avó
>
> O telefone de parede está **no gancho**. Discar não faz nada. Ele começa a **tocar**: agora, tirar do gancho atende. Está **em conversa**: discar só faz barulho no ouvido do outro. Colocar no gancho encerra, de qualquer situação. Ninguém explicou isso como regra, mas a avó sabe: o mesmo gesto tem efeito diferente, e alguns gestos **não fazem nada** ali.

```animacao
telefone-da-avo-cpp
```

## O pântano dos bool

Sem máquina, cada movimento novo traz uma variável:

```cpp
if (apertouPulo && !pulando && !atacando && !deslizando && !atordoado && (!escalando || soltou)) ...
```

Com seis variáveis de sim ou não existem 64 combinações, e a maioria é absurda: escalando **e** deslizando. Cada uma dessas é um defeito esperando a vez.

## A tabela

Comece no papel: uma linha por estado, e o que pode vir depois. A tabela vira dados, e o código a consulta:

```cpp heroi.h
#pragma once
#include <print>
#include <string_view>
#include <utility>

enum class Estado { Parado, Correndo, NoAr, Atacando, Ferido, Derrotado };
constexpr std::string_view nome(Estado e) {
  constexpr std::string_view n[] = {"parado", "correndo", "no ar", "atacando", "ferido", "derrotado"};
  return n[std::to_underlying(e)];
}

struct Entrada { int direcao = 0; bool pulo = false, ataque = false; };

class Heroi {
 public:
  void passo(const Entrada& e, bool noChao) {
    ++quadros_;
    switch (estado_) {
      case Estado::Parado:
      case Estado::Correndo:
        if (!noChao || e.pulo) trocar(Estado::NoAr);
        else if (e.ataque) trocar(Estado::Atacando);
        else trocar(e.direcao != 0 ? Estado::Correndo : Estado::Parado);
        break;
      case Estado::NoAr:
        if (noChao && quadros_ > 2) trocar(Estado::Parado);
        break;
      case Estado::Atacando:                     // comprometido: só sai quando o golpe acaba
        if (quadros_ >= 12) trocar(Estado::Parado);
        break;
      case Estado::Ferido:
        if (quadros_ >= 20) trocar(Estado::Parado);
        break;
      case Estado::Derrotado: break;             // daqui ninguém sai
    }
  }

  void levarDano(int quanto) {                   // vem de fora e interrompe quase tudo
    if (estado_ == Estado::Derrotado || estado_ == Estado::Ferido) return;
    vida_ -= quanto;
    trocar(vida_ > 0 ? Estado::Ferido : Estado::Derrotado);
  }
  Estado estado() const { return estado_; }
  int vida() const { return vida_; }

 private:
  void trocar(Estado novo) {
    if (novo == estado_) return;
    sair(estado_);
    std::println("  {} -> {}", nome(estado_), nome(novo));
    estado_ = novo;
    quadros_ = 0;                                // todo estado começa com o relógio zerado
    entrar(novo);
  }
  void entrar(Estado e) { if (e == Estado::Atacando) golpeLigado_ = true; }
  void sair(Estado e) { if (e == Estado::Atacando) golpeLigado_ = false; }      // vale por qualquer saída

  Estado estado_ = Estado::Parado;
  int quadros_ = 0, vida_ = 3;
  bool golpeLigado_ = false;
};
```

```cpp main.cpp
#include "heroi.h"

int main() {
  Heroi f;
  auto durante = [&](const char* titulo, int quadros, Entrada e, bool noChao = true) {
    std::println("{}", titulo);
    for (int i = 0; i < quadros; ++i) f.passo(e, noChao);
  };
  durante("segura direita", 10, {.direcao = 1});
  durante("aperta pulo", 1, {.pulo = true});
  durante("no ar, aperta ataque", 15, {.ataque = true}, false);
  durante("pousa", 1, {});
  durante("ataca e tenta correr", 5, {.direcao = 1, .ataque = true});
  std::println("leva dano no meio do golpe");
  f.levarDano(1);
  f.levarDano(1);                                // o segundo é ignorado
  durante("espera", 30, {});
  std::println("vida: {}", f.vida());
}
```

```bash
g++ -std=c++23 -Wall -Wextra main.cpp -o main && ./main
```

```text saída
segura direita
  parado -> correndo
aperta pulo
  correndo -> no ar
no ar, aperta ataque
pousa
  no ar -> parado
ataca e tenta correr
  parado -> atacando
leva dano no meio do golpe
  atacando -> ferido
espera
  ferido -> parado
vida: 2
```

O ataque no ar não fez nada, porque a linha "no ar" não o menciona. O silêncio também é uma regra. Se você quiser golpe aéreo, acrescenta um estado, e nenhum outro muda.

## Entrar, ficar, sair

O `sair` merece atenção. O golpe liga uma área de dano ao começar. Se ele for interrompido por um susto e ninguém a desligar, o herói anda pela fase ferindo quem encosta. Pondo a limpeza em `sair`, ela acontece **por qualquer porta**: fim normal, dano, morte.

| Momento | O que vai aqui |
| --- | --- |
| Entrar | Começar a animação, tocar som, zerar contadores |
| Ficar | Mover, contar quadros, conferir trocas |
| Sair | Desligar o que `entrar` ligou |

## Trocas com prioridade

Dois pedidos no mesmo quadro: apertou pulo e levou dano. Quem ganha? Decida a ordem uma vez: **derrota, dano, queda, ações, movimento**. No código, as de cima são conferidas primeiro.

## Duas máquinas

Correr atirando, pular atirando, parado atirando, e recarregando em cada um: as combinações explodem de novo. Quando duas coisas acontecem **ao mesmo tempo** e quase não se conhecem, faça duas máquinas:

- **pernas**: parado, correndo, no ar;
- **braços**: livre, atirando, recarregando.

Uma só pergunta à outra o que precisa: "posso recarregar? não, se as pernas estão escalando". Com três e três estados são seis, em vez de nove, e a diferença cresce depressa.

## Enum, variant ou classes?

| Jeito | Combina com |
| --- | --- |
| `enum` e `switch` | Até uns dez estados com pouco dado próprio; é o que se lê mais depressa |
| [`std::variant`](/conceitos/state-e-command-em-cpp) | Estados com dados diferentes, que não devem sobrar de um para o outro |
| Uma classe por estado | Muitos estados, várias pessoas mexendo |
| Estados dentro de estados | [Máquinas hierárquicas](/conceitos/maquinas-de-estados-hierarquicas): "no chão" reúne parado e correndo |

> [!nao] A animação segue, não manda
>
> O estado de **jogo** decide, e a [máquina de animação](/conceitos/maquina-de-estados-de-animacao) escolhe o que mostrar. Se a regra depender da animação ter terminado, trocar um desenho muda o jogo.

> [!atencao] Trocar dentro da troca
>
> Se `entrar(NoAr)` chama `trocar` de novo, a máquina fica no meio de duas trocas, e a limpeza de uma delas se perde. Peça a troca e aplique-a no fim do passo, ou proíba a chamada com um `assert`.
