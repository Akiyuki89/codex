> [!definicao]
>
> Um **sistema de partículas** cria efeitos como fogo, fumaça, faísca e poeira com **muitos pontinhos** de vida curta. Cada um segue uma regra boba: nasce, anda, muda de cor e some. O que se vê é o conjunto.

> [!analogia] O confete na festa
>
> Alguém enche a mão de confete e joga para cima. Cada papelzinho sai em uma direção **um pouco** diferente, sobe, perde força, cai girando. Ninguém acompanha um papelzinho. Vê-se a **nuvem**. Se a mão jogar todos exatamente iguais, sobe um tijolo de papel. A graça está no "um pouco diferente".

```animacao
confete-na-festa-cpp
```

## A ficha do emissor

Fogo, fumaça e faísca usam o **mesmo** código. Muda a ficha:

| | Faísca | Fumaça | Chama |
| --- | --- | --- | --- |
| Vida | 0,4 s | 2 s | 0,7 s |
| Rapidez no começo | Alta | Baixa | Média |
| Gravidade | Puxa para baixo | Sobe devagar | Sobe |
| Tamanho | Diminui | **Cresce** | Diminui |
| Cor | Branco para laranja | Cinza para invisível | Amarelo para vermelho |
| Mistura | Aditiva | Comum | Aditiva |

```cpp particulas.h
#pragma once
#include <raylib.h>
#include <raymath.h>
#include <vector>

struct Ficha {                                   // o efeito inteiro, em dados
  float vida, variaVida;                         // segundos, e quanto pode variar
  float rapidez, abertura;                       // pontos/s, e meia abertura do leque em graus
  Vector2 direcao, gravidade;
  float tamanhoIni, tamanhoFim;
  Color corIni, corFim;
};

class Particulas {
 public:
  explicit Particulas(std::size_t limite) { p_.reserve(limite); }

  void soltar(const Ficha& f, Vector2 onde, int quantas) {
    while (quantas-- > 0 && p_.size() < p_.capacity()) {             // cheio: não cria
      Vector2 v = Vector2Rotate(f.direcao, sorteio(-f.abertura, f.abertura) * DEG2RAD) * (f.rapidez * sorteio(0.6f, 1));
      p_.push_back({onde, v, 0, f.vida + sorteio(-f.variaVida, f.variaVida), &f});
    }
  }
  void atualizar(float dt) {
    for (std::size_t i = 0; i < p_.size();) {
      P& p = p_[i];
      p.idade += dt;
      if (p.idade >= p.vida) { p = p_.back(); p_.pop_back(); continue; }   // troca com a última
      p.vel += p.ficha->gravidade * dt;
      p.pos += p.vel * dt;
      ++i;
    }
  }
  void desenhar() const {
    for (const P& p : p_) {
      float t = p.idade / p.vida;                                    // 0 ao nascer, 1 ao sumir
      DrawCircleV(p.pos, Lerp(p.ficha->tamanhoIni, p.ficha->tamanhoFim, t), ColorLerp(p.ficha->corIni, p.ficha->corFim, t));
    }
  }
  std::size_t vivas() const { return p_.size(); }

 private:
  struct P { Vector2 pos, vel; float idade, vida; const Ficha* ficha; };
  static float sorteio(float a, float b) { return a + (b - a) * GetRandomValue(0, 10000) / 10000.0f; }
  std::vector<P> p_;
};
```

A lista nunca cresce além do limite, e quem morre dá lugar à última. Nenhuma memória é pedida no meio do jogo. Os motivos estão em [Object pool](/conceitos/object-pool-reaproveitar-balas-e-particulas-em-cpp).

## Solda e chaminé

Um jato contínuo de faíscas à esquerda e fumaça à direita:

```cpp main.cpp
#include <print>
#include "particulas.h"

const Ficha FAISCA{.vida = 0.7f, .variaVida = 0.3f, .rapidez = 230, .abertura = 35, .direcao = {0, -1},
                   .gravidade = {0, 500}, .tamanhoIni = 3, .tamanhoFim = 1, .corIni = WHITE, .corFim = ORANGE};
const Ficha FUMACA{.vida = 1.8f, .variaVida = 0.4f, .rapidez = 45, .abertura = 12, .direcao = {0.2f, -1},
                   .gravidade = {14, -12}, .tamanhoIni = 4, .tamanhoFim = 20, .corIni = {170, 170, 170, 110},
                   .corFim = {90, 90, 90, 0}};

int main() {
  InitWindow(360, 170, "Partículas");
  SetTargetFPS(60);
  Particulas solda(300), chamine(200);
  float sobra = 0;
  while (!WindowShouldClose()) {
    const float dt = GetFrameTime();
    sobra += 25 * dt;                                                 // 25 fumaças por segundo
    solda.soltar(FAISCA, {90, 130}, 2);
    chamine.soltar(FUMACA, {250, 145}, int(sobra));
    sobra -= int(sobra);
    solda.atualizar(dt);
    chamine.atualizar(dt);

    BeginDrawing();
    ClearBackground(BLACK);
    chamine.desenhar();
    BeginBlendMode(BLEND_ADDITIVE);                                   // luz soma com luz
    solda.desenhar();
    EndBlendMode();
    EndDrawing();
  }
  std::println("{} faíscas e {} fumaças vivas", solda.vivas(), chamine.vivas());
  CloseWindow();
}
```

O resultado:

```text saída
87 faíscas e 44 fumaças vivas

                                                                   ......
                                                                 ...::::..
                :      :                                        ...:::::..
            .      .:=: ..  : -  :                             .::----::.
              -.-. -++= =-.:  -:                              :-==----:
       :      :. --=*:*+:@::.    ..    .                     .-====-::.
       :.       .:.-*%#:*= ..-    .                          .=++=-..
               :     =@+.                                    :+++=:
                                                             :+++:
       .  :                                                  :+=
                                       .
```

A variável `sobra` resolve um detalhe: 25 por segundo, a 60 quadros, dá 0,41 por quadro. Não existe meia fumaça. Guarda-se a fração até completar uma inteira.

## Aditiva ou comum

Na mistura **aditiva**, as cores se somam: onde há muitas faíscas, o centro fica branco, como luz de verdade. Fumaça não emite luz. Com a mistura **comum**, ela cobre o que está atrás. Na comum, a ordem do desenho importa, das mais distantes para as mais próximas. A explicação completa está em [Transparência e mistura](/conceitos/transparencia-e-mistura-em-jogos).

Em jogo de verdade, o círculo dá lugar a uma pequena imagem borrada, e algumas têm vários quadros: a chama muda de forma enquanto sobe.

## O que pesa

| Parte | Custo |
| --- | --- |
| Calcular posições | Pequeno, e aceita várias threads, como na [prática do módulo 8](/conceitos/pratica-particulas-em-todos-os-nucleos-em-cpp) |
| Pintar fumaça grande | O maior: vinte camadas transparentes na tela inteira pintam vinte telas |
| Criar e apagar memória | Zero, com limite fixo |

Poucas partículas grandes podem custar mais que milhares pequenas. Com centenas de milhares, a conta vai para a [placa de vídeo](/conceitos/compute-shaders-em-jogos).

> [!nao] Uma vez só
>
> Explosão não é jato: solta 40 de uma vez e para. O mesmo `soltar`, chamado em um quadro. Combine três fichas, clarão, faísca e fumaça, com atrasos curtos entre elas.

> [!atencao] Efeito que esconde o jogo
>
> A fumaça bonita pode cobrir o inimigo que vai atacar. Teste com a tela cheia de efeitos, e ofereça nas opções uma quantidade menor. Ajuda quem tem máquina fraca e quem se incomoda com muita coisa piscando.
