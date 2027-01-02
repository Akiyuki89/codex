> [!definicao]
>
> A **abstração do renderizador** separa o **que** aparece na tela do **como** se desenha. O jogo monta uma **lista de ordens** ("retângulo amarelo aqui, na frente"). O **backend** é a peça que lê essa lista e fala com a placa de vídeo, com a raylib ou com a memória.

> [!analogia] A arte que vai para a gráfica
>
> A loja de brinquedos quer um cartaz. Alguém prepara um **arquivo**: fundo, desenho, preço, e o que fica por cima do quê. O mesmo arquivo vai para a gráfica grande, que usa quatro tintas e chapas de metal, ou para a impressora do canto. Quem fez a arte não sabe ligar nenhuma das duas máquinas.

```animacao
arte-para-a-grafica-cpp
```

## Por que não chamar direto

Espalhe `DrawRectangle` por vinte arquivos e quatro coisas ficam difíceis: trocar de biblioteca, desenhar na ordem certa, saber quantas ordens foram dadas e testar sem janela. Com uma lista no meio, as quatro viram operações em um `vector`.

```cpp desenho.h
#pragma once
#include <algorithm>
#include <cstdint>
#include <span>
#include <vector>

namespace bancada {
struct Ordem {                                            // só números: dá para ordenar, gravar, comparar
  int camada = 0;                                         // maior fica na frente
  std::uint32_t cor = 0xffffffff;                         // 0xAARRGGBB
  int x = 0, y = 0, largura = 1, altura = 1;
};

class Lista {
  std::vector<Ordem> ordens;
  int largura, altura;
public:
  int cortadas = 0;
  Lista(int l, int a) : largura(l), altura(a) {}
  void retangulo(Ordem o) {
    if (o.x >= largura || o.y >= altura || o.x + o.largura <= 0 || o.y + o.altura <= 0) { ++cortadas; return; }
    ordens.push_back(o);
  }
  std::span<const Ordem> pronta() {                       // de trás para a frente; empate mantém a ordem de chegada
    std::ranges::stable_sort(ordens, {}, &Ordem::camada);
    return ordens;
  }
  void zerar() { ordens.clear(); cortadas = 0; }
};

class Backend {
public:
  virtual ~Backend() = default;
  virtual void executar(std::span<const Ordem>) = 0;
};
}
```

A chamada `virtual` acontece **uma vez por lista**, e não uma por retângulo. É o que mantém a troca barata.

## Backend 1: a memória

```cpp na_memoria.h
#pragma once
#include "desenho.h"

namespace bancada {
class NaMemoria : public Backend {
public:
  int largura, altura;
  std::vector<std::uint32_t> pontos;
  NaMemoria(int l, int a) : largura(l), altura(a), pontos(std::size_t(l * a)) {}
  void executar(std::span<const Ordem> lista) override {
    std::ranges::fill(pontos, 0xff000000);
    for (const Ordem& o : lista)
      for (int y = std::max(0, o.y); y < std::min(altura, o.y + o.altura); ++y)
        for (int x = std::max(0, o.x); x < std::min(largura, o.x + o.largura); ++x)
          pontos[std::size_t(y * largura + x)] = o.cor;
  }
};
}
```

Vinte linhas, e ele responde à pergunta mais útil de um teste: **que cor ficou neste ponto?**

## Backend 2: a raylib

```cpp com_raylib.h
#pragma once
#include <raylib.h>
#include "desenho.h"

namespace bancada {
class ComRaylib : public Backend {
public:
  void executar(std::span<const Ordem> lista) override {
    BeginDrawing();
    ClearBackground(BLACK);
    for (const Ordem& o : lista)
      DrawRectangle(o.x, o.y, o.largura, o.altura, GetColor((o.cor << 8) | (o.cor >> 24)));   // ARGB para RGBA
    EndDrawing();
  }
};
}
```

Cada biblioteca tem a sua ordem de cores. Essa conversão mora aqui dentro, e o jogo nunca fica sabendo.

## O jogo, que não conhece nenhum dos dois

```cpp cena.h
#pragma once
#include "desenho.h"

inline void desenharCena(bancada::Lista& l, int xFaisca) {
  l.retangulo({.camada = 5, .cor = 0xffffe040, .x = xFaisca, .y = 22, .largura = 14, .altura = 14});   // Faísca
  l.retangulo({.camada = 6, .cor = 0xff202020, .x = xFaisca + 8, .y = 26, .largura = 3, .altura = 3}); // o olho
  l.retangulo({.camada = 0, .cor = 0xff203050, .x = 0, .y = 0, .largura = 128, .altura = 48});         // parede
  l.retangulo({.camada = 1, .cor = 0xff808080, .x = 0, .y = 36, .largura = 128, .altura = 12});        // chão
  for (int i = 0; i < 12; ++i)                                                                         // baterias
    l.retangulo({.camada = 3, .cor = 0xff40d060, .x = 30 + i * 40, .y = 28, .largura = 5, .altura = 8});
}
```

O Faísca foi pedido **antes** da parede e aparece na frente dela. Quem decide é a camada.

```cpp teste.cpp
#include <print>
#include "cena.h"
#include "na_memoria.h"

int main() {
  bancada::Lista lista(128, 48);
  bancada::NaMemoria tela(128, 48);
  desenharCena(lista, 60);
  const auto pronta = lista.pronta();
  tela.executar(pronta);
  std::println("{} ordens, {} cortadas", pronta.size(), lista.cortadas);
  for (auto [nome, x, y] : {std::tuple{"parede", 5, 5}, {"Faísca", 62, 24}, {"olho", 69, 27}, {"bateria", 31, 30}, {"chão", 5, 40}})
    std::println("{:<8} ({:>2},{:>2}) = {:08x}", nome, x, y, tela.pontos[std::size_t(y * 128 + x)]);
}
```

```bash
g++ -std=c++23 -Wall -Wextra teste.cpp -o teste && ./teste
```

```text saída
7 ordens, 9 cortadas
parede   ( 5, 5) = ff203050
Faísca   (62,24) = ffffe040
olho     (69,27) = ff202020
bateria  (31,30) = ff40d060
chão     ( 5,40) = ff808080
```

Nove baterias estavam fora da tela e nem chegaram ao backend. Agora a mesma cena pela raylib:

```cpp janela.cpp
#include "cena.h"
#include "com_raylib.h"

int main() {
  InitWindow(128, 48, "Faísca");
  SetTargetFPS(60);
  bancada::ComRaylib tela;
  bancada::Lista lista(128, 48);
  for (int x = 0; !WindowShouldClose(); ++x) {
    lista.zerar();
    desenharCena(lista, x % 128);
    tela.executar(lista.pronta());
  }
  CloseWindow();
}
```

O resultado:

```text saída
................................................................
................................................................
................................................................
................................................................
................................................................
..............................+++++++...........................
..............................%%%%=*%...........................
...............++-............%%%%*#%-.................++-......
...............++-............%%%%%%%-.................++-......
++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
```

A foto saiu da raylib em modo sem monitor. A cena é a mesma, sem mudar uma linha de `cena.h`.

## E para a placa, em 3D?

A ideia continua. Mudam os campos da ordem: malha, [material](/conceitos/materiais-e-shaders-na-engine), matriz e distância da câmera. Muda também o que se ganha ao ordenar: juntar os que usam o mesmo material, para [trocar menos de estado](/conceitos/draw-calls-lotes-e-instancing).

| Nível da abstração | O jogo diz | Quem usa |
| --- | --- | --- |
| Alto | "Desenhe este aspirador aqui" | Engines pequenas, e a Bancada |
| Médio | "Esta malha, com este material" | Engines de uso geral |
| Baixo (RHI) | "Crie este buffer, ligue este pipeline" | Camadas como [bgfx](/conceitos/bgfx-e-outras-camadas-graficas) e SDL_GPU |

Quanto mais baixo o nível, mais o desenho lembra a API da placa, e mais trabalho dá escrever o segundo backend. Um time pequeno fica no alto e deixa o nível baixo para uma biblioteca. E, como a lista é um valor, o jogo pode montar a do próximo quadro enquanto [outra thread executa a atual](/conceitos/a-thread-do-jogo-e-a-thread-de-desenho).

> [!atencao] Abstrair a API de hoje
>
> Uma classe `Backend` com `ligarVAO` e `glUniform` no nome não abstrai nada: é a OpenGL com outro sobrenome. Escreva a interface a partir do que o **jogo** pede. Se o segundo backend precisar fingir que tem VAO, o corte foi feito no lugar errado.
