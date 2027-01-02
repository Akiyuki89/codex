> [!definicao]
>
> Um **servidor com autoridade** é o único que decide o que aconteceu na partida. O programa do jogador, o **cliente**, manda só a **intenção**: "apertei para a direita". O servidor aplica a regra do jogo e devolve o resultado: "você está em (12, 5)".

> [!analogia] O banqueiro do jogo de tabuleiro
>
> Em certos jogos de tabuleiro, uma pessoa cuida do **banco**. Ninguém pega dinheiro da caixa sozinho. Você diz "quero comprar esta casa", e o banqueiro confere: é a sua vez? Tem saldo? A casa está livre? Só então entrega a carta. Se alguém disser "eu tenho cinco mil", ele olha o que está anotado, e não o que foi dito.

```animacao
banqueiro-do-tabuleiro-cpp
```

## Intenção ou resultado

Duas mensagens parecidas, com consequências bem diferentes:

| O cliente manda | Quem decide | Problema |
| --- | --- | --- |
| "Estou em (500, 20)" | O cliente | O servidor só pode acreditar |
| "Direcional para a direita" | O servidor | Nenhum: ele calcula a posição |
| "Acertei, tire 90 de vida" | O cliente | Um defeito ou um programa alterado estraga a partida |
| "Atirei naquela direção" | O servidor | Nenhum: ele confere o acerto |

Com intenções, mesmo um cliente com defeito não consegue bagunçar o mundo dos outros. O pior que ele faz é pedir bobagem e ouvir não.

## A regra mora em um arquivo só

O servidor abaixo não conhece rede. Ele recebe pedidos e avança o mundo em passos fixos:

```cpp servidor.h
#pragma once
#include <cmath>
#include <map>

struct Pedido { float dx = 0, dy = 0; bool pegar = false; };   // direcional: de -1 a 1

struct Jogador { float x = 0, y = 0; int baterias = 0; Pedido atual{}; };

class Partida {
 public:
  std::map<int, Jogador> jogadores;
  float bateriaX = 3, bateriaY = 0;
  bool bateriaNoChao = true;

  // Tudo o que vem de fora passa por aqui.
  void receber(int id, Pedido p) {
    auto quem = jogadores.find(id);
    if (quem == jogadores.end()) return;                       // não está na partida
    if (!std::isfinite(p.dx) || !std::isfinite(p.dy)) return;  // não é número
    if (float t = std::hypot(p.dx, p.dy); t > 1) { p.dx /= t; p.dy /= t; }
    quem->second.atual = p;
  }

  void passo(float dt) {
    for (auto& [id, j] : jogadores) {
      j.x += j.atual.dx * velocidade * dt;
      j.y += j.atual.dy * velocidade * dt;
      if (j.atual.pegar && bateriaNoChao && std::hypot(j.x - bateriaX, j.y - bateriaY) < 1) {
        bateriaNoChao = false;
        ++j.baterias;
      }
      j.atual.pegar = false;                                   // um pedido, uma tentativa
    }
  }

 private:
  static constexpr float velocidade = 4;                       // metros por segundo: só o servidor sabe
};
```

Três jogadores mandam pedidos. O primeiro usa o direcional direito. O segundo está com o controle defeituoso e manda 50 em vez de 1. O terceiro manda um valor que nem número é:

```cpp partida.cpp
#include <limits>
#include <print>
#include "servidor.h"

int main() {
  Partida p;
  p.jogadores = {{1, {}}, {2, {.y = 5}}, {3, {.y = 9}}};
  for (int q = 1; q <= 60; ++q) {                              // um segundo a 60 passos
    p.receber(1, {.dx = 1, .pegar = q == 20 || q == 50});
    p.receber(2, {.dx = 50, .pegar = true});
    p.receber(3, {.dx = std::numeric_limits<float>::quiet_NaN()});
    p.receber(99, {.dx = 1});
    p.passo(1.0f / 60);
    if (q == 20 || q == 50)
      std::println("passo {}: jogador 1 em x={:.2f}, baterias {}", q, p.jogadores[1].x, p.jogadores[1].baterias);
  }
  for (auto& [id, j] : p.jogadores)
    std::println("jogador {}: ({:.2f}, {:.2f}) baterias {}", id, j.x, j.y, j.baterias);
}
```

```bash
g++ -std=c++23 -Wall -Wextra partida.cpp -o partida && ./partida
```

```text saída
passo 20: jogador 1 em x=1.33, baterias 0
passo 50: jogador 1 em x=3.33, baterias 1
jogador 1: (4.00, 0.00) baterias 1
jogador 2: (4.00, 5.00) baterias 0
jogador 3: (0.00, 9.00) baterias 0
```

Os jogadores 1 e 2 andaram **os mesmos 4 metros**. Pedir 50 não adiantou: a velocidade é do servidor. O jogador 2 pediu a bateria em todos os passos e não levou, porque estava longe. O jogador 1 pediu cedo demais no passo 20 e conseguiu no 50.

O pedido do 99 foi ignorado. Ele não está na partida.

## O caminho de um aperto de botão

**Ida e volta**

```fluxo
Cliente lê o botão | Vira um Pedido, com um número de ordem
Viagem de ida | Dezenas de milissegundos
Servidor confere e guarda | Usa no próximo passo fixo
Servidor avança o mundo | A mesma regra para todos
Viagem de volta | O novo estado vai para todos os jogadores
Cliente mostra | O resultado aparece na tela
```

Você deve ter notado o defeito: entre apertar e ver há **uma viagem de ida e volta**. Com 100 ms, o controle parece pesado. O conserto é o cliente adiantar a própria resposta enquanto espera, assunto de [Predição no cliente](/conceitos/predicao-no-cliente-e-reconciliacao).

## O que pode ficar no cliente

Nem tudo precisa de juiz. O servidor cuida do que muda a partida, e o cliente cuida do que é só aparência:

| No servidor | No cliente |
| --- | --- |
| Posição, vida, dano, itens | Partículas, sons, tremor da tela |
| Sorteio do baú | Animação do baú abrindo |
| Quem entrou e quem saiu | Menu, volume, cores |
| Relógio da partida | Relógio desenhado |

> [!atencao] Duas cópias da regra
>
> Se a conta do movimento estiver escrita uma vez no cliente e outra no servidor, elas vão divergir na primeira mudança. Coloque a regra em uma [biblioteca](/conceitos/bibliotecas-estaticas-e-dinamicas-em-cpp) usada pelos dois programas, sem desenho e sem som.
