> [!definicao]
>
> **Acessibilidade** é fazer o jogo caber em mais corpos e situações: quem enxerga pouco, não ouve, não distingue certas cores, joga com uma mão, se cansa depressa, tem enjoo com movimento. Trata-se de tirar as barreiras **que não são o desafio**. O desafio fica.

> [!analogia] A rampa na calçada
>
> A rampa foi feita para a cadeira de rodas. Repare em quem a usa: o carrinho de bebê, a mala de viagem, o entregador, a senhora de bengala, a pessoa que torceu o pé **ontem**. Ninguém acha que a rampa estraga a calçada. E fazê-la junto com a obra custa quase nada; quebrar o concreto depois custa caro.

```animacao
rampa-na-calcada-cpp
```

## Barreira ou desafio?

Pular no tempo certo é o desafio do jogo de plataforma. Ler um texto de letra miúda não é. Segurar um botão por quarenta minutos não é. Distinguir o fio vermelho do verde não é. Faça essa pergunta para cada obstáculo, e a lista do que corrigir aparece sozinha.

## Ver

Cerca de 1 em cada 12 homens e 1 em cada 200 mulheres têm alguma dificuldade com cores, mais frequente entre vermelho e verde. A solução é dar um **segundo sinal**: formato, símbolo, texto, posição. O inimigo é vermelho **e** tem pontas; o aliado é azul **e** tem um círculo.

Filtros de cor sobre a tela inteira ajudam pouco. Deixar escolher a cor de cada coisa importante ajuda mais.

Para texto, o **contraste** tem uma conta. Vai de 1 (igual ao fundo) a 21 (preto no branco), e a recomendação para texto comum é de pelo menos **4,5**:

```cpp contraste.cpp
#include <algorithm>
#include <cmath>
#include <print>

struct Cor { const char* nome; int r, g, b; };

double luz(const Cor& c) {                       // luminância relativa, da norma WCAG
  auto canal = [](int v) { double x = v / 255.0; return x <= 0.04045 ? x / 12.92 : std::pow((x + 0.055) / 1.055, 2.4); };
  return 0.2126 * canal(c.r) + 0.7152 * canal(c.g) + 0.0722 * canal(c.b);
}
double contraste(const Cor& a, const Cor& b) {
  double x = luz(a), y = luz(b);
  return (std::max(x, y) + 0.05) / (std::min(x, y) + 0.05);
}

int main() {
  const Cor fundo{"azul-escuro", 0, 82, 172};
  for (const Cor& c : {Cor{"branco", 255, 255, 255}, Cor{"amarelo", 253, 249, 0}, Cor{"verde", 0, 228, 48}, Cor{"vermelho", 230, 41, 55}, Cor{"cinza", 130, 130, 130}}) {
    const double k = contraste(c, fundo);
    std::println("{:<9} no fundo {}: {:>4.1f}  {}", c.nome, fundo.nome, k, k >= 4.5 ? "bom" : k >= 3 ? "só para letra grande" : "ruim");
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra contraste.cpp -o contraste && ./contraste
```

```text saída
branco    no fundo azul-escuro:  7.5  bom
amarelo   no fundo azul-escuro:  6.7  bom
verde     no fundo azul-escuro:  4.3  só para letra grande
vermelho  no fundo azul-escuro:  1.7  ruim
cinza     no fundo azul-escuro:  1.9  ruim
```

O vermelho sobre azul "aparece" para muita gente, e a conta mostra que a diferença de **claridade** é mínima. Sobre a cena do jogo, que muda o tempo todo, ponha uma faixa escura meio transparente atrás do texto.

O tamanho também tem referência. As diretrizes de acessibilidade do Xbox pedem, a 1080 linhas, no mínimo **26 pontos** para jogo de console e **18** para computador, com opção de aumentar até o dobro.

## Ouvir

Legenda em todas as falas, com o nome de quem fala. Sons que **informam** também precisam de sinal visual: passos atrás de você, tiro à esquerda. Uma seta na borda da tela resolve. Dê controles separados para música, efeitos e vozes, porque muita gente entende a fala só quando a música abaixa.

## Mexer as mãos

| Barreira | Opção |
| --- | --- |
| Botão longe ou doloroso | Remapear tudo, inclusive no controle |
| Segurar por muito tempo | Alternar: um toque liga, outro desliga |
| Apertar depressa muitas vezes | Segurar no lugar de martelar |
| Mirar com precisão | Ajuda de mira regulável |
| Duas mãos ao mesmo tempo | Jogar só com um lado do controle |

"Segurar ou alternar" custa poucas linhas quando a [ação](/conceitos/acoes-no-lugar-de-teclas) já está separada da tecla:

```cpp alternar.cpp
#include <print>
#include <string_view>

class Sustentado {                               // correr, agachar, mirar
 public:
  explicit Sustentado(bool alternar) : alternar_(alternar) {}
  bool passo(bool embaixo) {
    const bool apertou = embaixo && !antes_;
    antes_ = embaixo;
    if (!alternar_) return ligado_ = embaixo;
    if (apertou) ligado_ = !ligado_;
    return ligado_;
  }

 private:
  bool alternar_, ligado_ = false, antes_ = false;
};

int main() {
  const std::string_view dedo = "..XX......XX....XXXXXX..";
  std::println("dedo      {}", dedo);
  for (bool alternar : {false, true}) {
    Sustentado s(alternar);
    std::print("{}", alternar ? "alternar  " : "segurar   ");
    for (char c : dedo) std::print("{}", s.passo(c == 'X') ? '=' : '.');
    std::println("");
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra alternar.cpp -o alternar && ./alternar
```

```text saída
dedo      ..XX......XX....XXXXXX..
segurar   ..==......==....======..
alternar  ..========......========
```

## Entender e não passar mal

- Deixe avançar os textos no próprio ritmo, e rever a última fala.
- Mostre o objetivo atual a qualquer momento.
- Permita desligar tremor, borrão de movimento e balanço da câmera.
- Nada de clarões repetidos: no máximo três por segundo, por causa da epilepsia fotossensível.
- Pausa em qualquer lugar, inclusive nas cenas.

## Ajustar a dificuldade

Um **modo assistido** separa a dificuldade em botões: velocidade do jogo, vida extra, tempo para reagir, pular um trecho. É melhor que um "fácil" só, porque cada pessoa precisa de uma coisa. Escreva o texto sem julgamento, e não tire as conquistas de quem usa. Ninguém sai perdendo com o jogo de outra pessoa.

A velocidade a 80% é uma das opções mais úteis, e quase de graça se você já tem o [tempo do jogo](/conceitos/pausa-camera-lenta-e-tempo-do-jogo) separado do relógio.

## Onde pôr

As opções aparecem **antes** da primeira cena, com letra grande e leitura em voz alta se o sistema permitir. De nada serve uma opção de legenda escondida depois de um filme de cinco minutos sem legenda.

> [!nao] Chame quem precisa
>
> Uma hora assistindo a alguém com deficiência jogar mostra mais do que qualquer lista. Listas ajudam a começar: as *Game Accessibility Guidelines* e as diretrizes do Xbox são públicas e gratuitas. E quem testa deve ser pago, como qualquer especialista.

> [!atencao] Deixar para o fim
>
> Trocar a cor é rápido. Aumentar o texto em 50% quando cem telas foram desenhadas sem folga quebra todas. Ponha escala de texto, remapeamento e sinal duplo na **primeira** versão, mesmo que feios.
