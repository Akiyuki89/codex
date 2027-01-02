> [!definicao]
>
> **Nível de detalhe** (em inglês, *level of detail*, ou LOD) é desenhar com menos triângulos o que está longe. No terreno isso é feito **por partes**: o chão sob os pés do Faísca é fino, e a montanha no horizonte é formada por poucos triângulos grandes.

> [!analogia] O presépio da praça
>
> No presépio, as figuras da frente têm rosto, botões e sandálias. As casinhas do meio têm porta e janela pintadas. Lá no fundo, a cidade é um **recorte de papelão**. Ninguém nota, porque daquela distância o olho não enxergaria mais. Todo o capricho foi posto **onde as pessoas encostam o nariz**.

```animacao
presepio-da-praca-cpp
```

## Dividir onde importa

Comece com um quadrado cobrindo o mundo. A câmera está perto dele, comparada com o tamanho? Corte em quatro. Repita com cada filho. Quem está longe fica inteiro. É uma [quadtree](/conceitos/grade-uniforme-quadtree-e-bvh), a árvore de quadrados.

Cada quadrado é desenhado com a **mesma malha** de 32 por 32 casas, esticada. Um quadrado grande fica com triângulos grandes:

```cpp quadtree.cpp
#include <algorithm>
#include <bit>
#include <print>
#include <string>
#include <vector>

constexpr int mundo = 32;                                   // 32 x 32 quadrados mínimos
struct Camera { float x, y; };

class Terreno {
  std::vector<std::string> mapa{mundo, std::string(mundo, ' ')};
 public:
  int quadrados = 0;
  void dividir(int x, int y, int tamanho, Camera c) {
    // distância da câmera até o ponto mais próximo do quadrado
    const float dx = std::max({float(x) - c.x, 0.0f, c.x - float(x + tamanho)});
    const float dy = std::max({float(y) - c.y, 0.0f, c.y - float(y + tamanho)});
    const bool perto = dx * dx + dy * dy < float(tamanho * tamanho);
    if (tamanho > 1 && perto) {
      const int m = tamanho / 2;
      for (int j : {0, m}) for (int i : {0, m}) dividir(x + i, y + j, m, c);
      return;
    }
    ++quadrados;
    const char nivel = char('0' + std::countr_zero(unsigned(tamanho)));   // 1 -> 0, 2 -> 1, 4 -> 2...
    for (int j = y; j < y + tamanho; ++j)
      for (int i = x; i < x + tamanho; ++i) mapa[std::size_t(j)][std::size_t(i)] = nivel;
  }
  void mostrar() const { for (std::size_t j = 0; j < mapa.size(); j += 2) std::println("{}", mapa[j]); }
};

int main() {
  Terreno t;
  t.dividir(0, 0, mundo, {9, 12});
  t.mostrar();
  const int malha = 32 * 32 * 2;                            // triângulos de um quadrado
  std::println("quadrados: {} de {}", t.quadrados, mundo * mundo);
  std::println("triângulos: {} em vez de {}", t.quadrados * malha, mundo * mundo * malha);
}
```

```bash
g++ -std=c++23 -Wall -Wextra quadtree.cpp -o quadtree && ./quadtree
```

```text saída
22222222222222223333333333333333
22222222222222223333333333333333
22222222222222223333333333333333
22222222222222223333333333333333
22221111111111112222222233333333
22221100000011112222222233333333
22221100000011112222222233333333
22221111111111112222222233333333
22222222222222223333333333333333
22222222222222223333333333333333
22222222222222223333333333333333
22222222222222223333333333333333
33333333333333333333333333333333
33333333333333333333333333333333
33333333333333333333333333333333
33333333333333333333333333333333
quadrados: 73 de 1024
triângulos: 149504 em vez de 2097152
```

O `0` é o detalhe máximo, em volta da câmera. Cada número acima dobra o tamanho dos triângulos. Dois milhões viraram menos de duzentos mil, e o chão embaixo da câmera não perdeu nada.

## A rachadura

Na divisa de um nível 0 com um nível 1, um lado tem um vértice **no meio** da borda e o outro não. O lado grosso passa reto por ali. O fino sobe ou desce para acompanhar o relevo. Entre os dois aparece uma fresta por onde se vê o céu.

| Conserto | Como | Preço |
| --- | --- | --- |
| **Saia** | Uma barra vertical pendurada em toda borda, como a de uma toalha | Alguns triângulos a mais; resolve quase tudo |
| **Costura** | Na borda fina, pular um vértice sim, outro não, para casar com a grossa | Precisa saber o nível dos vizinhos |
| **Morfar** | O vértice do meio escorrega até a linha reta antes da troca | Um pouco de conta no vertex shader |

A saia é a primeira a tentar. A costura fica mais curta se vizinhos nunca diferirem mais que **um** nível. Por isso muitas quadtrees dividem um quadrado a mais só para manter essa regra.

## O pulo

Quando o nível troca, a montanha muda de forma de repente, e o olho pega na hora. Duas saídas: trocar **mais longe**, quando a diferença já é menor que um pixel, ou fazer a passagem **aos poucos**, misturando a altura dos dois níveis:

```glsl
float altura = mix(alturaFina, alturaGrossa, mistura);   // mistura vai de 0 a 1 perto da troca
```

Com a mistura, a rachadura também some: na hora da troca, o lado fino já está igual ao grosso.

## A distância não conta tudo

Uma planície pode ser grossa até debaixo dos pés: não há o que mostrar. Um penhasco precisa de detalhe de longe. Um critério melhor mede o **erro**: quanto a altura muda se eu usar o nível mais grosso? Divida esse erro pela distância, e você tem o erro na tela. Só divida o quadrado se ele passar de um ou dois pixels.

## Outras famílias

| Técnica | Ideia |
| --- | --- |
| **Geomipmapping** | Pedaços fixos, cada um com várias versões prontas |
| **Clipmap** | Anéis de malha em volta da câmera, que andam com ela |
| **Tesselação** | A placa de vídeo divide os triângulos na hora |

Para um primeiro terreno, pedaços fixos com três ou quatro versões e saias dão ótimo resultado com pouco código. Combine com o [streaming](/conceitos/carregar-o-mundo-em-pedacos-streaming): os pedaços distantes podem carregar **só** a versão grossa.

> [!nao] O chão que se pisa é outro
>
> A física deve usar sempre o nível mais fino, ou uma grade própria. Se ela usar a malha desenhada, um inimigo distante afunda ou flutua quando a câmera se mexe.

> [!atencao] Detalhe no lugar errado
>
> Cortar triângulos adianta pouco se o gargalo for a pintura dos pixels, com muitas camadas de textura. [Meça](/conceitos/gargalo-de-cpu-ou-de-gpu-em-cpp) antes: diminua a janela pela metade. Se ficou muito mais rápido, o problema não são os triângulos.
