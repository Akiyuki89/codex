> [!definicao]
>
> **Refatorar** é melhorar a **forma** do código sem mudar o que ele **faz**. Nesta prática, pegamos um jogo de pouco mais de trinta linhas em que quase tudo está em uma função, com nomes de uma letra, e chegamos a um desenho em que um inimigo novo custa uma linha.

> [!analogia] A gaveta da bagunça
>
> Toda casa tem aquela gaveta com pilha, elástico, chave e um parafuso misterioso. Quem esvazia tudo no chão de uma vez acaba com **a casa inteira** bagunçada, e desiste às dez da noite. Quem tira **uma coisa por dia** e dá a ela um lugar termina em duas semanas, e a gaveta **funcionou o tempo todo**. Antes de começar, tire uma foto: se sumir algo, você sabe.

```animacao
gaveta-da-bagunca-cpp
```

## O jogo como está

```cpp antes.cpp
#include <cstdio>

int x = 1, y = 1, v = 3, p = 0, t = 0, n = 2;
int ix[10] = {9, 5}, iy[10] = {1, 3}, it[10] = {1, 2};
char m[5][13] = {"############", "#..+.......#", "#..##..+...#", "#.......+..#", "############"};

void f(char c) {
  int a = x, b = y;
  if (c == 'd') a++;
  if (c == 'a') a--;
  if (c == 's') b++;
  if (c == 'w') b--;
  if (m[b][a] != '#') { x = a; y = b; }
  if (m[y][x] == '+') { p += 10; m[y][x] = '.'; printf("plim\n"); }
  for (int i = 0; i < n; i++) {
    if (it[i] == 1 && t % 2 == 0) { int d = x > ix[i] ? 1 : x < ix[i] ? -1 : 0; if (m[iy[i]][ix[i] + d] != '#') ix[i] += d; }
    if (it[i] == 2) { int d = y > iy[i] ? 1 : y < iy[i] ? -1 : 0; if (m[iy[i] + d][ix[i]] != '#') iy[i] += d; }
    if (ix[i] == x && iy[i] == y) { if (it[i] == 1) v -= 1; if (it[i] == 2) v -= 2; printf("ai\n"); x = 1; y = 1; }
  }
  t++;
  for (int j = 0; j < 5; j++) {
    for (int i = 0; i < 12; i++) {
      char l = m[j][i];
      for (int k = 0; k < n; k++) if (ix[k] == i && iy[k] == j) l = it[k] == 1 ? 'A' : 'D';
      if (x == i && y == j) l = 'F';
      putchar(l);
    }
    putchar('\n');
  }
  printf("vida %d pontos %d\n", v, p);
}

int main() { for (int c; (c = getchar()) != EOF;) if (c != '\n' && v > 0) f(c); }
```

Funciona, e as pessoas jogam. O problema aparece no pedido seguinte: "quero um gato". Será preciso mexer em **quatro** lugares, todos no meio de outras coisas.

## Passo 1: a foto

Sem entender tudo, dá para gravar o que o programa faz. Uma partida com teclas fixas, e a saída vai para um arquivo:

```bash
echo "ddddddsssaaddwwddssaawdsdsa" > teclas.txt
g++ -std=c++23 antes.cpp -o antes && ./antes < teclas.txt > foto.txt
wc -l < foto.txt; grep -c plim foto.txt; grep -c ai foto.txt; tail -6 foto.txt
```

```text saída
81
1
2
############
#F.A.D.....#
#..##..+...#
#.......+..#
############
vida 0 pontos 10
```

O nome disso é **teste de caracterização**: ele não diz que o jogo está certo, e sim que **não mudou**. Confira se a partida passa por tudo. Esta bateu na parede, pegou uma bateria e apanhou duas vezes, uma de cada inimigo, até a vida acabar no turno 13. O que a foto não mostra, ela não protege: com uma vida mais longa, valeria gravar outras partidas.

## Passo 2: juntar o que anda junto

As globais viram uma `struct`, e os nomes de uma letra viram palavras. As regras ainda são as mesmas, no mesmo lugar. Compile e **compare com a foto**. Em seguida, separe três assuntos que dividem a função: **regras**, **desenho** e **som**. Compare outra vez.

## Passo 3: o tipo vira dado

O número guardado em `it` é consultado cinco vezes. Cada uma pergunta algo sobre a **espécie**. É um [Type Object](/conceitos/type-object-tipos-criados-por-dados-em-cpp) esperando para nascer. O resultado dos três passos:

```cpp regras.h
#pragma once
#include <string>
#include <vector>

struct Casa { int x, y; bool operator==(const Casa&) const = default; };
struct Tipo { char letra; int dano, cadencia; bool andaDeLado; };
struct Inimigo { const Tipo* tipo; Casa pos; };
enum class Aviso { Pegou, Apanhou };

inline constexpr Tipo aspirador{'A', 1, 2, true};
inline constexpr Tipo drone{'D', 2, 1, false};

struct Jogo {
  std::vector<std::string> mapa{"############", "#..+.......#", "#..##..+...#", "#.......+..#", "############"};
  Casa faisca{1, 1};
  int vida = 3, pontos = 0, turno = 0;
  std::vector<Inimigo> inimigos{{&aspirador, {9, 1}}, {&drone, {5, 3}}};

  char& em(Casa c) { return mapa[c.y][c.x]; }
  bool livre(Casa c) { return em(c) != '#'; }
};

inline int lado(int de, int ate) { return (ate > de) - (ate < de); }

inline void andarInimigo(Jogo& j, Inimigo& i) {
  if (j.turno % i.tipo->cadencia != 0) return;
  Casa nova = i.pos;
  if (i.tipo->andaDeLado) nova.x += lado(i.pos.x, j.faisca.x);
  else nova.y += lado(i.pos.y, j.faisca.y);
  if (j.livre(nova)) i.pos = nova;
}

inline std::vector<Aviso> passo(Jogo& j, Casa direcao) {
  std::vector<Aviso> avisos;
  Casa nova{j.faisca.x + direcao.x, j.faisca.y + direcao.y};
  if (j.livre(nova)) j.faisca = nova;
  if (j.em(j.faisca) == '+') { j.pontos += 10; j.em(j.faisca) = '.'; avisos.push_back(Aviso::Pegou); }
  for (auto& i : j.inimigos) {
    andarInimigo(j, i);
    if (i.pos == j.faisca) { j.vida -= i.tipo->dano; j.faisca = {1, 1}; avisos.push_back(Aviso::Apanhou); }
  }
  ++j.turno;
  return avisos;
}
```

```cpp depois.cpp
#include <cstdio>
#include <print>
#include "regras.h"

Casa direcao(int tecla) {
  switch (tecla) {
    case 'd': return {1, 0};
    case 'a': return {-1, 0};
    case 's': return {0, 1};
    case 'w': return {0, -1};
    default: return {0, 0};
  }
}

void desenhar(const Jogo& j) {
  auto tela = j.mapa;
  for (auto& i : j.inimigos) tela[i.pos.y][i.pos.x] = i.tipo->letra;
  tela[j.faisca.y][j.faisca.x] = 'F';
  for (auto& linha : tela) std::println("{}", linha);
  std::println("vida {} pontos {}", j.vida, j.pontos);
}

int main() {
  Jogo j;
  for (int c; (c = std::getchar()) != EOF;) {
    if (c == '\n' || j.vida <= 0) continue;
    for (Aviso a : passo(j, direcao(c))) std::println("{}", a == Aviso::Pegou ? "plim" : "ai");
    desenhar(j);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra depois.cpp -o depois
./depois < teclas.txt | cmp - foto.txt && echo "igual à foto, letra por letra"
```

```text saída
igual à foto, letra por letra
```

## A prova: o gato

Agora o pedido. Um gato que anda de lado, a cada três turnos, e tira 1:

```cpp gato.cpp trecho
inline constexpr Tipo gato{'G', 1, 3, true};
// e na lista da fase:  {&gato, {10, 2}}
```

Uma linha para a espécie, um item na lista. Regras, desenho e teclado nem souberam. Na versão antiga, seriam quatro mudanças no meio de outras contas.

## O que achei e não consertei

Lendo com calma, apareceram dúvidas: dois inimigos na mesma casa batem no mesmo turno? Depois de apanhar, Faísca volta ao começo mesmo que haja alguém lá? **Não mexi.** Consertar muda a saída, a foto deixa de servir, e não dá mais para saber se a diferença é o conserto ou um engano. Anote, termine a arrumação, grave, e só então trate cada uma, com um teste próprio.

> [!atencao] Não reescreva do zero
>
> A versão velha guarda anos de detalhes que ninguém anotou. Reescrever joga todos fora, e por meses não há jogo nenhum para mostrar. Passos pequenos, com a foto ao lado, chegam ao mesmo lugar com o jogo de pé.
