> [!definicao]
>
> Um **evento de animação** é um aviso preso a um **instante do clipe**. "Aos 0,3 segundo, o pé direito toca o chão." Quando a animação passa por ali, o jogo recebe o recado e toca o som do passo, levanta poeira ou liga a área do golpe.

> [!analogia] O trovão na hora certa
>
> Na peça da escola há uma folha com o texto e, na margem, um lápis escreveu: **"trovão"** ao lado da fala do capitão. Quem bate na chapa de metal acompanha a leitura. Chegou àquela linha, bate. Se o capitão falar mais devagar naquela noite, o trovão também espera. Ele está preso à **fala**, e não ao relógio da parede.

```animacao
trovao-na-hora-certa-cpp
```

## Por que não usar um cronômetro

"Comece a correr e toque um passo a cada 0,35 segundo." Funciona até alguém mudar a velocidade do clipe, ou misturar andar com correr. Aí o som e o pé se separam. Com a marca **dentro** do clipe, os dois andam juntos.

## Passou, ou não passou?

O tempo avança aos saltos, um por quadro. Ele vai de 0,29 para 0,31 e nunca vale exatamente 0,30. A pergunta certa é: a marca está **entre** o tempo antigo e o novo?

Quando o clipe se repete, há uma volta. De 0,65 para 0,05, em um clipe de 0,7, o intervalo tem duas partes: de 0,65 até o fim, e do começo até 0,05. Quem esquece isso perde a marca que fica bem no início.

```cpp eventos.h
#pragma once
#include <algorithm>
#include <functional>
#include <string>
#include <vector>

struct Marca { float tempo; std::string nome; };

struct Clipe {
  float duracao;
  std::vector<Marca> marcas;                                   // tempo de 0 (inclusive) até a duração (fora)
};

class Tocador {
 public:
  Tocador(const Clipe& c, std::function<void(const Marca&)> aviso) : clipe_(c), aviso_(std::move(aviso)) {}

  void passo(float dt) {
    for (; tempo_ + dt >= clipe_.duracao; tempo_ = 0) {        // chegou ao fim: avisa o resto e recomeça
      avisar(tempo_, clipe_.duracao);
      dt = std::max(0.0f, dt - (clipe_.duracao - tempo_));
    }
    avisar(tempo_, tempo_ + dt);
    tempo_ += dt;
  }

 private:
  void avisar(float de, float ate) {                           // o começo conta, o fim não
    for (const Marca& m : clipe_.marcas)
      if (m.tempo >= de && m.tempo < ate) aviso_(m);
  }
  const Clipe& clipe_;
  std::function<void(const Marca&)> aviso_;
  float tempo_ = 0;
};
```

Cada marca entra em exatamente um intervalo, porque o começo do intervalo conta e o fim não. Nenhuma é perdida e nenhuma toca duas vezes.

```cpp main.cpp
#include <cmath>
#include <print>
#include "eventos.h"

int main() {
  const Clipe correr{0.7f, {{0.0f, "pé esquerdo"}, {0.35f, "pé direito"}}};
  for (int fps : {60, 24, 3}) {
    int certo = 0, ingenuo = 0;
    Tocador t(correr, [&](const Marca&) { ++certo; });
    float tempo = 0;
    for (int q = 0; q < fps * 7; ++q) {                        // 7 segundos: 10 voltas
      for (const Marca& m : correr.marcas) ingenuo += tempo == m.tempo;     // a comparação errada
      t.passo(1.0f / fps);
      tempo = std::fmod(tempo + 1.0f / fps, correr.duracao);
    }
    std::println("{:>2} quadros por segundo: {} passos certos, {} com a comparação ==", fps, certo, ingenuo);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra main.cpp -o main && ./main
```

```text saída
60 quadros por segundo: 21 passos certos, 10 com a comparação ==
24 quadros por segundo: 21 passos certos, 1 com a comparação ==
 3 quadros por segundo: 21 passos certos, 1 com a comparação ==
```

São vinte passos nas dez voltas, mais o primeiro da volta seguinte. Mesmo a 3 quadros por segundo, com o jogo engasgando, nenhum se perde. Na comparação exata, metade sumiu no melhor caso, e quase todos nos outros dois.

## Um ponto ou uma faixa

| Tipo | Exemplo |
| --- | --- |
| Ponto | Som do passo, soltar a flecha, poeira |
| Faixa | Área do golpe ligada de 0,20 a 0,32 s |
| Faixa | Trecho em que o golpe aceita emendar outro |

A faixa precisa de cuidado: se o golpe for **interrompido** no meio, o aviso de fim nunca chega. Ao sair do clipe, desligue o que estiver ligado. É o papel do `sair` na [máquina do personagem](/conceitos/maquina-de-estados-do-personagem).

## Animação misturada avisa em dobro

Durante uma [mistura](/conceitos/mistura-de-animacoes-blending) de andar com correr, os dois clipes têm marcas de passo. Sem filtro, cada passo toca duas vezes. Escolha uma regra: só avisa o clipe de **maior peso**, ou só quem tem mais de 50%.

O mesmo vale para personagens distantes, cuja animação é simplificada: quem está a cem metros não precisa levantar poeira.

## Quem decide o dano?

Há duas escolas, e as duas funcionam:

- **O clipe manda**: a área do golpe liga quando a espada passa. Fica bonito, e mudar o desenho muda o equilíbrio.
- **Os dados mandam**: o jogo conta os quadros do golpe, e o clipe é ajustado para combinar. É o comum em jogos de luta e com rede, porque o [servidor](/conceitos/servidor-com-autoridade-em-jogos) não toca animação.

> [!nao] O nome em cada lugar
>
> Na Unity são *Animation Events*. Na Unreal, *Anim Notifies* para pontos e *Notify States* para faixas. Na Godot, uma trilha de chamadas dentro do `AnimationPlayer`.

> [!atencao] Regra importante pendurada no clipe
>
> Se a chave só é entregue por um evento aos 2 segundos de uma conversa, e a pessoa pula a conversa, a chave some e a fase trava. Entregue pelo jogo. Deixe para o evento o brilho e o som.
