> [!definicao]
>
> Um **teste de imagem** desenha uma cena conhecida e a compara com uma foto **aprovada** antes, a *golden image*. Um **teste de desempenho** roda uma cena conhecida e compara o **tempo** com um limite. Os dois pegam o que um teste de conta não vê: a sombra que sumiu, o quadro que passou de 9 para 14 milissegundos.

> [!analogia] O jogo dos sete erros
>
> Duas figuras quase iguais, lado a lado. Uma pessoa leva dez minutos para achar que falta um botão na camisa. Ponha **uma folha sobre a outra contra a luz**, e o botão que falta salta aos olhos. O computador faz isso com a tela do jogo.

```animacao
jogo-dos-sete-erros-cpp
```

## Uma cena e a foto dela

A raylib tem funções que desenham em uma imagem na memória, sem janela nem placa de vídeo. São ótimas para um exemplo que roda em qualquer lugar:

```cpp cena.h
#pragma once
#include <raylib.h>

inline Image desenharCena(int barra) {
  Image tela = GenImageColor(160, 60, BLACK);
  ImageDrawRectangle(&tela, 0, 48, 160, 12, DARKGREEN);      // chão
  ImageDrawRectangle(&tela, 20, 24, 24, 24, YELLOW);         // Faísca
  ImageDrawCircle(&tela, 110, 38, 8, WHITE);                 // bateria
  ImageDrawRectangle(&tela, 8, 6, barra, 6, RED);            // barra de vida
  return tela;
}
```

```cpp comparar.h
#pragma once
#include <raylib.h>
#include <algorithm>
#include <cstdlib>

struct Comparacao { int diferentes = 0; int piorDiferenca = 0; Image mapa{}; };

inline Comparacao comparar(const Image& a, const Image& b, int tolerancia) {
  Comparacao c{.mapa = GenImageColor(a.width, a.height, BLACK)};
  for (int y = 0; y < a.height; ++y)
    for (int x = 0; x < a.width; ++x) {
      const Color p = GetImageColor(a, x, y), q = GetImageColor(b, x, y);
      const int d = std::max({std::abs(p.r - q.r), std::abs(p.g - q.g), std::abs(p.b - q.b)});
      c.piorDiferenca = std::max(c.piorDiferenca, d);
      if (d > tolerancia) { ++c.diferentes; ImageDrawPixel(&c.mapa, x, y, WHITE); }
    }
  return c;
}
```

O teste: na primeira vez, guarda a foto. Nas outras, compara:

```cpp teste.cpp
#include <cstdlib>
#include <print>
#include "cena.h"
#include "comparar.h"

int main(int argc, char** argv) {
  SetTraceLogLevel(LOG_WARNING);
  const Image agora = desenharCena(argc > 1 ? std::atoi(argv[1]) : 60);

  if (!FileExists("aprovada.png")) {
    ExportImage(agora, "aprovada.png");
    std::println("foto aprovada criada: confira com os olhos");
    return 0;
  }
  const Comparacao c = comparar(LoadImage("aprovada.png"), agora, 8);
  const double parte = 100.0 * c.diferentes / (agora.width * agora.height);
  std::println("{} pontos diferentes ({:.2f}%), pior diferença {}", c.diferentes, parte, c.piorDiferenca);
  if (parte <= 0.1) return 0;
  ExportImage(c.mapa, "mudou.png");
  std::println("REPROVADO: veja mudou.png");
  return 1;
}
```

```bash
g++ -std=c++23 teste.cpp -o teste -lraylib
./teste          # cria a aprovada
./teste          # nada mudou
./teste 42       # alguém encurtou a barra de vida
```

```text saída
foto aprovada criada: confira com os olhos
0 pontos diferentes (0.00%), pior diferença 0
108 pontos diferentes (1.12%), pior diferença 230
REPROVADO: veja mudou.png
```

E o mapa do que mudou:

```text saída

                         +++++++++
                         @@@@@@@@@
```

O pedaço que falta da barra de vida, e mais nada. Ninguém precisou procurar.

## Quanta diferença aceitar

Exigir igualdade total parece certo, e dá trabalho todo dia. Outra placa, outro driver ou uma atualização mudam o arredondamento das bordas. Por isso há dois limites: quanto **um ponto** pode mudar (aqui, 8 em 255) e **quantos** pontos podem passar disso (aqui, 0,1%).

Para o teste se repetir, congele tudo o que se mexe: semente fixa, hora do jogo fixa, sem partículas soltas, fonte e resolução definidas. Foto de uma cena animada, só em um quadro escolhido.

Escolha **poucas** cenas, cada uma com um assunto: sombras, transparência, interface em três idiomas. Cem fotos parecidas quebram juntas, e alguém vai aprovar todas sem olhar.

## O tempo também é um resultado

Ficar 2% mais lento por semana não incomoda ninguém. Em um ano, o jogo perdeu metade dos quadros, e não há um culpado. Um limite automático pega cada degrau:

```cpp tempo.cpp
#include <algorithm>
#include <chrono>
#include <cmath>
#include <print>
#include <vector>

double trabalho(int inimigos) {                              // faz de conta que é um quadro
  double s = 0;
  for (int i = 1; i <= inimigos * 200; ++i) s += std::sqrt(double(i));
  return s;
}

int main() {
  std::vector<double> ms;
  double guarda = 0;
  for (int q = 0; q < 600; ++q) {
    const auto inicio = std::chrono::steady_clock::now();
    guarda += trabalho(q % 100 == 99 ? 2000 : 200);          // a cada 100, um quadro pesado
    ms.push_back(std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - inicio).count());
  }
  std::ranges::sort(ms);
  double soma = 0;
  for (double m : ms) soma += m;
  const double media = soma / double(ms.size()), p99 = ms[ms.size() * 99 / 100];
  std::println("o pior 1% demora {:.0f} vezes a média", p99 / media);
  std::println("{}", p99 < 16.6 ? "dentro do limite de 16,6 ms" : "REPROVADO");
  return guarda > 0 && p99 < 16.6 ? 0 : 1;
}
```

```bash
g++ -std=c++23 -O2 tempo.cpp -o tempo && ./tempo
```

```text saída
o pior 1% demora 9 vezes a média
dentro do limite de 16,6 ms
```

A média escondia o quadro pesado. Quem joga sente exatamente ele. Por que isso acontece está em [Travadinhas: a média engana](/conceitos/travadinhas-a-media-engana-em-cpp).

Regras para esse teste não virar ruído:

- a **mesma máquina** sempre, sem mais nada rodando;
- o mesmo trajeto, com uma [partida gravada](/conceitos/gravar-e-repetir-uma-partida);
- compare com a **semana passada**, além do limite: 10% a mais já merece uma olhada;
- rode três vezes e fique com a do meio.

Para uma função isolada, use o [Google Benchmark](/conceitos/benchmarks-com-google-benchmark-em-cpp).

> [!atencao] Aprovar sem olhar
>
> A foto mudou, o teste ficou vermelho e existe um comando para "atualizar todas as aprovadas". Em dia de pressa, ele aprova o defeito junto, e daí em diante o **errado é a referência**. Trocar uma foto aprovada pede os olhos de uma segunda pessoa.
