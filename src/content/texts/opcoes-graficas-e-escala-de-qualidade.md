> [!definicao]
>
> **Escala de qualidade** é fazer o mesmo jogo caber em aparelhos fracos e aproveitar os fortes. Ela aparece para a pessoa como o menu de opções gráficas, e pode agir **sozinha**, quadro a quadro, com a resolução dinâmica.

> [!analogia] A festa com orçamento
>
> Dona Lia prepara a festa do neto e o dinheiro encurtou. Ela não corta um pouco de cada coisa. Tira as **bolas de gás** do quintal do fundo, que ninguém veria, e troca o guardanapo estampado pelo liso. O **bolo** fica. No fim, os convidados nem percebem que houve corte.

```animacao
festa-com-orcamento-cpp
```

## O que pesa e o que aparece

Os custos variam de jogo para jogo. Use a tabela como ponto de partida e **meça** no seu:

| Opção | Peso | A pessoa nota? |
| --- | --- | --- |
| Resolução interna | Muito alto, placa de vídeo | Sim, nitidez |
| [Sombras](/conceitos/sombras-em-jogos) | Alto, nas duas | Da média para a máxima, pouco |
| Reflexos e luz por [ray tracing](/conceitos/ray-tracing-a-ideia) | Muito alto | Em algumas cenas |
| [Oclusão de ambiente](/conceitos/oclusao-de-ambiente-e-luz-global) | Médio | Pouco |
| Distância do que se vê | Médio, processador | Em mundo aberto, sim |
| Qualidade das texturas | Baixo, **se couber na memória** | Sim |
| Anti-aliasing | De baixo a médio | Sim, nas bordas |
| Quantidade de partículas | Varia com a cena | Só em explosões |

A textura é um caso à parte: ela quase não gasta tempo, gasta **memória de vídeo**. Quando não cabe, o jogo trava em soluços.

## Níveis prontos são dados

Um nível é uma linha de tabela. Guarde em um arquivo, e a equipe ajusta sem recompilar:

```cpp niveis.cpp
#include <array>
#include <print>

struct Qualidade {
  const char* nome;
  float escala;                                                 // da resolução da tela
  int sombra;                                                   // lado do mapa de sombras
  float distancia;                                              // metros visíveis
  int particulas;
};

constexpr std::array niveis{
    Qualidade{"baixa", 0.67f, 512, 80, 200},
    Qualidade{"média", 0.85f, 1024, 150, 800},
    Qualidade{"alta", 1.00f, 2048, 300, 2000},
};

const Qualidade& sugerir(float msNaMedia, float alvoMs) {       // mediu uma cena no nível médio
  if (msNaMedia > alvoMs) return niveis[0];
  if (msNaMedia > alvoMs * 0.6f) return niveis[1];
  return niveis[2];
}

int main() {
  for (float ms : {24.0f, 13.5f, 6.0f})
    std::println("a cena de teste levou {:>4} ms: sugerir \"{}\"", ms, sugerir(ms, 16.6f).nome);
}
```

```bash
g++ -std=c++23 -Wall -Wextra niveis.cpp -o niveis && ./niveis
```

```text saída
a cena de teste levou   24 ms: sugerir "baixa"
a cena de teste levou 13.5 ms: sugerir "média"
a cena de teste levou    6 ms: sugerir "alta"
```

Repare no método: desenhar uma cena por uns segundos e **medir**. Reconhecer a placa pelo nome parece mais direto, mas a lista envelhece a cada lançamento. Use a medida para **sugerir**, e deixe a pessoa decidir.

## Resolução dinâmica

Mesmo na máquina certa, uma explosão pode estourar o tempo. O jogo então desenha alguns quadros com menos pixels, e sobe de novo quando a cena acalma. O jogador percebe muito mais uma travada do que um cenário um pouco mais macio:

```cpp dinamica.cpp
#include <algorithm>
#include <cmath>
#include <print>

int main() {
  const float alvo = 15.0f;                                     // ms, com folga para os 16,6
  float escala = 1.0f;
  for (int q = 1; q <= 12; ++q) {
    const float peso = q >= 3 && q <= 7 ? 24.0f : 14.0f;        // explosão do quadro 3 ao 7
    const float ms = 2.0f + peso * escala * escala;             // o custo segue a área de pixels
    std::println("quadro {:>2}: escala {:.2f}  {:>4.1f} ms {}", q, escala, ms, ms > 16.6f ? "atrasou" : "");
    const float ideal = escala * std::sqrt(alvo / ms);
    const float passo = ideal < escala ? 1.0f : 0.15f;          // desce rápido, sobe devagar
    escala = std::clamp(escala + (ideal - escala) * passo, 0.5f, 1.0f);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra dinamica.cpp -o dinamica && ./dinamica
```

```text saída
quadro  1: escala 1.00  16.0 ms 
quadro  2: escala 0.97  15.1 ms 
quadro  3: escala 0.96  24.3 ms atrasou
quadro  4: escala 0.76  15.8 ms 
quadro  5: escala 0.74  15.1 ms 
quadro  6: escala 0.74  15.0 ms 
quadro  7: escala 0.74  15.0 ms 
quadro  8: escala 0.74   9.6 ms 
quadro  9: escala 0.76  10.2 ms 
quadro 10: escala 0.79  10.7 ms 
quadro 11: escala 0.81  11.2 ms 
quadro 12: escala 0.83  11.6 ms 
```

O custo deste exemplo é uma fórmula, para você ver o mecanismo. No jogo, `ms` vem do tempo medido na placa de vídeo.

Três decisões dele aparecem em todo jogo:

- **raiz quadrada**, porque o custo depende da área: metade da largura e da altura é um quarto dos pixels;
- **descer rápido e subir devagar**, para a imagem não ficar pulsando;
- **um piso**, aqui 0,5, abaixo do qual a imagem fica ruim demais.

Ela só ajuda quando o [gargalo é a placa de vídeo](/conceitos/gargalo-de-cpu-ou-de-gpu-em-cpp). Se o processador está atrasado, diminuir pixels não muda nada. A interface fica fora disso: desenhe-a sempre na resolução cheia, para o texto não embaçar. Técnicas de [upscaling](/conceitos/upscaling-dlss-fsr-e-xess) ampliam a imagem com mais capricho.

## Um menu que ajuda

- Explique cada opção em uma frase e diga se pesa na placa ou no processador.
- Mostre o resultado na hora, com a cena ao fundo.
- Ao trocar a resolução, peça confirmação e volte sozinho depois de alguns segundos.
- Separe o que é **desempenho** do que é **conforto**: tremor de câmera, desfoque de movimento e campo de visão merecem opção sempre, em qualquer nível. Veja [Acessibilidade](/conceitos/acessibilidade-em-jogos).

> [!atencao] Qualidade que vira vantagem
>
> Se no nível baixo a grama some, o inimigo deitado nela aparece. Logo todo competidor joga no mínimo, e o jogo fica feio para todos. O que esconde, atrapalha ou protege um jogador precisa existir em todos os níveis.
