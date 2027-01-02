> [!definicao]
>
> Em um **tower defense**, os inimigos seguem um caminho fixo e você coloca **torres** ao lado. Elas atiram sozinhas. Cada inimigo derrubado vira moeda, e cada moeda vira torre. A parte difícil do projeto está nos **números**, e por isso ele vem com um programa que joga por você.

> [!analogia] A fila do pão e os ajudantes
>
> Na padaria, a fila anda até o balcão. Você tem dinheiro para poucos ajudantes e escolhe **onde** eles ficam: um na entrada, que atende rápido; um na curva, que alcança os dois lados da fila. Quem chega ao balcão sem ser atendido vai embora bravo. Três bravos, e acabou o dia.

```animacao
fila-do-pao-cpp
```

## As regras

```cpp defesa.h
#pragma once
#include <algorithm>
#include <array>
#include <cmath>
#include <vector>

struct Ponto { float x, y; };
inline float distancia(Ponto a, Ponto b) { return std::hypot(a.x - b.x, a.y - b.y); }

struct TipoInimigo { float vida, velocidade; int premio; };
struct TipoTorre { const char* nome; int preco; float alcance, dano, espera, lentidao; };
inline constexpr std::array inimigosTipos{TipoInimigo{4, 1.6f, 2}, TipoInimigo{2, 3.0f, 2}, TipoInimigo{18, 1.0f, 6}};
inline constexpr std::array torresTipos{
    TipoTorre{"ventilador", 10, 2.2f, 1, 0.4f, 0},            // perto e rápido
    TipoTorre{"cola", 15, 1.8f, 0.2f, 0.5f, 1.2f},            // quase não fere, deixa lento
    TipoTorre{"ímã", 25, 4.5f, 6, 1.6f, 0}};                  // longe, forte e demorado

struct Inimigo { int tipo; float vida, andou = 0, lento = 0; };
struct Torre { int tipo; Ponto onde; float falta = 0, clarao = 0; Ponto alvo{}; };

class Defesa {
  std::vector<int> fila;                                      // quem ainda vai entrar nesta onda
  float proximo = 0;
public:
  static constexpr int largura = 16, altura = 9;
  const std::vector<Ponto> caminho{{0, 2}, {5, 2}, {5, 6}, {10, 6}, {10, 2}, {15, 2}, {15, 8}};
  static constexpr float comprimento = 5 + 4 + 5 + 4 + 5 + 6;    // a soma dos trechos
  std::vector<Inimigo> inimigos;
  std::vector<Torre> torres;
  int moedas = 30, vidas = 10, onda = 0;

  Ponto lugarDe(float andou) const {                          // de metros andados para um ponto no mapa
    for (std::size_t i = 0; i + 1 < caminho.size(); ++i) {
      const float trecho = distancia(caminho[i], caminho[i + 1]);
      const float t = andou / trecho;
      if (t <= 1) return {std::lerp(caminho[i].x, caminho[i + 1].x, t), std::lerp(caminho[i].y, caminho[i + 1].y, t)};
      andou -= trecho;
    }
    return caminho.back();
  }
  bool construir(int tipo, int x, int y) {
    const Ponto p{float(x), float(y)};
    const TipoTorre& t = torresTipos[std::size_t(tipo)];
    if (x < 0 || y < 0 || x >= largura || y >= altura || moedas < t.preco) return false;
    for (const Torre& o : torres) if (distancia(o.onde, p) < 0.5f) return false;
    for (float d = 0; d < comprimento; d += 0.5f) if (distancia(lugarDe(d), p) < 0.9f) return false;      // em cima da fila
    moedas -= t.preco;
    torres.push_back({tipo, p});
    return true;
  }
  bool calmo() const { return inimigos.empty() && fila.empty(); }
  void chamarOnda() {
    ++onda;
    for (int i = 0; i < 4 + 2 * onda; ++i) fila.push_back(i % 5 == 4 && onda >= 3 ? 2 : i % 3 == 2 ? 1 : 0);
    std::ranges::reverse(fila);
  }
  void passo(float dt) {
    if (!fila.empty() && (proximo -= dt) <= 0) {
      const int t = fila.back();
      fila.pop_back();
      inimigos.push_back({t, inimigosTipos[std::size_t(t)].vida * (1 + 0.15f * float(onda))});
      proximo = 0.7f;
    }
    for (Inimigo& i : inimigos) {
      i.andou += inimigosTipos[std::size_t(i.tipo)].velocidade * (i.lento > 0 ? 0.5f : 1) * dt;
      i.lento -= dt;
    }
    for (Torre& t : torres) {
      const TipoTorre& tipo = torresTipos[std::size_t(t.tipo)];
      t.clarao -= dt;
      if ((t.falta -= dt) > 0) continue;
      Inimigo* alvo = nullptr;                                // entre os alcançáveis, o mais adiantado
      for (Inimigo& i : inimigos)
        if (i.vida > 0 && distancia(lugarDe(i.andou), t.onde) < tipo.alcance && (!alvo || i.andou > alvo->andou)) alvo = &i;
      if (!alvo) continue;
      alvo->vida -= tipo.dano;
      alvo->lento = std::max(alvo->lento, tipo.lentidao);
      t = {t.tipo, t.onde, tipo.espera, 0.08f, lugarDe(alvo->andou)};
    }
    std::erase_if(inimigos, [&](const Inimigo& i) {
      if (i.vida <= 0) { moedas += inimigosTipos[std::size_t(i.tipo)].premio; return true; }
      if (i.andou >= comprimento) { --vidas; return true; }
      return false;
    });
  }
};
```

O truque que poupa trabalho é o campo `andou`. O inimigo não sabe onde está: sabe **quanto andou**, e `lugarDe` transforma isso em um ponto. Saber quem está mais perto da saída vira comparar dois números.

O tiro acerta na hora, como nas [armas hitscan](/conceitos/armas-hitscan-e-projetil), e o `clarao` só serve para a janela desenhar o risco.

## Um jogador que não cansa

Antes de desenhar qualquer coisa, vale saber se o jogo tem graça. Cada estratégia é uma lista de compras, feita na ordem, quando há moeda:

```cpp equilibrio.cpp
#include <print>
#include <string>
#include "defesa.h"

struct Plano { std::string nome; std::vector<int> tipos; };      // compra nesta ordem, repetindo
int main() {
  const std::vector<Ponto> cantos{{6, 3}, {4, 5}, {6, 5}, {9, 5}, {11, 3}, {9, 3}, {4, 3}, {11, 5}, {14, 3}, {7, 7}, {12, 1}, {3, 1}};
  std::println("{:<22}{:>8}{:>10}", "estratégia", "ondas", "torres");
  for (const Plano& p : {Plano{"só ventilador", {0}}, {"só ímã", {2}}, {"só cola", {1}}, {"ventilador e cola", {0, 1}}, {"os três", {0, 1, 2}}}) {
    Defesa d;
    std::size_t k = 0;
    while (d.vidas > 0 && d.onda < 40) {
      while (k < cantos.size() && d.construir(p.tipos[k % p.tipos.size()], int(cantos[k].x), int(cantos[k].y))) ++k;
      if (d.calmo()) d.chamarOnda();
      d.passo(1.0f / 30);
    }
    std::println("{:<22}{:>8}{:>10}", p.nome, d.onda, d.torres.size());
  }
}
```

O resultado:

```text saída
estratégia               ondas    torres
só ventilador               17        12
só ímã                      33        12
só cola                      2         2
ventilador e cola           10        12
os três                      2         2
```

Leia a tabela como quem procura defeito. O ímã sozinho vai muito mais longe que o resto: **forte demais**, ou barato demais. A cola sozinha perde logo, e tudo bem, porque ela não foi feita para matar. Mas ventilador com cola vai pior que só ventilador: do jeito que está, comprar cola é um erro.

"Os três" cai na segunda onda por outro motivo. O robô gastou quase tudo nas duas primeiras e ficou juntando moeda para o ímã enquanto a fila passava. Um jogador faria o mesmo na primeira partida. Mude um número, rode de novo e compare.

## A janela

```cpp main.cpp
#include <raylib.h>
#include "defesa.h"

int main() {
  constexpr float T = 20;
  InitWindow(Defesa::largura * int(T), Defesa::altura * int(T), "Defesa da oficina");
  SetTargetFPS(60);
  Defesa d;
  int escolhida = 0;
  auto tela = [](Ponto p) { return Vector2{p.x * T + T / 2, p.y * T + T / 2}; };
  while (!WindowShouldClose()) {
    for (int i = 0; i < 3; ++i) if (IsKeyPressed(KEY_ONE + i)) escolhida = i;
    if (const Vector2 m = GetMousePosition(); IsMouseButtonPressed(MOUSE_BUTTON_LEFT)) d.construir(escolhida, int(m.x / T), int(m.y / T));
    if (IsKeyPressed(KEY_SPACE) && d.calmo()) d.chamarOnda();
    if (d.vidas > 0) d.passo(1.0f / 60);

    BeginDrawing();
    ClearBackground(BLACK);
    for (std::size_t i = 0; i + 1 < d.caminho.size(); ++i) DrawLineEx(tela(d.caminho[i]), tela(d.caminho[i + 1]), T * 0.9f, DARKGRAY);
    for (const Torre& t : d.torres) {
      const Color cor = std::array{SKYBLUE, ORANGE, PURPLE}[std::size_t(t.tipo)];
      DrawRectangleV({t.onde.x * T + 3, t.onde.y * T + 3}, {T - 6, T - 6}, cor);
      if (t.clarao > 0) DrawLineEx(tela(t.onde), tela(t.alvo), 2, WHITE);
    }
    for (const Inimigo& i : d.inimigos) DrawCircleV(tela(d.lugarDe(i.andou)), i.tipo == 2 ? 8 : 5, i.lento > 0 ? ORANGE : RED);
    DrawText(TextFormat("onda %i   moedas %i   vidas %i", d.onda, d.moedas, d.vidas), 6, 162, 16, WHITE);
    EndDrawing();
  }
  CloseWindow();
}
```

Ligue com `-lraylib`. Os números 1, 2 e 3 escolhem a torre, o clique constrói, e o espaço chama a onda. Aqui um robô clicou em três lugares e chamou a primeira:

```text saída

  :::--:--::--:::::::-.                   ::::::::::::::::::::
  :::--:--::--::::::---:                :---::::::::::::::::---:
                    :--:.==.            :--:                :--:
                    :=-:.==.            :--:                :--:
                    +--:                :--:                :--:
                   -:--:                :--:                :--:
                .=*::--:            .==.:--:                :--:
                .==.:--:            .==.:--:                :--:
                    :---::::::::::::::::---:                :--:
                      ::::::::::::::::::::                  :--:
                                                            :--:
                                                            :--:
```

Foto tirada sem monitor. Os quadrados são as torres, e os pontos na faixa são os aspiradores.

Para continuar: ondas lidas de um [JSON](/conceitos/json-e-formatos-binarios), para quem equilibra não recompilar, e um mapa em que as torres fecham a passagem e os inimigos acham a volta por um [campo de fluxo](/conceitos/campos-de-fluxo-para-multidoes).

> [!atencao] Equilibrar pelo robô
>
> O programa diz qual estratégia é forte, e não qual é **divertida**. Duas opções podem empatar nos números e uma delas ser um tédio. Use a tabela para achar o absurdo, e pessoas para o resto.
