> [!definicao]
>
> Cada tela tem um **tamanho** (quantos pixels) e uma **proporção** (a forma: larga, quadrada, comprida). O jogo precisa ficar certo em todas. O caminho comum é desenhar em uma **resolução virtual**, de tamanho fixo, e ajustar o resultado à tela de verdade.

> [!analogia] A toalha e as mesas
>
> Dona Lia tem uma toalha bonita, bordada, de 2 metros por 1. Em uma mesa igual, serve perfeitamente. Em uma mesa **mais comprida**, aparece madeira nas pontas. Esticar o tecido deforma o bordado. Ela pode aceitar a madeira à mostra ou ter uma toalha com **pano a mais**, que cobre o resto.

```animacao
toalha-e-as-mesas-cpp
```

## A conta

Calcule quanto caberia ampliar na largura e na altura. Use o **menor** dos dois: assim nada fica de fora. O que sobrar vira faixa.

```cpp encaixe.cpp
#include <algorithm>
#include <print>

struct Encaixe { float escala, sobraX, sobraY; };

constexpr float LARGURA = 640, ALTURA = 360;                    // a resolução virtual

Encaixe encaixar(float telaL, float telaA) {
  const float e = std::min(telaL / LARGURA, telaA / ALTURA);
  return {e, (telaL - LARGURA * e) / 2, (telaA - ALTURA * e) / 2};
}

int main() {
  struct { const char* nome; float l, a; } telas[] = {
      {"TV Full HD", 1920, 1080}, {"Steam Deck", 1280, 800}, {"monitor ultralargo", 3440, 1440},
      {"celular deitado", 2400, 1080}, {"monitor antigo", 1024, 768}};
  for (auto& t : telas) {
    const auto e = encaixar(t.l, t.a);
    std::println("{:<19} {:>4}x{:<4}  amplia {:.2f}  faixas: {:>3.0f} dos lados, {:>2.0f} em cima e embaixo",
                 t.nome, t.l, t.a, e.escala, e.sobraX, e.sobraY);
  }

  const auto e = encaixar(1280, 800);                           // o clique, de volta ao jogo
  std::println("clique em (640, 400) no Deck = ({:.0f}, {:.0f}) no jogo", (640 - e.sobraX) / e.escala, (400 - e.sobraY) / e.escala);
}
```

```bash
g++ -std=c++23 -Wall -Wextra encaixe.cpp -o encaixe && ./encaixe
```

```text saída
TV Full HD          1920x1080  amplia 3.00  faixas:   0 dos lados,  0 em cima e embaixo
Steam Deck          1280x800   amplia 2.00  faixas:   0 dos lados, 40 em cima e embaixo
monitor ultralargo  3440x1440  amplia 4.00  faixas: 440 dos lados,  0 em cima e embaixo
celular deitado     2400x1080  amplia 3.00  faixas: 240 dos lados,  0 em cima e embaixo
monitor antigo      1024x768   amplia 1.60  faixas:   0 dos lados, 96 em cima e embaixo
clique em (640, 400) no Deck = (320, 180) no jogo
```

A última linha é a que todo mundo esquece. O mouse e o dedo chegam em pixels da tela. Sem desfazer a conta, o botão aparece em um lugar e **funciona em outro**.

Na raylib, desenhe em uma `RenderTexture2D` de 640 por 360 e, no fim do quadro, pinte-a na janela com esse encaixe.

## O que fazer com a sobra

| Saída | Serve para | Cuidado |
| --- | --- | --- |
| Faixas pretas (*letterbox*) | Jogos de quebra-cabeça, pixel art | Em telas muito largas, sobra bastante |
| Mostrar mais mundo | Plataforma, estratégia, 3D | Quem tem tela larga vê o inimigo antes |
| Cortar as bordas | Fundos e telas de abertura | Nada importante perto da borda |
| Esticar | Nada | Círculos viram ovos |

Em jogos competitivos, muitos limitam a largura para que ninguém leve vantagem. Em 3D, combina-se o **campo de visão vertical** fixo, e a tela larga mostra mais dos lados.

Em pixel art, use só escalas **inteiras**: 2, 3, 4. Com 2,67, alguns pixels ficam mais gordos que outros, e a imagem treme ao andar.

## A interface tem âncoras

Não escreva "a vida fica em x 20 e as baterias em x 560". Diga "a vida fica no **canto superior esquerdo**, a 20 da borda". Cada elemento guarda a que canto pertence, e a posição sai do tamanho atual.

Use também a **área segura**. Celulares têm a câmera no meio da tela e cantos arredondados. Algumas TVs cortam a borda. A SDL informa a parte livre com `SDL_GetWindowSafeArea`. Fora dela, só enfeite.

## O desenho do botão

"Aperte A" confunde quem segura um controle de PlayStation, onde o botão daquele lugar é o X. Pior: no controle da Nintendo, o A fica **onde o da Xbox tem o B**.

| Posição no controle | Xbox | PlayStation | Nintendo |
| --- | --- | --- | --- |
| Embaixo | A | ✕ | B |
| À direita | B | ○ | A |
| À esquerda | X | □ | Y |
| Em cima | Y | △ | X |

Programe pela **posição**: a SDL chama o botão de baixo de `SDL_GAMEPAD_BUTTON_SOUTH`. Para o desenho na tela, pergunte com `SDL_GetGamepadButtonLabel` o que está impresso ali.

E acompanhe a **última** entrada usada. Mexeu no mouse, mostre teclas; tocou no controle, mostre botões:

```cpp ultima.cpp
#include <cmath>
#include <print>

enum class Fonte { Teclado, Controle };
struct Sinal { Fonte fonte; float forca; };

int main() {
  Fonte atual = Fonte::Teclado;
  for (Sinal s : {Sinal{Fonte::Controle, 0.04f}, {Fonte::Controle, 1.0f}, {Fonte::Teclado, 1.0f}}) {
    if (std::abs(s.forca) > 0.3f) atual = s.fonte;             // ignora a alavanca que treme sozinha
    std::println("força {:.2f} -> mostrar {}", s.forca, atual == Fonte::Teclado ? "[Espaço]" : "(botão de baixo)");
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra ultima.cpp -o ultima && ./ultima
```

```text saída
força 0.04 -> mostrar [Espaço]
força 1.00 -> mostrar (botão de baixo)
força 1.00 -> mostrar [Espaço]
```

Sem o limite de 0,3, uma alavanca gasta ficaria piscando os desenhos enquanto a pessoa joga no teclado.

> [!atencao] Medir em uma tela só
>
> Na de 1920 por 1080 do escritório, tudo combina. Deixe a janela **redimensionável** durante o desenvolvimento e puxe a borda com o mouse de vez em quando. Um segundo disso mostra mais erros de interface do que uma tarde lendo código.
