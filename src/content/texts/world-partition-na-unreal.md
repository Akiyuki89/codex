> [!definicao]
>
> **World Partition** é o sistema da Unreal para mapas grandes. Você edita **uma fase só**. Ao jogar, a engine a divide em **células** quadradas e mantém na memória apenas as que estão perto de quem joga.

> [!analogia] O restaurante de duzentas mesas
>
> Em uma noite fraca, o dono não acende as velas do salão inteiro. O garçom vai na frente do freguês e **acende só as mesas em volta**. Quando ele passa para a outra ala, as de trás são apagadas. Para quem janta, o salão parece todo iluminado. Ao fundo, um painel pintado faz as vezes de mesas.

```animacao
duzentas-mesas-cpp
```

## Como decide

Três ideias:

| Ideia | O que é | Valor de fábrica |
| --- | --- | --- |
| Célula | Um quadrado do mapa | 128 m de lado (12.800 cm) |
| Alcance | Até que distância carregar | 256 m (25.600 cm) |
| Fonte | De onde se mede | O controlador de cada jogador |

Uma célula pode estar **descarregada**, **carregada** (na memória, sem agir) ou **ativa** (visível e funcionando). Este programa em C++ comum usa os números de fábrica para mostrar quais entram:

```cpp celulas.cpp
#include <algorithm>
#include <cmath>
#include <print>

constexpr double CELULA = 128, ALCANCE = 256;   // metros
constexpr int LADO = 12;                        // mapa de 12 x 12 células, 1,5 km de lado

bool perto(int cx, int cy, double x, double y) {
  const double px = std::clamp(x, cx * CELULA, (cx + 1) * CELULA);   // ponto da célula mais próximo
  const double py = std::clamp(y, cy * CELULA, (cy + 1) * CELULA);
  return std::hypot(px - x, py - y) <= ALCANCE;
}

void mapa(double x, double y) {
  int ligadas = 0;
  for (int cy = 0; cy < LADO; ++cy) {
    for (int cx = 0; cx < LADO; ++cx) {
      const bool aqui = cx == int(x / CELULA) && cy == int(y / CELULA);
      const bool p = perto(cx, cy, x, y);
      ligadas += p;
      std::print("{} ", aqui ? '@' : p ? '#' : '.');
    }
    std::println("");
  }
  std::println("robô em ({:.0f}, {:.0f}): {} de {} células\n", x, y, ligadas, LADO * LADO);
}

int main() {
  mapa(320, 320);
  mapa(1090, 960);
}
```

```bash
g++ -std=c++23 -Wall -Wextra celulas.cpp -o celulas && ./celulas
```

```text saída
. # # # . . . . . . . . 
# # # # # . . . . . . . 
# # @ # # . . . . . . . 
# # # # # . . . . . . . 
. # # # . . . . . . . . 
. . . . . . . . . . . . 
. . . . . . . . . . . . 
. . . . . . . . . . . . 
. . . . . . . . . . . . 
. . . . . . . . . . . . 
. . . . . . . . . . . . 
. . . . . . . . . . . . 
robô em (320, 320): 21 de 144 células

. . . . . . . . . . . . 
. . . . . . . . . . . . 
. . . . . . . . . . . . 
. . . . . . . . . . . . 
. . . . . . . . . . . . 
. . . . . . . # # # . . 
. . . . . . # # # # # . 
. . . . . . # # @ # # . 
. . . . . . # # # # # . 
. . . . . . . # # # . . 
. . . . . . . . . . . . 
. . . . . . . . . . . . 
robô em (1090, 960): 21 de 144 células
```

O mapa tem 144 células, e nos dois lugares entraram 21. Dobrar o mapa não muda esse número. A mesma conta, com fila e descarte, está em [Carregar o mundo em pedaços](/conceitos/carregar-o-mundo-em-pedacos-streaming).

## Um arquivo por Actor

Antes, a fase era um arquivo só: duas pessoas não podiam mexer nela juntas. Com **One File Per Actor**, mover uma cadeira grava o arquivo da cadeira. Cada um trabalha no seu canto.

Esses arquivos ficam em `Content/__ExternalActors__`, com nomes que não dizem nada. No Git, descubra quem é quem pelo próprio editor, na lista de mudanças do controle de versão. E envie todos: esquecer um deles é fazer um objeto sumir para os outros.

## Criar e converter

Uma fase nova do tipo **Open World** já nasce com World Partition. Uma antiga se converte em **Tools, Convert Level**. Faça uma cópia antes. No editor, a janela **World Partition** mostra o mapa de cima. Selecione uma região e carregue só ela: a máquina agradece.

## O que deve estar sempre lá

No painel de cada Actor há a opção **Is Spatially Loaded**. Ligada, ele segue a célula. Desligada, fica sempre carregado.

```ramos
Este Actor...
É cenário, inimigo ou item de um lugar -> Deixe ligado
É o gerente da missão principal -> Desligue, ou use um subsystem
É o céu, o sol, o mar distante -> Desligue
Só existe em uma fase da história, como a ponte quebrada -> Ponha em uma Data Layer
```

As **Data Layers** são folhas que se ligam e desligam por regra: a vila antes e depois do incêndio, no mesmo lugar do mapa.

## O que se vê ao longe

Se as células longe somem, o horizonte ficaria vazio. O **HLOD** resolve: a engine junta os prédios de uma célula distante em uma malha leve. Ela aparece quando a célula de verdade não está lá. É preciso **gerar**, em **Build, Build HLODs**, e refazer quando o cenário muda. Esquecer isso dá o defeito "a cidade aparece do nada a 256 metros".

## Cuidados no código

O inimigo que você guardou em uma variável pode ter ido embora com a célula. Use `TWeakObjectPtr` para o que mora no mapa e pergunte antes de usar. E o que precisa ser lembrado, como "a porta 12 foi aberta", tem de ficar **fora** do Actor: ao voltar, ele recomeça do estado do arquivo. Para o que continua acontecendo longe dos olhos, veja [Simular o que está longe](/conceitos/simular-o-que-esta-longe).

> [!atencao] A referência que fura a parede
>
> Um Actor que aponta para outro com ponteiro forte obriga a engine a mantê-los juntos. A alavanca na vila e o portão a um quilômetro viram um bloco só, e a célula cresce sem ninguém entender. Ligue os dois por um nome ou tag, com um subsystem no meio.
