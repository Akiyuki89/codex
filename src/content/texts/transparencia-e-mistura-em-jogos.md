> [!definicao]
>
> **Mistura** (*blending*) é combinar a cor que acabou de ser calculada com a que **já está na tela**. Com ela se fazem vidro, fumaça, água e fogo. Como o resultado depende do que estava embaixo, a **ordem** dos desenhos volta a importar.

> [!analogia] As folhas de celofane
>
> Ponha um celofane **vermelho** sobre o papel branco, e em cima dele um **azul** meio opaco. O azul domina. Inverta as folhas: agora o vermelho domina. São as mesmas duas folhas, e o resultado mudou porque **quem está por cima** manda mais.

```animacao
folhas-de-celofane-cpp
```

## A conta

Com opacidade **a**, de 0 a 1:

resultado = nova × a + antiga × (1 − a)

```cpp vidros.cpp
#include <print>

struct Cor { float r, g, b; };

Cor sobre(Cor nova, float a, Cor antiga) {
  return {nova.r * a + antiga.r * (1 - a), nova.g * a + antiga.g * (1 - a), nova.b * a + antiga.b * (1 - a)};
}
Cor somar(Cor nova, Cor antiga) { return {nova.r + antiga.r, nova.g + antiga.g, nova.b + antiga.b}; }

void dizer(const char* nome, Cor c) { std::println("{:<28} ({:.2f}, {:.2f}, {:.2f})", nome, c.r, c.g, c.b); }

int main() {
  const Cor fundo{1, 1, 1}, vermelho{1, 0, 0}, azul{0, 0, 1};
  dizer("vermelho, depois azul:", sobre(azul, 0.6f, sobre(vermelho, 0.6f, fundo)));
  dizer("azul, depois vermelho:", sobre(vermelho, 0.6f, sobre(azul, 0.6f, fundo)));

  const Cor noite{0.05f, 0.05f, 0.1f}, fogo{0.5f, 0.2f, 0}, fagulha{0.3f, 0.3f, 0.1f};
  dizer("fogo, depois fagulha:", somar(fagulha, somar(fogo, noite)));
  dizer("fagulha, depois fogo:", somar(fogo, somar(fagulha, noite)));
}
```

```bash
g++ -std=c++23 -Wall -Wextra vidros.cpp -o vidros && ./vidros
```

```text saída
vermelho, depois azul:       (0.40, 0.16, 0.76)
azul, depois vermelho:       (0.76, 0.16, 0.40)
fogo, depois fagulha:        (0.85, 0.55, 0.20)
fagulha, depois fogo:        (0.85, 0.55, 0.20)
```

Com a mistura comum, trocar a ordem deu outra cor. **Somando**, deu igual.

| Mistura | `glBlendFunc` | Uso |
| --- | --- | --- |
| Comum | `GL_SRC_ALPHA, GL_ONE_MINUS_SRC_ALPHA` | Vidro, fumaça, interface |
| Pré-multiplicada | `GL_ONE, GL_ONE_MINUS_SRC_ALPHA` | A mesma coisa, com bordas mais limpas |
| Aditiva | `GL_ONE, GL_ONE` | Fogo, raio, brilho, holograma |
| Multiplicar | `GL_DST_COLOR, GL_ZERO` | Vidro colorido, sombra pintada |

## A ordem do quadro

**Desenhar uma cena com vidros**

```fluxo
Opacos | Em qualquer ordem, testando e gravando profundidade
Céu | Só onde nada foi pintado
Transparentes | Do mais distante ao mais próximo, sem gravar profundidade
Efeitos somados | Fogo e faíscas, em qualquer ordem
```

Por que não gravar profundidade? Porque um vidro próximo, desenhado antes, **recusaria** o que está atrás dele, e no lugar apareceria um buraco. Ele continua **testando**: um vidro atrás do muro não deve aparecer.

```cpp
glEnable(GL_BLEND);
glDepthMask(GL_FALSE);                // testa, mas não grava
desenharDoLongeAoPerto(vidros);
glDepthMask(GL_TRUE);                 // devolva ao que estava
glDisable(GL_BLEND);
```

## Ordenar objetos, não pontos

A distância usada costuma ser a do **centro** do objeto. Isso falha em dois casos: objetos que se atravessam, e um objeto grande com um pequeno dentro. O copo com água é o clássico.

Algumas saídas: dividir o objeto em partes, desenhar primeiro as faces de trás e depois as da frente, ou usar uma técnica que não depende de ordem (*order-independent transparency*), com um custo maior de memória.

Na prática, a maioria dos jogos **evita o problema**: poucos vidros, e nunca um atravessando o outro.

## Recorte não é transparência

Folhas, cabelo e grade têm pontos que existem e pontos que não existem. Não há meio-termo, então não precisa de mistura nem de ordem. O shader lê a opacidade e **descarta**:

```glsl
if (texture(imagem, uv).a < 0.5) discard;
```

O ponto descartado não pinta nem grava profundidade. Os outros são opacos comuns. A borda fica serrilhada, e o MSAA com *alpha to coverage* suaviza.

Um truque bonito usa recorte para **fingir** transparência: descartar os pontos em padrão de xadrez. De longe, parece meio transparente. Muitos jogos fazem isso quando a câmera encosta no personagem.

## Bordas escuras nas imagens

Uma folha verde com fundo transparente às vezes ganha um contorno preto. O ponto invisível ao lado tem cor preta gravada, e o [filtro](/conceitos/texturas-filtros-e-mipmaps) mistura os dois.

Com a cor **pré-multiplicada** pela opacidade (o verde de 50% já gravado como meio verde), a mistura dá certo, e a mesma configuração serve também para a aditiva. Vale a pena adotar no projeto inteiro.

> [!atencao] Vinte camadas de fumaça
>
> Cada partícula grande pinta muitos pontos, e nenhuma esconde a outra. Vinte nuvens uma sobre a outra são vinte vezes o trabalho naquele pedaço, e o jogo engasga **só quando você chega perto da explosão**. Use menos partículas, menores, ou desenhe a fumaça em metade da resolução.
