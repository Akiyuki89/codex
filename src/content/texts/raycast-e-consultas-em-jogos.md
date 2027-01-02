> [!definicao]
>
> Uma **consulta** é uma pergunta feita ao mundo da física, sem mexer em nada. A mais usada é o **raycast** (lançar um raio): partindo daqui, nesta direção, até esta distância, **qual é a primeira coisa no caminho?**

> [!analogia] A trena a laser
>
> O pedreiro encosta a trena a laser em uma parede e aperta o botão. Um risquinho de luz atravessa a sala e para **na primeira coisa** que encontra. O visor mostra 4,32 m. Se o gato passar na frente, o visor mostra o gato. A trena não empurrou ninguém. Ela só perguntou.

```animacao
trena-a-laser-cpp
```

## Para que serve

| Pergunta do jogo | Consulta |
| --- | --- |
| O tiro acertou quem? | Raio da arma até o alcance |
| Há chão embaixo do Faísca? | Raio curto para baixo |
| O aspirador enxerga o Faísca? | Raio entre os dois: se bater em parede antes, não vê |
| Quem a explosão pega? | Área circular |
| A câmera vai entrar na parede? | Esfera varrida, da cabeça até a câmera |
| Cabe um caixote aqui? | Área do tamanho do caixote |

## Um raio na grade

Em um [mapa de ladrilhos](/conceitos/mapas-de-ladrilhos-tilemaps), o raio pode ser calculado sem biblioteca. A ideia é pular de fronteira em fronteira: qual vem antes, a próxima linha vertical ou a próxima horizontal? O nome do método é **DDA**.

```cpp raio.cpp
#include <array>
#include <cmath>
#include <print>
#include <string>

std::array<std::string, 9> mapa{
    "##############################",
    "#............##........#.....#",
    "#............##........#.....#",
    "#.....F................#..A..#",
    "#......................#.....#",
    "#............................#",
    "#............................#",
    "#........................A...#",
    "##############################"};

struct Raio { bool bateu; float distancia; int casasVistas; };

Raio lancar(float x, float y, float alvoX, float alvoY) {
  const float total = std::hypot(alvoX - x, alvoY - y), dx = (alvoX - x) / total, dy = (alvoY - y) / total;
  int cx = int(x), cy = int(y), casas = 0;
  const int px = dx > 0 ? 1 : -1, py = dy > 0 ? 1 : -1;
  const float cadaX = std::abs(1 / dx), cadaY = std::abs(1 / dy);          // quanto andar para cruzar uma casa
  float proxX = (dx > 0 ? float(cx + 1) - x : x - float(cx)) * cadaX;      // até a primeira fronteira
  float proxY = (dy > 0 ? float(cy + 1) - y : y - float(cy)) * cadaY;
  float andou = 0;
  while (andou < total) {
    if (proxX < proxY) { andou = proxX; proxX += cadaX; cx += px; }
    else               { andou = proxY; proxY += cadaY; cy += py; }
    if (andou >= total) break;
    ++casas;
    char& casa = mapa[size_t(cy)][size_t(cx)];
    if (casa == '#') return {true, andou, casas};
    if (casa == '.') casa = '*';                                          // para ver o caminho
  }
  return {false, total, casas};
}

int main() {
  struct Alvo { const char* nome; float x, y; };
  for (Alvo a : {Alvo{"aspirador de cima", 26.5f, 3.6f}, Alvo{"aspirador de baixo", 25.5f, 7.5f}}) {
    Raio r = lancar(6.5f, 3.5f, a.x, a.y);
    std::println("{}: {}, a {:.1f} m, {} casas olhadas", a.nome, r.bateu ? "parede na frente" : "enxerga o Faísca", r.distancia, r.casasVistas);
  }
  for (const auto& l : mapa) std::println("{}", l);
}
```

```bash
g++ -std=c++23 -Wall -Wextra raio.cpp -o raio && ./raio
```

```text saída
aspirador de cima: parede na frente, a 16.5 m, 17 casas olhadas
aspirador de baixo: enxerga o Faísca, a 19.4 m, 23 casas olhadas
##############################
#............##........#.....#
#............##........#.....#
#.....F****************#..A..#
#.......******.........#.....#
#............******..........#
#.................******.....#
#......................**A...#
##############################
```

O mapa tem 270 casas, e cada raio olhou só as do próprio caminho. Um dos aspiradores tem uma parede na frente; o outro tem visão livre.

## O que volta na resposta

- **Quem** foi atingido, para dar dano ou abrir a porta.
- **Onde**, para pôr a faísca e a marca do tiro.
- A **distância** ou a fração do caminho, para saber qual está na frente.
- A **normal** da superfície, para quicar a bala ou saber se o chão é inclinado demais.

## Fio, forma ou área

```ramos
O que você quer saber?
O primeiro obstáculo em uma linha fina -> Raycast
O primeiro obstáculo para algo com tamanho -> Shape cast
Todo mundo dentro de uma área, agora -> Overlap
O objeto mais próximo de um ponto -> Overlap e depois comparar distâncias
```

O raio é um **fio sem grossura**. Ele passa por uma fresta de um centímetro, e o seu herói não. Para perguntas sobre o corpo inteiro, varra a cápsula dele: é o *shape cast*. Detectar chão com um raio só no meio dos pés falha na beirada, quando metade do pé ainda está apoiada; use a forma, ou três raios.

## Custo

Um raio em uma [BVH](/conceitos/grade-uniforme-quadtree-e-bvh) leva alguns microssegundos. Algumas dezenas por quadro não aparecem na medição. Cem inimigos que verificam se enxergam o herói em todo quadro já aparecem; faça cada um perguntar cinco vezes por segundo, em quadros alternados.

> [!nao] Consultas não esperam o passo
>
> O raio responde com o mundo **como está agora**. Se você moveu um corpo neste quadro e a biblioteca ainda não deu o passo, algumas delas respondem com a posição antiga. Pergunte depois do passo de física.

> [!atencao] Acertar a si mesmo
>
> O raio que sai do centro do Faísca encontra, antes de tudo, o próprio Faísca. O tiro nunca sai. Passe um [filtro de camadas](/conceitos/camadas-de-colisao-e-gatilhos) que ignore quem atirou, ou comece o raio fora do corpo.
