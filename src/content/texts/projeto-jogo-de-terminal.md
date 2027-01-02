> [!definicao]
>
> Neste projeto você faz um jogo completo **sem nenhuma biblioteca**: só texto no terminal. O Faísca está preso em um galpão com aspiradores que andam um passo na direção dele a cada turno. Ele não tem arma. Ganha fazendo **um aspirador bater no outro**.

> [!analogia] O pega-pega dos patins
>
> No rinque, duas crianças de patins vêm atrás de você, uma por cada lado da pista. Elas são teimosas e **não sabem desviar**. Você não corre mais que elas: dá a volta até ficar bem na frente das duas. Cada uma vai em linha reta até você, e as duas se trombam no meio. O jogo inteiro é escolher o lugar certo para estar.

```animacao
pega-pega-de-patins-cpp
```

## O plano

A ideia vem de *Robots*, um jogo de texto dos computadores Unix dos anos 80. As regras:

- Você anda uma casa, em oito direções, ou espera. Depois, cada aspirador anda uma casa na sua direção.
- Dois na mesma casa viram sucata. Quem entra na sucata também. Um aspirador na sua casa é o fim.
- Galpão limpo, vem outra onda, maior.

O `t` teletransporta para um lugar sorteado. Salva a vida, ou não.

## As regras, sem tela

Este arquivo não imprime nada e não lê o teclado. Por isso dá para testá-lo:

```cpp galpao.h
#pragma once
#include <algorithm>
#include <cstdlib>
#include <random>
#include <string>
#include <vector>

struct Casa { int x = 0, y = 0; bool operator==(const Casa&) const = default; };

struct Galpao {
  static constexpr int largura = 32, altura = 8;
  Casa faisca{largura / 2, altura / 2};
  std::vector<Casa> aspiradores, sucata;
  int onda = 0, pontos = 0, teletransportes = 2;
  bool vivo = true;
  std::mt19937 sorte;

  explicit Galpao(unsigned semente) : sorte(semente) { novaOnda(); }
  Casa qualquer() { return {int(sorte() % largura), int(sorte() % altura)}; }
  void novaOnda() {
    ++onda;
    ++teletransportes;
    sucata.clear();
    while (int(aspiradores.size()) < 3 + 2 * onda) {
      const Casa c = qualquer();                        // longe do Faísca, e sem repetir casa
      if (std::abs(c.x - faisca.x) > 4 && !std::ranges::contains(aspiradores, c)) aspiradores.push_back(c);
    }
  }
  bool jogar(char tecla) {                              // falso: jogada inválida, o turno não passa
    const std::string teclas = "qwea.dzxc";             // o bloco de teclas desenha as nove direções
    const auto i = teclas.find(tecla);
    if (!vivo || (i == std::string::npos && (tecla != 't' || teletransportes == 0))) return false;
    Casa nova{faisca.x + int(i % 3) - 1, faisca.y + int(i / 3) - 1};
    if (tecla == 't') { --teletransportes; nova = qualquer(); }
    const bool dentro = nova.x >= 0 && nova.x < largura && nova.y >= 0 && nova.y < altura;
    if (!dentro || std::ranges::contains(sucata, nova)) return false;
    faisca = nova;
    moverAspiradores();
    return true;
  }
private:
  void moverAspiradores() {
    for (Casa& a : aspiradores) {
      a.x += (faisca.x > a.x) - (faisca.x < a.x);       // um passo na direção dele
      a.y += (faisca.y > a.y) - (faisca.y < a.y);
    }
    std::vector<Casa> inteiros;
    for (const Casa& a : aspiradores) {
      const bool bateu = std::ranges::count(aspiradores, a) > 1 || std::ranges::contains(sucata, a);
      if (!bateu) { inteiros.push_back(a); continue; }
      pontos += 10;
      if (!std::ranges::contains(sucata, a)) sucata.push_back(a);
    }
    aspiradores = inteiros;
    vivo = !std::ranges::contains(aspiradores, faisca) && !std::ranges::contains(sucata, faisca);
    if (vivo && aspiradores.empty()) novaOnda();
  }
};
```

Três detalhes que valem reler:

- **As teclas desenham as direções.** No texto `"qwea.dzxc"`, a posição dividida por 3 dá a linha, e o resto dá a coluna. Nove teclas, uma conta, nenhum `switch`.
- **Todos andam, e só depois se confere quem bateu.** Conferir no meio do laço faria o primeiro da lista escapar de uma batida que o segundo sofreria.
- **`jogar` devolve falso** quando a jogada não vale. Bater na parede por engano não custa a vida.

## A tela

Desenhar é copiar o estado para uma grade de letras e imprimir:

```cpp main.cpp
#include <iostream>
#include <print>
#include "galpao.h"

void mostrar(const Galpao& g) {
  std::vector<std::string> tela(Galpao::altura, std::string(Galpao::largura, '.'));
  auto por = [&](Casa c, char letra) { tela[std::size_t(c.y)][std::size_t(c.x)] = letra; };
  for (Casa c : g.sucata) por(c, '#');
  for (Casa c : g.aspiradores) por(c, 'A');
  por(g.faisca, g.vivo ? 'F' : 'X');
  std::println("onda {}   pontos {}   teletransportes {}", g.onda, g.pontos, g.teletransportes);
  for (const auto& linha : tela) std::println("{}", linha);
}

int main(int quantos, char** args) {
  Galpao g(quantos > 1 ? unsigned(std::stoul(args[1])) : std::random_device{}());
  mostrar(g);
  for (char tecla; g.vivo && std::cin >> tecla;) {       // digite a tecla e Enter
    if (!g.jogar(tecla)) std::println("não dá para ir por aí");
    mostrar(g);
  }
  if (!g.vivo) std::println("pegaram você na onda {}, com {} pontos", g.onda, g.pontos);
}
```

Para jogar, compile e rode `./galpao`. O número depois do nome é a semente. Com ele, o galpão sai sempre igual, e as jogadas podem vir prontas de um `echo`. Estas são as duas últimas telas de uma partida de dez jogadas:

```bash
g++ -std=c++23 -Wall -Wextra main.cpp -o galpao
echo cxqzaqzwqz | ./galpao 8 | tail -18
```

```text saída
onda 1   pontos 40   teletransportes 3
................................
................................
................................
................................
...........FA...................
...........#....................
................................
................................
onda 2   pontos 50   teletransportes 4
................................
........................A.......
................................
..A..............A..............
...................A............
..........F....A.....A..........
..................A.............
................................
```

Na tela de cima sobrava um aspirador, encostado no Faísca. Ele desceu na diagonal e deixou a **sucata no meio**. O aspirador foi reto, bateu nela, e chegou a segunda onda.

## O teste

As regras têm casos que raramente aparecem jogando. Monte o galpão à mão e confira:

```cpp teste.cpp
#include <cassert>
#include <print>
#include "galpao.h"

Galpao montar(Casa faisca, std::vector<Casa> aspiradores) {
  Galpao g(1);
  g.faisca = faisca, g.aspiradores = aspiradores;
  return g;
}

int main() {
  Galpao a = montar({10, 5}, {{4, 4}, {4, 6}, {0, 5}});       // dois na frente, um atrás deles
  for (int i = 1; i <= 5; ++i) {
    a.jogar('.');
    std::println("turno {}: aspiradores {}, sucata {}, pontos {}", i, a.aspiradores.size(), a.sucata.size(), a.pontos);
  }
  assert(a.vivo && a.onda == 2);

  Galpao b = montar({0, 0}, {{9, 9}});
  assert(!b.jogar('q') && b.aspiradores[0] == (Casa{9, 9})); // parede: o turno não passou

  Galpao c = montar({5, 5}, {{7, 5}});
  c.jogar('d');                                              // andou para cima do perigo
  assert(!c.vivo && !c.jogar('a'));                          // e morto não joga
}
```

O resultado:

```text saída
turno 1: aspiradores 1, sucata 1, pontos 20
turno 2: aspiradores 1, sucata 1, pontos 20
turno 3: aspiradores 1, sucata 1, pontos 20
turno 4: aspiradores 1, sucata 1, pontos 20
turno 5: aspiradores 7, sucata 0, pontos 30
```

O Faísca nem saiu do lugar. Os dois da frente se trombaram no primeiro turno, e o de trás entrou na sucata deles quatro turnos depois.

Para limpar a tela a cada turno, imprima `"\033[2J\033[H"` antes de desenhar: é uma ordem que os terminais atuais entendem. Ler a tecla sem Enter depende do sistema (`termios` no Linux e no macOS, `_getch` no Windows), e por isso vai para a [camada de plataforma](/conceitos/camada-de-abstracao-de-plataforma).

## Um desafio

Escreva um robô que joga: a cada turno ele testa as nove jogadas em uma **cópia** do galpão e escolhe a que deixa mais sucata. Como o jogo é uma struct, copiar é `Galpao copia = g;`. É o começo de toda inteligência de jogo de tabuleiro, e continua em [Minimax](/conceitos/minimax-e-poda-alfa-beta).

> [!atencao] Imprimir dentro da regra
>
> Um `std::println("bateu!")` em `moverAspiradores` parece inocente. No dia em que o robô testar nove jogadas por turno, a tela enche de batidas que não aconteceram. A regra **muda** o estado. Quem conta o que mudou é a tela.
