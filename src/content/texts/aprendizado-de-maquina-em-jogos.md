> [!definicao]
>
> Nas técnicas anteriores, uma pessoa escreve as regras. No **aprendizado de máquina** (em inglês, *machine learning*), o programa **descobre** as regras a partir de exemplos ou de tentativas. Em jogos, a forma mais natural é o **aprendizado por reforço**: agir, receber um prêmio ou um castigo e ajustar.

> [!analogia] O petisco do cachorro
>
> Ninguém explica "senta" ao cachorro. Ele tenta várias coisas. Quando o traseiro encosta no chão, ganha um **petisco**. Na vez seguinte, tenta aquilo mais cedo. Com semanas de treino, senta antes de você terminar a palavra. Ele não sabe o que é obedecer. Sabe **o que costuma vir depois** de cada coisa que faz.

```animacao
petisco-do-cachorro-cpp
```

## Uma tabela de notas

O Faísca está em uma grade, sem mapa. Cada passo custa um pouquinho, cair no buraco custa muito, chegar à bateria dá o prêmio. Ele guarda uma nota para cada par **lugar e direção**. Depois de cada passo, corrige a nota:

**nota += 0,5 × (prêmio + 0,95 × melhor nota do lugar novo − nota)**

O 0,95 faz o prêmio **vazar para trás**: a casa vizinha da bateria fica boa, depois a vizinha da vizinha, até a partida. Esse método se chama **Q-learning**.

Falta uma peça. Se ele só repetir o que já conhece, nunca acha um caminho melhor. Por isso, às vezes, faz algo **sorteado**.

```cpp aprender.cpp
#include <algorithm>
#include <array>
#include <print>
#include <random>
#include <string>
#include <vector>

const std::vector<std::string> MAPA{"F..O....",            // F partida, O buraco, B bateria, # parede
                                    ".#...##.",
                                    ".#.#....",
                                    ".#.#.#O.",
                                    "...O.#.B"};
constexpr int L = 5, C = 8;
constexpr int DL[] = {-1, 1, 0, 0}, DC[] = {0, 0, -1, 1};    // cima, baixo, esquerda, direita

int main() {
  std::vector<std::array<float, 4>> nota(L * C);             // começa sabendo nada
  std::mt19937 sorte(1);
  std::uniform_real_distribution<float> moeda(0, 1);

  // Um passo no mundo: devolve onde parou, o prêmio e se acabou.
  auto andar = [](int casa, int acao) {
    int l = casa / C + DL[acao], c = casa % C + DC[acao];
    if (l < 0 || c < 0 || l >= L || c >= C || MAPA[l][c] == '#') return std::tuple{casa, -1.0f, false};
    char o = MAPA[l][c];
    return std::tuple{l * C + c, o == 'B' ? 50.0f : o == 'O' ? -50.0f : -1.0f, o == 'B' || o == 'O'};
  };
  auto melhor = [&](int casa) { return int(std::ranges::max_element(nota[casa]) - nota[casa].begin()); };

  int chegou = 0, caiu = 0;
  for (int t = 1; t <= 2000; ++t) {
    const float curiosidade = std::max(0.05f, 1 - t / 1000.0f);   // muita no começo, pouca no fim
    int casa = 0;
    for (int p = 0; p < 100; ++p) {
      int acao = moeda(sorte) < curiosidade ? int(sorte() % 4) : melhor(casa);
      auto [nova, premio, fim] = andar(casa, acao);
      float futuro = fim ? 0 : nota[nova][melhor(nova)];
      nota[casa][acao] += 0.5f * (premio + 0.95f * futuro - nota[casa][acao]);
      casa = nova;
      if (fim) { ++(premio > 0 ? chegou : caiu); break; }
    }
    if (t % 400 == 0) {
      std::println("tentativas até {:>4}: chegou {:>3}, caiu {:>3}", t, chegou, caiu);
      chegou = caiu = 0;
    }
  }
  constexpr std::string_view SETA[] = {"↑", "↓", "←", "→"};
  for (int i = 0; i < L * C; ++i) {
    char o = MAPA[i / C][i % C];
    if (o == '.' || o == 'F') std::print("{}", SETA[melhor(i)]);
    else std::print("{}", o == '#' ? "█" : o == 'O' ? "O" : "B");
    if (i % C == C - 1) std::println("");
  }
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra aprender.cpp -o aprender && ./aprender
```

```text saída
tentativas até  400: chegou  57, caiu 337
tentativas até  800: chegou 240, caiu 160
tentativas até 1200: chegou 364, caiu  36
tentativas até 1600: chegou 383, caiu  17
tentativas até 2000: chegou 377, caiu  23
→→↓O→→→↓
↑█→→↓██↓
↑█↑█→→→↓
↑█↑█↑█O↓
↑→↑O↑█↑B
```

Nas primeiras 400 tentativas ele quase sempre cai. No fim, as setas formam um caminho da partida até a bateria. **Ninguém escreveu esse caminho.** Mude o mapa, rode de novo, e sai outro.

## Da tabela para a rede neural

A tabela tem uma linha por situação. Este mapa tem 40 casas. Um jogo de verdade tem posição, vida, inimigos, munição: mais combinações do que cabem em qualquer memória. A saída é trocar a tabela por uma [rede neural](/conceitos/rede-neural-densa), que recebe a situação em números e **calcula** as notas, aproveitando o que aprendeu em situações parecidas.

O treino leva de horas a semanas, com muitas cópias do jogo rodando sem imagem e acelerado. Para isso, a [lógica separada do desenho](/conceitos/o-laco-do-jogo-na-pratica) deixa de ser capricho e vira exigência.

## Treinar fora, usar dentro

**O caminho comum**

```fluxo
Simular | Muitas partidas aceleradas, sem tela
Treinar | Em Python, com uma biblioteca própria para isso
Exportar | A rede pronta vira um arquivo, muitas vezes no formato ONNX
Rodar | No jogo em C++, uma biblioteca como o ONNX Runtime faz as contas
```

Dentro do jogo nada mais é aprendido. Ele recebe números, multiplica e escolhe uma ação. A Unity oferece o ML-Agents para o treino, e a Unreal tem um plugin chamado Learning Agents. Confira o estado atual deles antes de contar com um.

## Onde vale a pena

| Uso | Combina? |
| --- | --- |
| Testar o jogo: robôs que jogam mil partidas atrás de defeitos e desequilíbrio | Muito |
| Adversário de corrida ou de tabuleiro | Sim: o objetivo é claro |
| Escolher a próxima pose de animação | Sim, junto de [motion matching](/conceitos/motion-matching-em-jogos) |
| Inimigo comum de uma fase de ação | Raramente |

O motivo da última linha: quem cria o jogo precisa **controlar** o inimigo. "Ele está forte demais na fase 3" se resolve na [árvore de comportamento](/conceitos/arvores-de-comportamento-em-jogos) mudando um número. Em uma rede treinada, resolve-se mudando o prêmio, treinando tudo de novo e torcendo.

## Personagens que conversam

Modelos de linguagem podem gerar falas. Em um jogo, pese quatro pontos: o tempo até a resposta, o custo por jogador, falas que contradizem a história e conteúdo impróprio. A Steam, por exemplo, pede que você **informe** o uso de conteúdo gerado por IA. Leia a regra atual da loja antes de publicar.

> [!nao] Mais fundo
>
> Os nomes e as contas da área estão em [Algoritmos de aprendizado por reforço](/conceitos/algoritmos-de-aprendizado-por-reforco).

> [!atencao] O prêmio errado
>
> A máquina busca o prêmio, e não a sua intenção. Dê pontos por "ficar perto da bateria", e o Faísca vai rodar em volta dela para sempre, sem pegar. Antes de culpar o algoritmo, releia o que você **recompensou**.
