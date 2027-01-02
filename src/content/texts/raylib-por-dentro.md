> [!definicao]
>
> Você já fez jogos com a [raylib](/conceitos/o-que-e-a-raylib-e-por-que-comecar-por-ela). Agora a gente **abre a tampa**. O código é aberto, em C, e serve de exemplo de como uma biblioteca gráfica se organiza.

> [!analogia] O garçom que não corre
>
> Mesa de oito pessoas. Um garçom afobado vai à cozinha a cada pedido: oito viagens. O experiente **anota** os oito e vai uma vez. Só interrompe a lista se alguém pede algo de **outra** cozinha, como o sushi do vizinho. Ao sentar os parecidos juntos, ele vai menos ainda.

```animacao
garcom-que-nao-corre-cpp
```

## O mapa

| Arquivo | Cuida de | Linhas |
| --- | --- | --- |
| `rcore.c` | Janela, entrada, tempo, arquivos | 4.704 |
| `rshapes.c` | Linhas, círculos, retângulos, colisão 2D | 4.568 |
| `rtextures.c` | Imagens e texturas | 5.956 |
| `rtext.c` | Fontes e texto | 3.052 |
| `rmodels.c` | 3D: malhas, materiais, animação | 7.404 |
| `raudio.c` | Som e música | 2.965 |
| `rlgl.h` | A conversa com o OpenGL | 5.432 |
| `raymath.h` | Vetores, matrizes, quaternions | 3.196 |

Contado na versão 6.2. Para abrir janela, ela usa por baixo outra biblioteca: GLFW, SDL ou uma própria. Som e leitura de PNG também vêm de bibliotecas pequenas, guardadas na pasta `external`.

**Um DrawRectangle até a tela**

```fluxo
DrawRectangle -> rlBegin, rlVertex -> Lista na memória -> EndDrawing -> Um pedido ao OpenGL
```

## O truque do lote

`DrawRectangle` **não desenha**. O `rlgl` acrescenta quatro pontos a uma lista. Ele só fecha um pedido quando precisa: mudou a textura, mudou o tipo de forma, a lista encheu, ou o quadro acabou.

Retângulos coloridos também usam uma textura, de um ponto branco. Por isso formas entram no mesmo pedido, sem trocar de programa na placa.

Um lote em miniatura, com a mesma regra:

```cpp lote.cpp
#include <algorithm>
#include <print>
#include <string>
#include <vector>

struct Desenho { std::string textura; float x, y; };

class Lote {
  std::string atual;
  int na_lista = 0;
public:
  static constexpr int cabe = 1000;
  int pedidos = 0;
  void desenhar(const Desenho& d) {
    if (d.textura != atual || na_lista == cabe) fechar();   // outra cozinha, ou bloco cheio
    atual = d.textura;
    ++na_lista;
  }
  void fechar() { if (na_lista) ++pedidos; na_lista = 0; }
};

int contar(const std::vector<Desenho>& v) {
  Lote l;
  for (auto& d : v) l.desenhar(d);
  l.fechar();                                               // fim do quadro
  return l.pedidos;
}

int main() {
  std::vector<Desenho> cena;
  for (int i = 0; i < 300; ++i) {                           // cada inimigo com a sua sombra
    cena.push_back({"sombra.png", float(i), 5});
    cena.push_back({"robo.png", float(i), 0});
  }
  std::println("sombra, robô, sombra, robô...: {} pedidos", contar(cena));

  std::ranges::stable_sort(cena, std::ranges::greater{}, &Desenho::textura);   // sombras primeiro
  std::println("todas as sombras, depois os robôs: {} pedidos", contar(cena));

  for (auto& d : cena) d.textura = "atlas.png";             // as duas figuras na mesma imagem
  std::println("tudo em um atlas: {} pedido", contar(cena));
}
```

O resultado:

```text saída
sombra, robô, sombra, robô...: 600 pedidos
todas as sombras, depois os robôs: 2 pedidos
tudo em um atlas: 1 pedido
```

O que vale levar para o seu jogo com raylib: desenhe **por textura** quando a ordem permitir, e junte figuras pequenas em um **atlas**. Mais em [Draw calls, lotes e instancing](/conceitos/draw-calls-lotes-e-instancing).

## Quem fecha o pedido sem você perceber

| Chamada | Por quê |
| --- | --- |
| `BeginMode2D`, `BeginMode3D` | A câmera muda a conta de todos |
| `BeginShaderMode` | Outro programa na placa |
| `BeginBlendMode` | Outra mistura de cores |
| `BeginTextureMode` | O destino do desenho mudou |
| `BeginScissorMode` | Outro recorte |

Um `BeginShaderMode` por inimigo são trezentos pedidos. Um só, em volta do laço, é um.

## Quando descer um andar

O `rlgl.h` é público. Inclua-o para desenhar formas que a raylib não tem, com `rlBegin`, `rlVertex2f` e `rlEnd`, ou para chamar OpenGL no meio. Antes de chamar OpenGL direto, feche o que está anotado, com `rlDrawRenderBatchActive()`. Sem isso, o seu desenho sai **antes** do que já devia estar na tela.

> [!atencao] Ler código dos outros
>
> Escolha uma função que você usa, como `CheckCollisionRecs`, e leia só ela. Cinco minutos. Na semana seguinte, outra. Quem tenta ler os quarenta mil de uma vez para no primeiro arquivo.
