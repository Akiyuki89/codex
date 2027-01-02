> [!definicao]
>
> Este projeto junta o módulo de rede: **servidor com autoridade**, previsão no cliente e interpolação. É a [prática de dois jogadores](/conceitos/pratica-dois-jogadores-na-mesma-sala) crescida: até oito pessoas, entrando e saindo a qualquer hora, com uma janela de verdade.

> [!analogia] A queimada com juiz
>
> Na quadra, todo mundo grita "peguei!" ao mesmo tempo. Quem resolve é o **juiz**: ele ouve, decide e canta o placar. Você já sai correndo antes de ele falar, porque conhece a regra e quase sempre acerta. Se errou, volta. E gritar dez vezes **não vale dez pontos**.

```animacao
queimada-com-juiz-cpp
```

Trinta vezes por segundo, o cliente manda um pedido numerado e **já anda**, com a mesma regra do servidor. O servidor aplica um pedido de cada um e devolve uma foto: "apliquei até o seu 41". O cliente parte da foto e refaz os pedidos depois do 41.

## O que os dois lados dividem

Copie `bytes.h` da prática: é quem escreve e lê números em uma lista de bytes. A [ENet](/conceitos/bibliotecas-enet-gamenetworkingsockets-e-steam) leva os bytes. E `mover` é a função que cliente e servidor usam.

```cpp comum.h
#pragma once
#include <enet/enet.h>
#include <algorithm>
#include <array>
#include <cmath>
#include <memory>
#include <optional>
#include "bytes.h"
enum Lado : std::uint32_t { Esquerda = 1, Direita = 2, Cima = 4, Baixo = 8 };
struct Lugar { float x = 160, y = 100; };
struct Robo { std::uint32_t presente = 0, pontos = 0; Lugar em; };
struct Pedido { std::uint32_t numero = 0, lados = 0; void campos(auto& f) { f(numero), f(lados); } };
struct Foto {
  std::uint32_t passo = 0, aplicado = 0, voce = 0;           // aplicado: o seu último pedido que já valeu
  std::array<Robo, 8> robos;
  std::array<Lugar, 4> baterias;
  void campos(auto& f) {
    f(passo), f(aplicado), f(voce);
    for (Lugar& b : baterias) f(b.x), f(b.y);
    for (Robo& r : robos) f(r.presente), f(r.pontos), f(r.em.x), f(r.em.y);
  }
};
inline void mover(Robo& r, std::uint32_t lados) {            // só quatro bits contam: não há pedido impossível
  const int dx = bool(lados & Direita) - bool(lados & Esquerda), dy = bool(lados & Baixo) - bool(lados & Cima);
  const float k = dx && dy ? 2.12f : 3;                      // por passo; na diagonal, o mesmo total
  r.em = {std::clamp(r.em.x + float(dx) * k, 8.0f, 312.0f), std::clamp(r.em.y + float(dy) * k, 8.0f, 192.0f)};
}
struct Grava { Escritor e; void operator()(std::uint32_t& v) { e.numero(v); } void operator()(float& v) { e.real(v); } };
struct Le { Leitor l; void operator()(std::uint32_t& v) { v = l.numero<std::uint32_t>(); } void operator()(float& v) { v = l.real(); } };
template <class M> std::vector<std::uint8_t> escrever(M m) { Grava g; m.campos(g); return g.e.bytes; }
template <class M> std::optional<M> ler(std::span<const std::uint8_t> b) {
  Le le{Leitor(b)}; M m; m.campos(le);
  return le.l.terminouBem() ? std::optional(m) : std::nullopt;                  // faltou ou sobrou byte: não vale
}
struct Fecha { void operator()(ENetHost* h) const { enet_host_destroy(h); enet_deinitialize(); } };
using Ponta = std::unique_ptr<ENetHost, Fecha>;
inline ENetAddress aqui() { ENetAddress e{}; enet_address_set_host_ip(&e, "127.0.0.1"); e.port = 7777; return e; }     // só esta máquina
inline Ponta abrir(const ENetAddress* onde, std::size_t vagas) { enet_initialize(); return Ponta(enet_host_create(onde, vagas, 1, 0, 0)); }
inline void enviar(ENetPeer* para, const std::vector<std::uint8_t>& b) {        // sem garantia: o próximo corrige
  ENetPacket* p = enet_packet_create(b.data(), b.size(), 0);
  if (enet_peer_send(para, 0, p) < 0) enet_packet_destroy(p);
}
inline std::span<const std::uint8_t> bytesDe(const ENetEvent& e) { return {e.packet->data, e.packet->dataLength}; }
```

O servidor tem oito vagas, uma por conexão:

```cpp servidor.cpp
#include <chrono>
#include <deque>
#include <print>
#include <random>
#include <thread>
#include "comum.h"
struct Ligado { ENetPeer* par = nullptr; std::deque<Pedido> fila; std::uint32_t recebido = 0, aplicado = 0; };
int main(int n, char** textos) {
  const int segundos = n > 1 ? std::stoi(textos[1]) : 3600;
  const ENetAddress onde = aqui();
  const Ponta porta = abrir(&onde, 8);                       // o nono é recusado pela ENet
  if (!porta) { std::println("a porta 7777 está ocupada"); return 1; }
  std::array<Ligado, 8> gente; Foto foto;
  std::minstd_rand sorte{7};
  auto sortear = [&] { return Lugar{float(10 + sorte() % 300), float(10 + sorte() % 180)}; };
  for (Lugar& b : foto.baterias) b = sortear();
  auto hora = std::chrono::steady_clock::now();
  for (int p = 1; p <= segundos * 30; ++p) {
    for (ENetEvent e; enet_host_service(porta.get(), &e, 0) > 0;) {
      const auto vaga = std::size_t(e.peer - porta->peers);  // a ENet numera as conexões de 0 a 7
      if (e.type == ENET_EVENT_TYPE_CONNECT) gente[vaga].par = e.peer, foto.robos[vaga].presente = 1;
      if (e.type == ENET_EVENT_TYPE_DISCONNECT) gente[vaga] = {}, foto.robos[vaga] = {};
      if (e.type != ENET_EVENT_TYPE_RECEIVE) { std::println("vaga {}: {}", vaga, gente[vaga].par ? "entrou" : "saiu"); continue; }
      if (const auto m = ler<Pedido>(bytesDe(e)); m && m->numero > gente[vaga].recebido && gente[vaga].fila.size() < 6)
        gente[vaga].recebido = m->numero, gente[vaga].fila.push_back(*m);
      enet_packet_destroy(e.packet);
    }
    for (std::size_t i = 0; i < 8; ++i) {
      if (!gente[i].par) continue;
      Robo& r = foto.robos[i];
      if (auto& fila = gente[i].fila; !fila.empty())         // um pedido por passo, e acabou
        mover(r, fila.front().lados), gente[i].aplicado = fila.front().numero, fila.pop_front();
      for (Lugar& b : foto.baterias) if (std::hypot(b.x - r.em.x, b.y - r.em.y) < 12) ++r.pontos, b = sortear();
      foto.passo = std::uint32_t(p), foto.aplicado = gente[i].aplicado, foto.voce = std::uint32_t(i);
      if (p % 2 == 0) enviar(gente[i].par, escrever(foto));  // 15 fotos por segundo
    }
    std::this_thread::sleep_until(hora += std::chrono::microseconds(33'333));
  }
}
```

O cliente não conhece janela nem teclado. Assim serve ao robô de teste e ao jogo:

```cpp cliente.h
#pragma once
#include <deque>
#include <utility>
#include "comum.h"
class Cliente {
  Ponta ponta = abrir(nullptr, 1);
  ENetPeer* servidor; std::uint32_t numero = 0;
  std::deque<Pedido> esperando;                              // pedidos que o servidor ainda não aplicou
 public:
  Foto antes, agora; Robo eu;                                // eu: já na frente do servidor
  float correcao = 0, quanto = 0;
  Cliente() { const ENetAddress a = aqui(); servidor = enet_host_connect(ponta.get(), &a, 1, 0); }
  ~Cliente() { enet_peer_disconnect_now(servidor, 0); }
  void passo(std::uint32_t lados) {                          // trinta vezes por segundo
    for (ENetEvent e; enet_host_service(ponta.get(), &e, 0) > 0;) {
      if (e.type != ENET_EVENT_TYPE_RECEIVE) continue;
      const auto f = ler<Foto>(bytesDe(e));
      enet_packet_destroy(e.packet);
      if (!f || f->passo <= agora.passo || f->voce > 7) continue;
      antes = std::exchange(agora, *f);
      Robo certo = agora.robos[agora.voce];
      std::erase_if(esperando, [&](const Pedido& p) { return p.numero <= agora.aplicado; });
      for (const Pedido& p : esperando) mover(certo, p.lados);                  // refaz o que falta
      if (antes.passo) correcao = std::max(correcao, std::hypot(certo.em.x - eu.em.x, certo.em.y - eu.em.y));
      eu = certo, quanto = 0;
    }
    if (!agora.passo) return;                                // ainda não entrou
    esperando.push_back({++numero, lados}), quanto = std::min(1.0f, quanto + 0.5f);
    mover(eu, lados);                                        // não espera resposta
    enviar(servidor, escrever(esperando.back()));
  }
  Lugar outro(std::size_t i) const {                         // desliza entre as duas últimas fotos
    const Lugar a = antes.robos[i].em, b = agora.robos[i].em;
    return {std::lerp(a.x, b.x, quanto), std::lerp(a.y, b.y, quanto)};
  }
};
```

```cpp robo.cpp
#include <chrono>
#include <print>
#include <thread>
#include "cliente.h"
int main(int n, char** textos) {
  Cliente c;
  for (int p = 0; p < 300; ++p) {
    for (int v = 0; v < (n > 1 ? std::stoi(textos[1]) : 1); ++v) {                       // pedidos por passo
      const Lugar eu = c.eu.em, b = *std::ranges::min_element(c.agora.baterias, {}, [&](Lugar x) { return std::hypot(x.x - eu.x, x.y - eu.y); });
      c.passo((b.x < eu.x - 3 ? Esquerda : b.x > eu.x + 3 ? Direita : 0u) | (b.y < eu.y - 3 ? Cima : b.y > eu.y + 3 ? Baixo : 0u));
    }
    std::this_thread::sleep_for(std::chrono::milliseconds(33));
  }
  std::println("vaga {}: {} pontos, maior correção {:.1f}", c.agora.voce, c.agora.robos[c.agora.voce].pontos, c.correcao);
}
```

Três robôs jogam dez segundos. O último é um apressado, que manda cinco pedidos por passo:

```text saída
vaga 1: 5 pontos, maior correção 0.0
vaga 0: 7 pontos, maior correção 0.0
vaga 2: 1 pontos, maior correção 24.0
```

Os dois primeiros andam antes da resposta e **nunca** foram corrigidos. O apressado teve os pedidos a mais jogados fora: a tela dele mentia, o servidor o puxava de volta, e ele não correu mais que os outros. Falta a janela. Ligue com `-lraylib -lenet`, e suba o servidor antes:

```cpp janela.cpp
#include <chrono>
#include <raylib.h>
#include "cliente.h"
int main() {
  InitWindow(320, 200, "Bateria é minha"), SetTargetFPS(60);
  Cliente c;
  for (auto hora = std::chrono::steady_clock::now(); !WindowShouldClose();) {
    while (std::chrono::steady_clock::now() >= hora) {            // a rede tem o seu ritmo, qualquer que seja a tela
      c.passo((IsKeyDown(KEY_LEFT) ? Esquerda : 0u) | (IsKeyDown(KEY_RIGHT) ? Direita : 0u) | (IsKeyDown(KEY_UP) ? Cima : 0u) | (IsKeyDown(KEY_DOWN) ? Baixo : 0u));
      hora += std::chrono::microseconds(33'333);
    }
    BeginDrawing(), ClearBackground(BLACK);
    for (Lugar b : c.agora.baterias) DrawRectangleV({b.x - 3, b.y - 5}, {6, 10}, GREEN);
    for (std::size_t i = 0; i < 8; ++i) {
      if (!c.agora.robos[i].presente) continue;
      const Lugar l = i == c.agora.voce ? c.eu.em : c.outro(i);
      DrawRectangleV({l.x - 8, l.y - 8}, {16, 16}, i == c.agora.voce ? YELLOW : SKYBLUE);
      DrawText(TextFormat("%i", int(c.agora.robos[i].pontos)), int(l.x) - 4, int(l.y) - 20, 10, WHITE);
    }
    EndDrawing();
  }
  CloseWindow();
}
```

Ela rodou aqui sem monitor, com robôs ligados ao servidor: eles andam e pontuam na tela. Jogar com a mão no teclado fica com você.

> [!atencao] Aberto para o mundo
>
> O servidor escuta em 127.0.0.1, que só esta máquina alcança. Abrir para a internet pede senha de entrada, limite de conexões por endereço, criptografia e um [servidor dedicado](/conceitos/servidores-dedicados-na-nuvem). Jogue primeiro na rede de casa, com gente conhecida.
