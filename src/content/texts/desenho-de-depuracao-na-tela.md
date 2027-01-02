> [!definicao]
>
> **Desenho de depuração** (*debug draw*) são formas que só a equipe vê, pintadas por cima do jogo: a caixa de colisão, a direção do tiro, o caminho do inimigo. Ele mostra **o que o código pensa**, e a diferença para o que aparece na tela costuma ser o defeito.

> [!analogia] As marcas no asfalto
>
> Antes de quebrar a rua, uma equipe passa com spray. Risco **azul** é água, **amarelo** é gás, **vermelho** é eletricidade. Os canos continuam enterrados, mas agora todo mundo sabe onde estão. Terminada a obra, a tinta sai com a chuva.

```animacao
marcas-no-asfalto-cpp
```

## O defeito invisível

"O aspirador me acertou, e eu estava longe!" Olhando a tela, a pessoa tem razão. Olhando o log, o código também: as caixas se encostaram. Só vendo **as caixas** se percebe que uma delas está deslocada.

## Uma fila de pedidos

Qualquer parte do código precisa poder desenhar, inclusive a física, que não conhece a tela. Então ela **pede**, e alguém pinta depois:

```cpp depuracao.h
#pragma once
#include <raylib.h>
#include <string>
#include <vector>

enum Assunto : unsigned { Colisao = 1, IA = 2, Fisica = 4 };

class Depuracao {
  struct Pedido { enum { Caixa, Linha, Texto } tipo; Vector2 a, b; Color cor; float resta; std::string texto; };
  std::vector<Pedido> pedidos_;
 public:
  unsigned ligados = 0;                                       // um bit por assunto

  void caixa(Assunto s, Rectangle r, Color c, float tempo = 0) {
    if (ligados & s) pedidos_.push_back({Pedido::Caixa, {r.x, r.y}, {r.width, r.height}, c, tempo, {}});
  }
  void linha(Assunto s, Vector2 a, Vector2 b, Color c, float tempo = 0) {
    if (ligados & s) pedidos_.push_back({Pedido::Linha, a, b, c, tempo, {}});
  }
  void texto(Assunto s, Vector2 a, std::string t, Color c, float tempo = 0) {
    if (ligados & s) pedidos_.push_back({Pedido::Texto, a, {}, c, tempo, std::move(t)});
  }

  void desenhar(float dt) {                                   // por último, por cima de tudo
    for (auto& p : pedidos_) {
      if (p.tipo == Pedido::Caixa) DrawRectangleLinesEx({p.a.x, p.a.y, p.b.x, p.b.y}, 2, p.cor);
      if (p.tipo == Pedido::Linha) DrawLineEx(p.a, p.b, 2, p.cor);
      if (p.tipo == Pedido::Texto) DrawText(p.texto.c_str(), int(p.a.x), int(p.a.y), 20, p.cor);
      p.resta -= dt;
    }
    std::erase_if(pedidos_, [](const Pedido& p) { return p.resta <= 0; });
  }
};
```

Com tempo zero, o desenho dura um quadro: serve para o que é pedido **a cada** quadro, como uma caixa. Com tempo 1, fica um segundo: serve para o que acontece **uma vez**, como um tiro.

## No jogo

F1 liga e desliga as colisões:

```cpp jogo.cpp
#include <raylib.h>
#include "depuracao.h"

int main() {
  InitWindow(320, 140, "Faísca");
  Depuracao dep;
  const Rectangle faisca{60, 70, 30, 30};

  while (!WindowShouldClose()) {
    if (IsKeyPressed(KEY_F1)) dep.ligados ^= Colisao;

    const Vector2 aspirador{170, 60};                          // onde ele é desenhado
    const Rectangle bate{aspirador.x - 90, aspirador.y, 50, 40};   // a caixa que o código usa
    const bool encostou = CheckCollisionRecs(faisca, bate);
    dep.caixa(Colisao, faisca, GREEN);
    dep.caixa(Colisao, bate, encostou ? RED : GREEN);
    if (encostou) dep.texto(Colisao, {170, 15}, "ENCOSTOU", WHITE);

    BeginDrawing();
    ClearBackground(BLACK);
    DrawRectangleRec(faisca, YELLOW);
    DrawRectangleV(aspirador, {50, 40}, GRAY);
    dep.desenhar(GetFrameTime());
    EndDrawing();
  }
  CloseWindow();
}
```

O jogo comum, com o Faísca à esquerda e o aspirador à direita, bem separados:

```text saída

                                  ++++++++++
            %%%%%%                ++++++++++
            %%%%%%                ++++++++++
            %%%%%%                ++++++++++
```

E depois do F1:

```text saída

                                  :..  ..:.......:..... .
                                  +::--+ := =-:- - = == -

                :        :        ++++++++++
            *%%%**       .        ++++++++++
            #%%%*#       .        ++++++++++
            *%%%**       :        ++++++++++
```

A caixa do aspirador está **90 pontos à esquerda** do desenho, em cima do Faísca. O olho acha em um segundo o que o log levaria a tarde para contar.

## O que vale mostrar

| Assunto | Desenho |
| --- | --- |
| Colisão | Caixas e círculos; vermelho quando encostam |
| Física | Seta da velocidade, pontos de contato |
| Tiro e visão | O raio, do cano até onde bateu, por um segundo |
| [IA](/conceitos/depurar-a-ia-com-desenho-na-tela) | Estado em cima da cabeça, caminho, campo de visão |
| Câmera | A zona morta e o alvo |
| Fase | Gatilhos, pontos de nascimento |
| Desempenho | Um gráfico do tempo dos últimos quadros |

Combine as cores com a equipe e não mude: verde é "certo", vermelho é "encostou", amarelo é "atenção". E não use **só** a cor: nem todos distinguem verde de vermelho.

Em 3D há uma escolha a mais: o desenho some atrás da parede ou aparece **através** dela? Para achar um objeto perdido, através. Para conferir a posição, atrás.

## Nas engines

| Engine | Como |
| --- | --- |
| Unreal | `DrawDebugLine`, `DrawDebugSphere`, com tempo em segundos |
| Unity | `Debug.DrawLine` e os `Gizmos` |
| Godot | Menu *Debug*, formas de colisão visíveis |
| Física pronta | Box2D e Jolt trazem uma interface de desenho: você ensina a traçar linhas, e elas mostram tudo |

Para janelas com números e botões, use a [Dear ImGui](/conceitos/interface-com-dear-imgui). As duas se completam: uma desenha **no mundo**, a outra, em um painel.

## Fora da versão do jogador

Cercar a fila com `if constexpr (COM_DEPURACAO)` deixa o custo em zero na versão final. Se preferir manter, para ajudar o suporte, cuide para que jogos competitivos não mostrem os inimigos através da parede.

> [!atencao] Ligado o tempo todo
>
> Com tudo aceso, a tela vira um novelo, e ninguém vê mais nada. Comece com todos os assuntos apagados. Ligue **um**, com uma pergunta na cabeça, e apague quando achar a resposta.
