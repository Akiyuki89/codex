> [!definicao]
>
> Nesta prática, dois robôs Faísca disputam baterias na mesma sala, cada um em um **programa diferente**, conversando por UDP com um servidor que manda em tudo. Ganha quem pegar três.

> [!analogia] Batalha naval pelo telefone
>
> Duas crianças jogam por telefone, e a avó, na linha, cuida do **tabuleiro verdadeiro**. Cada criança só diz a jogada. A avó marca, confere e anuncia como ficou. As duas têm uma folha para desenhar o que ouviram, mas, se houver dúvida, vale o tabuleiro da avó.

```animacao
batalha-naval-por-telefone-cpp
```

## As peças

São sete arquivos. Dois você já tem: `rede.h`, de [Sockets em C++](/conceitos/sockets-em-cpp), e `bytes.h`, de [Mensagens, pacotes e serialização](/conceitos/mensagens-pacotes-e-serializacao-de-rede). O terceiro é a regra, que não sabe que existe rede:

```cpp jogo.h
#pragma once
#include <algorithm>
#include <array>

struct Direcao { int dx = 0, dy = 0; };
struct Robo { int x = 0, y = 0, baterias = 0; };
struct Jogo {
  static constexpr int largura = 24, altura = 7, paraGanhar = 3;
  std::array<Robo, 2> robos{{{2, 2}, {21, 5}}};
  int bx = 11, by = 3, pegas = 0;
  void passo(const std::array<Direcao, 2>& d) {
    static constexpr std::array<std::array<int, 2>, 5> lugares{{{11, 3}, {20, 1}, {3, 6}, {12, 0}, {17, 6}}};
    for (std::size_t i = 0; i < 2; ++i) {
      Robo& r = robos[i];
      r.x = std::clamp(r.x + std::clamp(d[i].dx, -1, 1), 0, largura - 1);     // no máximo uma casa
      r.y = std::clamp(r.y + std::clamp(d[i].dy, -1, 1), 0, altura - 1);
      if (r.x != bx || r.y != by) continue;
      ++r.baterias;
      const auto& novo = lugares[std::size_t(++pegas) % lugares.size()];
      bx = novo[0], by = novo[1];
    }
  }
  int vencedor() const { return robos[0].baterias >= paraGanhar ? 1 : robos[1].baterias >= paraGanhar ? 2 : 0; }
};
```

## As duas mensagens

Cada mensagem lista os campos **uma vez só**, com o maior valor aceito. A mesma lista serve para gravar e para ler, então as duas pontas nunca saem de ordem:

```cpp protocolo.h
#pragma once
#include <optional>
#include <string>
#include "bytes.h"
#include "jogo.h"

struct Entrada {                                         // cliente -> servidor
  static constexpr std::uint8_t tipo = 1;
  std::uint32_t numero = 0;
  int dx = 1, dy = 1;                                    // 0, 1, 2: para trás, parado, para a frente
  template <class F> void campos(F& f) { f(numero); f(dx, 2); f(dy, 2); }
};
struct Foto {                                            // servidor -> cliente
  static constexpr std::uint8_t tipo = 2;
  std::uint32_t passo = 0;
  int voce = 0;                                          // 0 ou 1
  Jogo jogo{};
  template <class F> void campos(F& f) {
    f(passo); f(voce, 1); f(jogo.bx, Jogo::largura - 1); f(jogo.by, Jogo::altura - 1);
    for (Robo& r : jogo.robos) { f(r.x, Jogo::largura - 1); f(r.y, Jogo::altura - 1); f(r.baterias, Jogo::paraGanhar); }
  }
};
struct Grava {
  Escritor e{};
  void operator()(std::uint32_t& v) { e.numero(v); }
  void operator()(int& v, int) { e.numero(std::uint8_t(v)); }
};
struct Le {
  Leitor l; bool bom = true;
  void operator()(std::uint32_t& v) { v = l.numero<std::uint32_t>(); }
  void operator()(int& v, int maior) { v = l.numero<std::uint8_t>(); bom = bom && v <= maior; }
};
template <class M> std::string escrever(M m) {
  Grava g;
  g.e.numero(M::tipo), m.campos(g);
  return {g.e.bytes.begin(), g.e.bytes.end()};
}
template <class M> std::optional<M> ler(const std::string& s) {
  Le le{Leitor({reinterpret_cast<const std::uint8_t*>(s.data()), s.size()})};
  M m;
  if (le.l.numero<std::uint8_t>() != M::tipo) return std::nullopt;
  m.campos(le);
  return le.bom && le.l.terminouBem() ? std::optional(m) : std::nullopt;
}
```

## O servidor

```cpp servidor.cpp
#include <chrono>
#include <cstdio>
#include <print>
#include <thread>
#include <vector>
#include "protocolo.h"
#include "rede.h"

struct Cliente { Endereco onde; Entrada ultima; int silencio = 0; };
int main() {
  SoqueteUdp soquete;
  std::println("porta {}", soquete.porta());
  std::fflush(stdout);
  std::vector<Cliente> clientes; Jogo jogo;
  auto hora = std::chrono::steady_clock::now();
  for (std::uint32_t passo = 1; passo < 1200; ++passo) {
    while (auto r = soquete.receber(false)) {
      const auto m = ler<Entrada>(r->dados);
      if (!m) continue;                                                   // não entendi: ignoro
      auto quem = std::ranges::find_if(clientes, [&](const Cliente& c) { return c.onde.sin_port == r->de.sin_port && c.onde.sin_addr.s_addr == r->de.sin_addr.s_addr; });
      if (quem == clientes.end()) {
        if (clientes.size() == 2) continue;                               // sala cheia
        clientes.push_back({r->de, *m});
        std::println("entrou o jogador {}", clientes.size());
      } else if (m->numero > quem->ultima.numero) {                       // atrasada não vale
        quem->ultima = *m, quem->silencio = 0;
      }
    }
    if (clientes.size() == 2) {
      const int antes = jogo.pegas;
      auto direcao = [&](int i) { const Entrada& e = clientes[std::size_t(i)].ultima; return Direcao{e.dx - 1, e.dy - 1}; };
      jogo.passo({direcao(0), direcao(1)});
      if (jogo.pegas != antes) std::println("placar {} x {}", jogo.robos[0].baterias, jogo.robos[1].baterias);
      const bool sumiu = ++clientes[0].silencio > 50 || ++clientes[1].silencio > 50;
      const int copias = jogo.vencedor() ? 5 : 1;                         // a última foto não pode se perder
      for (int v = 0; v < 2; ++v)
        for (int c = 0; c < copias; ++c) soquete.enviar(clientes[std::size_t(v)].onde, escrever(Foto{passo, v, jogo}));
      if (jogo.vencedor() || sumiu) break;
    }
    std::this_thread::sleep_until(hora += std::chrono::milliseconds(50)); // 20 passos por segundo
  }
  std::println("fim: {}", jogo.vencedor() ? "venceu o jogador " + std::to_string(jogo.vencedor()) : "sem vencedor");
}
```

## O cliente

Aqui quem decide é um robô, que corre para a bateria. Em um jogo com janela, `decidir` leria o [teclado](/conceitos/ler-teclado-mouse-e-controle). A função `desenhar`, em `tela.h`, só imprime a sala em letras e ficou de fora para não esticar o texto. Escreva a sua, ou use a raylib.

```cpp cliente.cpp
#include <chrono>
#include <print>
#include <thread>
#include "protocolo.h"
#include "rede.h"
#include "tela.h"

Entrada decidir(const Foto& f, std::uint32_t numero) {
  const Robo& eu = f.jogo.robos[std::size_t(f.voce)];
  auto rumo = [](int de, int ate) { return 1 + (de < ate) - (de > ate); };
  return eu.x != f.jogo.bx ? Entrada{numero, rumo(eu.x, f.jogo.bx), 1} : Entrada{numero, 1, rumo(eu.y, f.jogo.by)};
}
int main(int quantos, char** textos) {
  if (quantos < 2) { std::println("uso: ./cliente PORTA"); return 1; }
  const Endereco servidor = nestaMaquina(std::uint16_t(std::stoi(textos[1])));
  SoqueteUdp soquete;
  Foto atual; std::uint32_t numero = 0;
  for (int silencio = 0; silencio < 100 && !atual.jogo.vencedor(); ++silencio) {
    while (auto r = soquete.receber(false))
      if (auto f = ler<Foto>(r->dados); f && f->passo > atual.passo) { atual = *f; silencio = 0; }
    soquete.enviar(servidor, escrever(atual.passo ? decidir(atual, ++numero) : Entrada{++numero, 1, 1}));
    std::this_thread::sleep_for(std::chrono::milliseconds(25));
  }
  desenhar(atual);
}
```

Em três terminais: o servidor, e um cliente em cada um dos outros, com a porta que apareceu.

```bash
g++ -std=c++23 -O2 -Wall -Wextra servidor.cpp -o servidor
g++ -std=c++23 -O2 -Wall -Wextra cliente.cpp -o cliente
./servidor
```

```text saída
porta 56208
entrou o jogador 1
entrou o jogador 2
placar 1 x 0
placar 2 x 0
placar 2 x 1
placar 3 x 1
fim: venceu o jogador 1
tela do jogador 1: tela do jogador 2:
  ............1...........   ............1...........
  ........................   ........................
  ............2...........   ............2...........
  ........................   ........................
  ........................   ........................
  ........................   ........................
  .................*......   .................*......
```

As duas telas, lado a lado, mostram a última foto do servidor. Nenhum cliente sabe mover um robô: eles só pediram.

Como próximos passos, ligue a [rede ruim](/conceitos/simular-rede-ruim-em-jogos) entre eles e veja o que incomoda. Depois acrescente, nesta ordem: [predição](/conceitos/predicao-no-cliente-e-reconciliacao), [interpolação](/conceitos/interpolacao-de-entidades-em-jogos) e um bilhete para [reconectar](/conceitos/migracao-de-anfitriao-e-reconexao). A versão com janela e mais jogadores é um dos [projetos da trilha](/conceitos/projeto-jogo-multiplayer-com-servidor).

> [!atencao] Só nesta máquina
>
> O `rede.h` abre a porta em 127.0.0.1, e ninguém de fora alcança o jogo. Antes de abrir para a internet, releia [Proteção contra trapaça](/conceitos/protecao-contra-trapaca-no-servidor) e ponha limite de mensagens por endereço.
