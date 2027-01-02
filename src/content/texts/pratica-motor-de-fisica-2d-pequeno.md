> [!definicao]
>
> Nesta prática você escreve um **motor de física 2D** que funciona: caixas que caem, giram, raspam umas nas outras e empilham. Cada pedaço veio de um artigo do módulo. Aqui eles se encaixam.

> [!analogia] A linha de montagem
>
> Seu Tião resolveu montar carrinhos em série. Na primeira mesa, **corta-se** a madeira. Na segunda, **mede-se** se as peças encostam. Na terceira, **acertam-se** as folgas, com várias passadas de lixa. Na quarta, o carrinho **anda**. Cada mesa recebe a peça pronta da anterior e não quer saber como ela foi feita. Se o carrinho sai torto, testa-se mesa por mesa.

```animacao
linha-do-carrinho-cpp
```

## Primeiro arquivo: o corpo

```cpp corpo.h
#pragma once
#include <array>
#include <cmath>

struct Vetor { float x = 0, y = 0; };
inline Vetor operator+(Vetor a, Vetor b) { return {a.x + b.x, a.y + b.y}; }
inline Vetor operator-(Vetor a, Vetor b) { return {a.x - b.x, a.y - b.y}; }
inline Vetor operator*(Vetor a, float k) { return {a.x * k, a.y * k}; }
inline float escalar(Vetor a, Vetor b) { return a.x * b.x + a.y * b.y; }
inline float cruz(Vetor a, Vetor b) { return a.x * b.y - a.y * b.x; }

struct Corpo {
  Vetor pos, meia;                               // centro e metade do tamanho
  float angulo = 0;
  Vetor vel;
  float giro = 0, invMassa = 0, invInercia = 0;
  std::array<Vetor, 4> cantos() const {
    float c = std::cos(angulo), s = std::sin(angulo);
    auto p = [&](float x, float y) { return Vetor{pos.x + x * c - y * s, pos.y + x * s + y * c}; };
    return {p(-meia.x, -meia.y), p(meia.x, -meia.y), p(meia.x, meia.y), p(-meia.x, meia.y)};
  }
  Vetor velocidadeEm(Vetor r) const { return {vel.x - giro * r.y, vel.y + giro * r.x}; }
  void tranco(Vetor j, Vetor r) { vel = vel + j * invMassa; giro += cruz(r, j) * invInercia; }
};
inline Corpo caixa(Vetor pos, float largura, float altura, float massa, float angulo = 0) {
  Corpo c{.pos = pos, .meia = {largura / 2, altura / 2}, .angulo = angulo, .vel = {}};
  if (massa > 0) { c.invMassa = 1 / massa; c.invInercia = 12 / (massa * (largura * largura + altura * altura)); }
  return c;                                      // massa zero: ninguém move
}
```

Massa inversa, cantos no mundo, velocidade em um ponto e tranco: tudo de [Corpos rígidos](/conceitos/corpos-rigidos-em-jogos) e [Rotação](/conceitos/rotacao-torque-e-inercia).

## Segundo arquivo: a batida

O [SAT](/conceitos/aabb-obb-e-o-teorema-do-eixo-separador) acha o lado de menor penetração, e o [recorte](/conceitos/pontos-de-contato-e-manifold) acha até dois pontos.

```cpp batida.h
#pragma once
#include <utility>
#include <vector>
#include "corpo.h"

struct Ponto { Vetor onde; float fundo, jn = 0, jt = 0; };
struct Batida { Corpo *a, *b; Vetor normal; std::vector<Ponto> pontos; };     // normal: de a para b

struct Lado { int qual; float vao; };            // o lado e a distância até o outro corpo
inline Vetor normalDo(const std::array<Vetor, 4>& p, int i) {
  Vetor d = p[size_t((i + 1) % 4)] - p[size_t(i)];
  return Vetor{d.y, -d.x} * (1 / std::hypot(d.x, d.y));
}
inline Lado maiorVao(const std::array<Vetor, 4>& p, const std::array<Vetor, 4>& q) {
  Lado melhor{0, -1e9f};
  for (int i = 0; i < 4; ++i) {
    float menor = 1e9f;
    for (Vetor v : q) menor = std::fmin(menor, escalar(v - p[size_t(i)], normalDo(p, i)));
    if (menor > melhor.vao) melhor = {i, menor};
  }
  return melhor;
}
inline Batida bater(Corpo& a, Corpo& b) {
  auto pa = a.cantos(), pb = b.cantos();
  Lado la = maiorVao(pa, pb), lb = maiorVao(pb, pa);
  if (la.vao > 0 || lb.vao > 0) return {&a, &b, {}, {}};     // há um vão: não se tocam
  const bool troca = lb.vao > la.vao + 0.002f;               // prefere sempre o mesmo lado, para não oscilar
  if (troca) { std::swap(pa, pb); la = lb; }
  const Vetor n = normalDo(pa, la.qual), v1 = pa[size_t(la.qual)], v2 = pa[size_t((la.qual + 1) % 4)];
  int oposto = 0;                                            // o lado do outro que mais encara este
  for (int i = 1; i < 4; ++i) if (escalar(normalDo(pb, i), n) < escalar(normalDo(pb, oposto), n)) oposto = i;
  Vetor p = pb[size_t(oposto)], q = pb[size_t((oposto + 1) % 4)];
  auto cortar = [&](Vetor dir, float limite) {               // joga fora o que passa da ponta
    float dp = escalar(p, dir) - limite, dq = escalar(q, dir) - limite;
    if (dp > 0) p = p + (q - p) * (dp / (dp - dq));
    else if (dq > 0) q = q + (p - q) * (dq / (dq - dp));
  };
  const Vetor t{-n.y, n.x};                                  // ao longo do lado de referência
  cortar(t, escalar(v2, t));
  cortar(t * -1, -escalar(v1, t));
  Batida r{&a, &b, troca ? n * -1 : n, {}};
  for (Vetor c : {p, q}) if (float f = escalar(v1 - c, n); f >= 0) r.pontos.push_back({c, f});
  return r;
}
```

## Terceiro arquivo: o mundo

```cpp mundo.h
#pragma once
#include <algorithm>
#include "batida.h"

struct Mundo {
  std::vector<Corpo> corpos;
  float atrito = 0.5f;
  void passo(float dt) { for (int i = 0; i < 4; ++i) subpasso(dt / 4); }
 private:
  void subpasso(float dt) {
    for (Corpo& c : corpos) if (c.invMassa > 0) c.vel.y -= 10 * dt;
    std::vector<Batida> batidas;
    for (size_t i = 0; i < corpos.size(); ++i)
      for (size_t j = i + 1; j < corpos.size(); ++j) {
        if (corpos[i].invMassa + corpos[j].invMassa == 0) continue;
        if (Batida b = bater(corpos[i], corpos[j]); !b.pontos.empty()) batidas.push_back(std::move(b));
      }
    for (int volta = 0; volta < 10; ++volta)
      for (Batida& b : batidas) for (Ponto& p : b.pontos) acertar(b, p, dt);
    for (Corpo& c : corpos) { c.pos = c.pos + c.vel * dt; c.angulo += c.giro * dt; }
  }

  void acertar(Batida& b, Ponto& p, float dt) const {
    const Vetor ra = p.onde - b.a->pos, rb = p.onde - b.b->pos, n = b.normal, t{-n.y, n.x};
    auto ao_longo = [&](Vetor d) { return escalar(b.b->velocidadeEm(rb) - b.a->velocidadeEm(ra), d); };
    auto peso = [&](Vetor d) {
      float ca = cruz(ra, d), cb = cruz(rb, d);
      return b.a->invMassa + b.b->invMassa + ca * ca * b.a->invInercia + cb * cb * b.b->invInercia;
    };
    auto aplicar = [&](Vetor j) { b.a->tranco(j * -1, ra); b.b->tranco(j, rb); };

    const float sair = std::min(0.1f / dt * std::max(0.0f, p.fundo - 0.005f), 2.0f);     // desfaz a penetração aos poucos
    float novo = std::max(0.0f, p.jn - (ao_longo(n) - sair) / peso(n));
    aplicar(n * (novo - p.jn));
    p.jn = novo;
    novo = std::clamp(p.jt - ao_longo(t) / peso(t), -atrito * p.jn, atrito * p.jn);      // atrito com teto
    aplicar(t * (novo - p.jt));
    p.jt = novo;
  }
};
```

## Testar

Quatro caixas empilhadas e uma quinta que cai torta ao lado. Depois, um projétil pesado contra a pilha. A função `mostrar`, que só desenha as caixas com números, ficou de fora para não esticar o texto:

```cpp main.cpp
#include <print>
#include "mundo.h"
#include "mostrar.h"

int main() {
  Mundo m;
  m.corpos.push_back(caixa({8, -0.5f}, 40, 1, 0));           // o chão
  for (int i = 0; i < 4; ++i) m.corpos.push_back(caixa({6, 0.55f + float(i) * 1.05f}, 1, 1, 1));
  m.corpos.push_back(caixa({10, 3}, 2, 0.6f, 1, 0.9f));
  for (int q = 0; q < 300; ++q) m.passo(1.0f / 60);
  mostrar(m, "depois de 5 segundos");
  std::println("topo da pilha: x={:.2f} y={:.2f} (o certo é 6.00 e 3.50)", m.corpos[4].pos.x, m.corpos[4].pos.y);

  m.corpos.push_back(caixa({1, 2}, 0.6f, 0.6f, 3));
  m.corpos.back().vel = {14, 1};
  for (int q = 0; q < 240; ++q) m.passo(1.0f / 60);
  mostrar(m, "depois do tiro");
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra main.cpp -o main && ./main
```

```text saída
depois de 5 segundos
                        4444                                        
                        4444                                        
                        3333                                        
                        3333                                        
                        2222                                        
                        2222                                        
                        1111            555555555                   
                        1111            555555555                   
  ==================================================================
topo da pilha: x=6.01 y=3.48 (o certo é 6.00 e 3.50)
depois do tiro
                        1111  4444     666      22222    33335555555
                        1111  4444     666      22222    33335555555
  ==================================================================
```

A pilha ficou de pé por cinco segundos e a tábua assentou deitada. Depois, o projétil (número 6) espalhou tudo.

## O que falta

| Para ter | Acrescente |
| --- | --- |
| Muitos corpos | [Broad phase](/conceitos/broad-phase-e-narrow-phase) no lugar dos dois laços |
| Pilhas de vinte | Partida a quente, guardando `jn` e `jt` entre passos |
| Bolas | Batida de círculo com caixa |

A versão completa, com tela e tudo isso, é um dos [projetos da trilha](/conceitos/projeto-motor-de-fisica-2d).

> [!atencao] Ajustar sem medir
>
> Diante de um tremor, não mude atrito, voltas e correção ao mesmo tempo. Imprima um número que diga se melhorou, como a altura do topo da pilha depois de 300 quadros, e mexa em **uma** coisa por vez.
