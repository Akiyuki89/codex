> [!definicao]
>
> Este projeto continua a [prática do motor de física](/conceitos/pratica-motor-de-fisica-2d-pequeno). Lá ele empilhava quatro caixas. Aqui ganha o que separa um exercício de um **motor** usável: muitos corpos, pilhas altas e bolas.

> [!analogia] Fechar a mala da volta
>
> Na ida, você sofre para fechar a mala: aperta aqui, senta ali, tenta de novo. Na volta, com as **mesmas roupas**, já sabe onde apertar e com que força. Fecha na primeira. O motor de física faz igual: a pilha de agora é quase a de um instante atrás, então ele **começa do esforço que já deu certo**.

```animacao
mala-da-volta-cpp
```

Copie `corpo.h` e `batida.h` da prática e acrescente a `Ponto` um campo `alvo = 0`, para o quique. Lembrando os nomes: `jn` é o empurrão que separa os dois corpos naquele ponto e `jt` é o do [atrito](/conceitos/empilhar-sem-tremer-o-solver-iterativo).

## Bolas

A bola é um `Corpo` com `meia = {raio, 0}`. Com bola, a batida tem sempre **um** ponto, e achá-lo é mais curto que entre caixas: o ponto da caixa mais perto do centro da bola.

```cpp bolas.h
#pragma once
#include <algorithm>
#include "batida.h"

inline Corpo bola(Vetor pos, float raio, float massa) {
  Corpo c{.pos = pos, .meia = {raio, 0}, .vel = {}};
  if (massa > 0) c.invMassa = 1 / massa, c.invInercia = 2 / (massa * raio * raio);
  return c;
}
inline bool ehBola(const Corpo& c) { return c.meia.y == 0; }
inline Batida bolaComBola(Corpo& a, Corpo& b) {
  const Vetor d = b.pos - a.pos;
  const float longe = std::hypot(d.x, d.y), fundo = a.meia.x + b.meia.x - longe;
  if (fundo < 0 || longe == 0) return {&a, &b, {}, {}};
  return {&a, &b, d * (1 / longe), {{a.pos + d * (a.meia.x / longe), fundo}}};
}
inline Batida caixaComBola(Corpo& a, Corpo& b) {             // a é a caixa
  const float c = std::cos(a.angulo), s = std::sin(a.angulo);
  const Vetor d = b.pos - a.pos, dentro{escalar(d, {c, s}), escalar(d, {-s, c})};         // a bola vista da caixa
  const Vetor perto{std::clamp(dentro.x, -a.meia.x, a.meia.x), std::clamp(dentro.y, -a.meia.y, a.meia.y)};
  const Vetor onde = a.pos + Vetor{perto.x * c - perto.y * s, perto.x * s + perto.y * c}, sai = b.pos - onde;
  const float longe = std::hypot(sai.x, sai.y);
  if (longe > b.meia.x || longe == 0) return {&a, &b, {}, {}};
  return {&a, &b, sai * (1 / longe), {{onde, b.meia.x - longe}}};
}
inline Batida baterTudo(Corpo& a, Corpo& b) {
  if (ehBola(b)) return ehBola(a) ? bolaComBola(a, b) : caixaComBola(a, b);
  if (!ehBola(a)) return bater(a, b);
  Batida r = caixaComBola(b, a);                             // troca de lado e conserta a direção
  return {&a, &b, r.normal * -1, r.pontos};
}
```

## O mundo que lembra

A [peneira](/conceitos/broad-phase-e-narrow-phase) usada aqui chama-se **varrer e podar**. Cada corpo vira uma faixa na horizontal. Ordenadas as faixas, cada uma só precisa olhar as seguintes até a primeira que começa depois do seu fim.

```cpp mundo.h
#pragma once
#include <map>
#include "bolas.h"

class Mundo {
  using Par = std::pair<std::size_t, std::size_t>;
  std::map<Par, Batida> batidas;                             // ficam de um passo para o outro
 public:
  std::vector<Corpo> corpos;
  float atrito = 0.5f, quique = 0.2f;
  bool lembrar = true; long testes = 0;
  void passo(float dt) { for (int i = 0; i < 4; ++i) subpasso(dt / 4); }
 private:
  struct Faixa { float de, ate, baixo, cima; std::size_t quem; };
  std::vector<Par> vizinhos() const {
    std::vector<Faixa> f;
    for (const Corpo& c : corpos) {
      const float co = std::abs(std::cos(c.angulo)), se = std::abs(std::sin(c.angulo));
      const float l = ehBola(c) ? c.meia.x : c.meia.x * co + c.meia.y * se, a = ehBola(c) ? c.meia.x : c.meia.x * se + c.meia.y * co;
      f.push_back({c.pos.x - l, c.pos.x + l, c.pos.y - a, c.pos.y + a, f.size()});
    }
    std::ranges::sort(f, {}, &Faixa::de);
    std::vector<Par> pares;
    for (std::size_t i = 0; i < f.size(); ++i)
      for (std::size_t j = i + 1; j < f.size() && f[j].de <= f[i].ate; ++j)
        if (f[i].baixo <= f[j].cima && f[j].baixo <= f[i].cima) pares.push_back(std::minmax(f[i].quem, f[j].quem));
    return pares;
  }
  void subpasso(float dt) {
    for (Corpo& c : corpos) if (c.invMassa > 0) c.vel.y -= 10 * dt;
    std::map<Par, Batida> novas;
    for (const Par& par : vizinhos()) {
      Corpo &a = corpos[par.first], &b = corpos[par.second];
      if (++testes; a.invMassa + b.invMassa == 0) continue;
      Batida nova = baterTudo(a, b);
      const auto velha = batidas.find(par);
      for (Ponto& p : nova.pontos) {
        const float chega = escalar(b.velocidadeEm(p.onde - b.pos) - a.velocidadeEm(p.onde - a.pos), nova.normal);
        p.alvo = chega < -1 ? -chega * quique : 0;           // batida fraca não quica
        if (!lembrar || velha == batidas.end()) continue;
        for (const Ponto& q : velha->second.pontos)          // é o mesmo ponto de antes? herda o esforço
          if (std::hypot(p.onde.x - q.onde.x, p.onde.y - q.onde.y) < 0.1f) p.jn = q.jn, p.jt = q.jt;
      }
      novas.emplace(par, std::move(nova));
    }
    batidas = std::move(novas);
    for (auto& [_, b] : batidas)
      for (Ponto& p : b.pontos) empurrar(b, p, b.normal * p.jn + Vetor{-b.normal.y, b.normal.x} * p.jt);
    for (int volta = 0; volta < 10; ++volta)
      for (auto& [_, b] : batidas) for (Ponto& p : b.pontos) acertar(b, p, dt);
    for (Corpo& c : corpos) c.pos = c.pos + c.vel * dt, c.angulo += c.giro * dt;
  }
  static void empurrar(Batida& b, const Ponto& p, Vetor j) {
    b.a->tranco(j * -1, p.onde - b.a->pos), b.b->tranco(j, p.onde - b.b->pos);
  }
  void acertar(Batida& b, Ponto& p, float dt) const {
    const Vetor ra = p.onde - b.a->pos, rb = p.onde - b.b->pos, n = b.normal, t{-n.y, n.x};
    auto aoLongo = [&](Vetor d) { return escalar(b.b->velocidadeEm(rb) - b.a->velocidadeEm(ra), d); };
    auto peso = [&](Vetor d) {
      return b.a->invMassa + b.b->invMassa + cruz(ra, d) * cruz(ra, d) * b.a->invInercia + cruz(rb, d) * cruz(rb, d) * b.b->invInercia;
    };
    const float sair = std::max(p.alvo, std::min(0.1f / dt * std::max(0.0f, p.fundo - 0.005f), 2.0f));
    const float jn = std::max(0.0f, p.jn - (aoLongo(n) - sair) / peso(n));
    empurrar(b, p, n * (jn - std::exchange(p.jn, jn)));
    const float jt = std::clamp(p.jt - aoLongo(t) / peso(t), -atrito * p.jn, atrito * p.jn);
    empurrar(b, p, t * (jt - std::exchange(p.jt, jt)));
  }
};
```

## Medir cada melhoria

```cpp medir.cpp
#include <print>
#include "mundo.h"

int main() {
  for (bool lembrar : {false, true}) {
    Mundo m; m.lembrar = lembrar;
    m.corpos = {caixa({0, -0.5f}, 40, 1, 0)};
    for (int i = 0; i < 20; ++i) m.corpos.push_back(caixa({0, 0.5f + float(i)}, 1, 1, 1));
    for (int q = 0; q < 600; ++q) m.passo(1.0f / 60);
    std::println("{}: topo em x={:.2f} y={:.2f} (o certo é 0 e 19.5)", lembrar ? "lembrando" : "do zero  ", m.corpos.back().pos.x, m.corpos.back().pos.y);
  }
  Mundo m; m.corpos = {caixa({0, -0.5f}, 200, 1, 0)};
  for (int i = 0; i < 400; ++i) m.corpos.push_back(bola({float(i % 40), 0.5f + float(i / 40)}, 0.5f, 1));
  m.passo(1.0f / 60);
  std::println("pares possíveis: {}; conferidos: {}", 401 * 400 / 2, m.testes / 4);
}
```

O resultado:

```text saída
do zero  : topo em x=-1.59 y=1.50 (o certo é 0 e 19.5)
lembrando: topo em x=-0.04 y=19.50 (o certo é 0 e 19.5)
pares possíveis: 80200; conferidos: 1492
```

Mesma torre de vinte caixas, mesmas dez voltas de conta. Do zero, ela desabou em dez segundos.

## Derrubar tudo

```cpp main.cpp
#include <raylib.h>
#include "mundo.h"

int main() {
  constexpr float T = 20;                                    // pontos por metro
  InitWindow(320, 200, "Derruba pilha"), SetTargetFPS(60);
  Mundo m;
  m.corpos = {caixa({8, 0.25f}, 60, 0.5f, 0)};
  for (int fila = 0; fila < 6; ++fila)
    for (int i = 0; i < 6 - fila; ++i) m.corpos.push_back(caixa({8.5f + float(i) + float(fila) / 2, 1 + float(fila)}, 0.96f, 1, 1));
  while (!WindowShouldClose()) {
    if (const Vector2 r = GetMousePosition(); IsMouseButtonPressed(MOUSE_BUTTON_LEFT)) {      // joga uma bola no rumo do clique
      m.corpos.push_back(bola({1, 3}, 0.6f, 5));
      m.corpos.back().vel = Vetor{r.x / T - 1, (200 - r.y) / T - 3} * 2;
    }
    m.passo(1.0f / 60), BeginDrawing(), ClearBackground(BLACK);
    for (const Corpo& c : m.corpos) {
      const Vector2 p{c.pos.x * T, 200 - c.pos.y * T}, meia{c.meia.x * T, c.meia.y * T};      // na tela, y cresce para baixo
      if (ehBola(c)) DrawCircleV(p, meia.x, RED);
      else DrawRectanglePro({p.x, p.y, meia.x * 2, meia.y * 2}, meia, -c.angulo * RAD2DEG, c.invMassa > 0 ? ORANGE : GRAY);
    }
    EndDrawing();
  }
  CloseWindow();
}
```

Um instante antes da batida (a bola é o quadradinho à esquerda), com um robô no lugar do mouse e sem monitor:

```text saída
                                    .***.
                                   :-***-:
                                   *******
                          ---.   --*******--
                          ---.   +*********+
                               -*************-
                              .=*************=.
                             .*****************.
                            -=*****************=-
                            *********************
============================+++++++++++++++++++++=======
```

> [!atencao] Corpos grandes e pequenos juntos
>
> A peneira que só ordena na horizontal sofre com uma torre estreita: todo mundo divide a mesma faixa. Se o seu jogo é alto em vez de largo, ordene na vertical ou use uma [grade](/conceitos/grade-uniforme-quadtree-e-bvh). Conte os testes antes de escolher.
