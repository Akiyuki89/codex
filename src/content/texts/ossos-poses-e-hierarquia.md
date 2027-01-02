> [!definicao]
>
> Um **esqueleto** é uma lista de **ossos**, cada um preso em outro, chamado de **pai**. Uma **pose** é o conjunto dos giros de todos eles em um instante. Como a mão está presa ao antebraço, e ele ao braço, girar o ombro leva tudo junto.

> [!analogia] O copo de água na mão
>
> Segure um copo e levante o **ombro**. O cotovelo sobe, o pulso sobe, o copo sobe. Você não mandou o copo subir. Agora dobre só o **pulso**: o copo entorna, e o ombro nem percebe. O movimento corre do ombro para a mão, nunca ao contrário. E "pulso reto" quer dizer reto **em relação ao antebraço**, esteja o braço onde estiver.

```animacao
copo-de-agua-na-mao-cpp
```

## Local e global

| | Responde | Quem usa |
| --- | --- | --- |
| **Pose local** | Quanto este osso girou em relação ao pai? | O animador, e a animação gravada |
| **Pose global** | Onde este osso está no corpo, e virado para onde? | O desenho, a colisão, a arma na mão |

O caminho de uma à outra é andar pela lista, do pai para o filho. É a mesma conta da [hierarquia de transformações](/conceitos/hierarquia-de-transformacoes-em-jogos).

Com números: braço de 30, antebraço de 25. Ombro girado 90 graus, cotovelo 0. Com os dois alinhados, a mão está a 55 do ombro, **para baixo**. Dobre o cotovelo em -90: o antebraço aponta para 90 − 90 = **0 grau**, para a direita. O ângulo global é a **soma** dos ângulos desde a raiz.

```cpp esqueleto.h
#pragma once
#include <cmath>
#include <numbers>
#include <string_view>
#include <vector>

struct V2 { float x = 0, y = 0; };
constexpr float rad(float g) { return g * std::numbers::pi_v<float> / 180; }

struct Osso {
  std::string_view nome;
  int pai;                                   // -1: é a raiz
  V2 base;                                   // onde ele se prende, medido no pai
};

struct Global { V2 pos; float angulo = 0; };

// giros: um por osso, em graus, em relação ao pai.
inline std::vector<Global> resolver(const std::vector<Osso>& ossos, const std::vector<float>& giros) {
  std::vector<Global> g(ossos.size());
  for (std::size_t i = 0; i < ossos.size(); ++i) {           // o pai já foi resolvido: vem antes na lista
    const Osso& o = ossos[i];
    Global pai = o.pai < 0 ? Global{} : g[o.pai];
    float c = std::cos(rad(pai.angulo)), s = std::sin(rad(pai.angulo));
    g[i] = {{pai.pos.x + o.base.x * c - o.base.y * s, pai.pos.y + o.base.x * s + o.base.y * c}, pai.angulo + giros[i]};
  }
  return g;
}
```

```cpp main.cpp
#include <print>
#include "esqueleto.h"

float limpo(float n) { return std::round(n) + 0.0f; }          // arredonda e evita mostrar "-0"

int main() {
  const std::vector<Osso> braco{
      {"ombro", -1, {0, 0}}, {"cotovelo", 0, {30, 0}}, {"pulso", 1, {25, 0}}, {"copo", 2, {8, 0}}};

  struct { const char* titulo; std::vector<float> giros; } poses[]{{"braço esticado", {0, 0, 0, 0}},
                                                                   {"gira o ombro", {90, 0, 0, 0}},
                                                                   {"dobra o cotovelo", {90, -90, 0, 0}},
                                                                   {"dobra o pulso", {90, -90, 45, 0}}};
  for (auto& [titulo, giros] : poses) {
    std::print("{:<17}", titulo);
    auto g = resolver(braco, giros);
    for (std::size_t i = 1; i < g.size(); ++i)
      std::print("  {} ({:>3.0f}, {:>3.0f}) {:>3.0f}°", braco[i].nome, limpo(g[i].pos.x), limpo(g[i].pos.y), g[i].angulo);
    std::println("");
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra main.cpp -o main && ./main
```

```text saída
braço esticado     cotovelo ( 30,   0)   0°  pulso ( 55,   0)   0°  copo ( 63,   0)   0°
gira o ombro       cotovelo (  0,  30)  90°  pulso (  0,  55)  90°  copo (  0,  63)  90°
dobra o cotovelo   cotovelo (  0,  30)   0°  pulso ( 25,  30)   0°  copo ( 33,  30)   0°
dobra o pulso      cotovelo (  0,  30)   0°  pulso ( 25,  30)  45°  copo ( 31,  36)  45°
```

Siga as linhas. Girar o ombro levou os três. Dobrar o cotovelo deixou o próprio cotovelo no lugar, e mudou o pulso e o copo. Dobrar o pulso mexeu no copo, e em mais ninguém. O y é para baixo, como na [tela](/conceitos/o-sistema-de-coordenadas-da-tela).

## A ordem da lista

Repare no laço: cada osso consulta o pai em `g[o.pai]`, e esse valor **já precisa estar pronto**. Por isso a lista vem sempre com o pai antes do filho. Os programas de modelagem exportam assim, e vale conferir ao carregar. Com essa regra, uma passada resolve o corpo inteiro, sem [recursão](/conceitos/recursao-e-a-pilha-de-chamadas-em-cpp).

## A pose de ligação

O modelo 3D é criado com os braços abertos, em forma de T ou de A. Essa é a **pose de ligação** (*bind pose*). Nela se decide qual osso puxa cada pedaço da pele. Todas as outras poses são medidas a partir dela, e o [skinning](/conceitos/skinning-em-jogos) depende disso.

## Em 3D

| O que muda | Em 2D | Em 3D |
| --- | --- | --- |
| Giro | Um ângulo | Um [quaternion](/conceitos/quaternions-em-jogos) |
| Juntar com o pai | Somar ângulos | Multiplicar quaternions ou [matrizes](/conceitos/matrizes-e-transformacoes-em-jogos) |
| Ossos em uma pessoa | Umas 15 partes | De 50 a mais de 100, com os dedos |

A estrutura é igual: lista, pai antes do filho, local para global.

## Prender objetos

Uma espada na mão é um desenho que usa a pose **global** do osso da mão. Criam-se pontos de encaixe, os *sockets*: "palma", "costas", "cinto". Trocar a arma de lugar é trocar de encaixe.

> [!nao] Raiz não é cabeça
>
> A raiz costuma ficar no quadril ou no chão, entre os pés. É dela que saem pernas e tronco, e é ela que diz onde o personagem está no mundo. O assunto volta em [Root motion](/conceitos/root-motion-em-jogos).

> [!atencao] Guardar a pose global
>
> Parece mais prático gravar a posição final de cada osso. Aí, ao misturar duas animações, o antebraço encolhe e estica, porque a média de dois pontos não respeita o tamanho do osso. Grave e misture **local**. Calcule o global por último.
