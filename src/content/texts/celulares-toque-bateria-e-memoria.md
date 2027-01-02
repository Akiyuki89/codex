> [!definicao]
>
> No **celular**, o jogo em C++ é o mesmo por dentro. Mudam três coisas em volta: a entrada é o **toque**, a energia vem de uma **bateria**, e a memória é dividida com os outros aplicativos, sob as ordens do sistema.

> [!analogia] O brinquedo a pilha
>
> Na bancada, seu Tião testa o robô ligado na **tomada**, e ele dança o dia inteiro. Na mão da criança, funciona a **pilha**. Se as luzes ficarem sempre no máximo, acaba em uma hora e ainda esquenta. Ele refaz o projeto: luz forte só quando o robô se mexe.

```animacao
brinquedo-a-pilha-cpp
```

## Como o C++ chega lá

| Sistema | Ferramenta | Observação |
| --- | --- | --- |
| Android | NDK, no Android Studio | Seu código vira uma biblioteca `.so` dentro do aplicativo |
| iOS e iPadOS | Xcode, em um Mac | O C++ compila junto com o resto |

Na prática, quase ninguém começa do zero: SDL, raylib (no Android) e as engines trazem o projeto pronto. Publicar pede conta de desenvolvedor na Google Play e na App Store.

Um cuidado atual no Android: aparelhos novos entregam memória em páginas de **16 KB**, e a Google Play exige que as bibliotecas em C++ sejam montadas para isso. O NDK 28 já faz por padrão. Uma biblioteca antiga de outra empresa pode reprovar o aplicativo inteiro.

## Toque não é mouse

- **Não existe "passar por cima"** (*hover*): ou o dedo toca, ou não há informação.
- **São vários ao mesmo tempo.** Cada dedo recebe um número, que dura do toque até ele sair.
- **Ele tapa a tela.** Não ponha a informação embaixo do polegar.
- **Ele erra.** O Google recomenda alvos de pelo menos 48 dp, perto de 9 milímetros; a Apple, 44 pontos.

O **dp** é uma medida que não depende da quantidade de pixels: 48 dp têm quase o mesmo tamanho no dedo em qualquer aparelho. Converte-se com `pixels = dp × dpi ÷ 160`.

## Um controle na tela

O polegar encosta em qualquer ponto da metade esquerda, e dali nasce a alavanca. Um segundo dedo, na direita, pula. O segredo é **guardar o número do dedo**:

```cpp toque.cpp
#include <cmath>
#include <print>

enum class Fase { Desceu, Moveu, Subiu };
struct Toque { Fase fase; int dedo; float x, y; };             // x e y de 0 a 1, como na SDL

class ControleNaTela {
  int dedoAlavanca = -1;
  float cx = 0, cy = 0;
 public:
  float dx = 0, dy = 0;
  bool pulou = false;

  void receber(const Toque& t) {
    if (t.fase == Fase::Desceu) {
      if (t.x < 0.5f && dedoAlavanca < 0) { dedoAlavanca = t.dedo; cx = t.x; cy = t.y; }
      else if (t.x >= 0.5f) pulou = true;
    } else if (t.dedo == dedoAlavanca) {
      if (t.fase == Fase::Subiu) { dedoAlavanca = -1; dx = dy = 0; return; }
      constexpr float raio = 0.10f;
      dx = (t.x - cx) / raio;
      dy = (t.y - cy) / raio;
      const float tamanho = std::hypot(dx, dy);
      if (tamanho > 1) { dx /= tamanho; dy /= tamanho; }       // não passa de 1
    }
  }
};

int main() {
  const Toque fita[] = {{Fase::Desceu, 7, 0.20f, 0.70f}, {Fase::Moveu, 7, 0.25f, 0.70f},
                        {Fase::Desceu, 9, 0.85f, 0.80f}, {Fase::Moveu, 7, 0.45f, 0.70f},
                        {Fase::Subiu, 9, 0.85f, 0.80f},  {Fase::Subiu, 7, 0.45f, 0.70f}};
  ControleNaTela c;
  for (auto& t : fita) {
    c.pulou = false;
    c.receber(t);
    std::println("dedo {}: alavanca ({:>4.1f}, {:.1f}){}", t.dedo, c.dx, c.dy, c.pulou ? "  PULA" : "");
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra toque.cpp -o toque && ./toque
```

```text saída
dedo 7: alavanca ( 0.0, 0.0)
dedo 7: alavanca ( 0.5, 0.0)
dedo 9: alavanca ( 0.5, 0.0)  PULA
dedo 7: alavanca ( 1.0, 0.0)
dedo 9: alavanca ( 1.0, 0.0)
dedo 7: alavanca ( 0.0, 0.0)
```

O dedo 9 pulou e saiu, e a alavanca do dedo 7 continuou de onde estava. Um código que usasse "o último toque" jogaria o Faísca para a direita da tela.

## Bateria e calor

O aparelho não tem ventilador. Ao esquentar, o sistema **diminui a velocidade** do processador, e o jogo que rodava a 60 quadros cai para 40 depois de dez minutos. Um teste de um minuto não mostra isso.

| Medida | Por que ajuda |
| --- | --- |
| Limite de 30 quadros em menus e telas paradas | Trabalho pela metade |
| Não redesenhar o que não mudou | A placa de vídeo descansa |
| Desenhar em resolução menor e ampliar | Menos pixels por quadro |
| [Texturas comprimidas](/conceitos/compressao-de-texturas-em-jogos) em ASTC | Menos memória lida, menos energia |
| Nada de conferir a rede a cada quadro | O rádio gasta muito |

Um bom alvo não é o máximo que o aparelho alcança, e sim o que ele **sustenta** por meia hora.

## O sistema manda no jogo

Uma ligação chega. A pessoa troca de aplicativo. O sistema avisa o jogo, e pode encerrá-lo dali a pouco para liberar memória, **sem outro aviso**:

**O que fazer em cada aviso**

```fluxo
Vai para o fundo | Pausar, parar o som e SALVAR agora
Está no fundo | Nenhum desenho: o sistema encerra quem insiste
Pouca memória | Soltar texturas e sons que dá para carregar de novo
Voltou | Recriar o que a placa de vídeo perdeu e esperar um toque para seguir
```

Na SDL, esses avisos são eventos como `SDL_EVENT_WILL_ENTER_BACKGROUND` e `SDL_EVENT_LOW_MEMORY`. Os primeiros precisam ser tratados na hora, por uma função registrada com `SDL_AddEventWatch`: quando a fila for lida, pode ser tarde.

> [!atencao] Testar só no aparelho da equipe
>
> O celular do programador é novo e caro. Boa parte dos jogadores usa um de três ou quatro anos, com pouca memória livre e a tela riscada. Arrume um desses, usado, e jogue nele toda semana.
