> [!definicao]
>
> Uma **habilidade** é uma ação especial com um **preço**. O preço mais comum é o tempo: depois de usar, ela fica um período indisponível, a **recarga** (*cooldown*). Outro é um recurso que se gasta, como energia. Os dois existem para criar uma escolha: usar agora ou guardar.

> [!analogia] A torradeira
>
> Você abaixa a alavanca, e o pão só sai daqui a dois minutos. Apertar com mais força não adianta. Se a torradeira tem **duas fendas**, dá para fazer dois pães seguidos, e depois esperar. Ela também tem uma **luzinha**: ninguém precisa ficar adivinhando se já pode. E se não houver **pão**, a alavanca nem trava.

```animacao
torradeira-cpp
```

## A pergunta com quatro respostas

Antes de qualquer efeito, a habilidade decide se pode. Devolva o **motivo**, e não um `false`. A tela precisa dele para piscar a energia, mostrar o relógio ou tocar o som de "não":

```cpp habilidade.h
#pragma once
#include <string>

enum class Motivo { Pode, Recarregando, SemEnergia, Ocupado };

struct Modelo {
  std::string nome;
  int custo = 0;
  float recarga = 1;                             // segundos para devolver uma carga
  int cargas = 1;
  float preparo = 0;                             // segundos entre o aperto e o efeito
};

class Habilidade {
 public:
  explicit Habilidade(Modelo m) : m_(std::move(m)), cargas_(m_.cargas) {}

  Motivo pode(int energia, bool ocupado) const {
    if (ocupado) return Motivo::Ocupado;
    if (cargas_ == 0) return Motivo::Recarregando;
    if (energia < m_.custo) return Motivo::SemEnergia;
    return Motivo::Pode;
  }
  void gastar(double agora) {
    if (cargas_ == m_.cargas) prontaEm_ = agora + m_.recarga;            // a fila de recarga começa agora
    --cargas_;
  }
  void atualizar(double agora) {
    while (cargas_ < m_.cargas && agora >= prontaEm_) {
      ++cargas_;
      prontaEm_ += m_.recarga;
    }
  }
  const Modelo& modelo() const { return m_; }
  int cargas() const { return cargas_; }

 private:
  Modelo m_;
  int cargas_;
  double prontaEm_ = 0;
};
```

```cpp main.cpp
#include <optional>
#include <print>
#include "habilidade.h"

int main() {
  Habilidade arrancada({"arrancada", 0, 3, 2, 0}), raio({"raio", 40, 5, 1, 0.5f});
  int energia = 60;
  struct Preparando { Habilidade* qual; double sai; };
  std::optional<Preparando> preparando;
  constexpr const char* porque[] = {"usou", "recarregando", "sem energia", "ocupado"};

  auto tentar = [&](Habilidade& h, double agora) {
    Motivo m = h.pode(energia, preparando.has_value());
    std::println("{:>4.1f}s {:<10} {}", agora, h.modelo().nome, porque[int(m)]);
    if (m != Motivo::Pode) return;
    if (h.modelo().preparo > 0) { preparando = Preparando{&h, agora + h.modelo().preparo}; return; }
    energia -= h.modelo().custo;
    h.gastar(agora);
  };

  for (int passo = 0; passo <= 100; ++passo) {               // dez segundos, de 0,1 em 0,1
    const double agora = passo / 10.0;
    arrancada.atualizar(agora);
    raio.atualizar(agora);
    if (preparando && agora >= preparando->sai) {            // o efeito sai: é aqui que se paga
      energia -= preparando->qual->modelo().custo;
      preparando->qual->gastar(agora);
      std::println("{:>4.1f}s {:<10} saiu! energia {}", agora, preparando->qual->modelo().nome, energia);
      preparando.reset();
    }
    if (passo == 0 || passo == 3 || passo == 6 || passo == 35) tentar(arrancada, agora);
    if (passo == 40 || passo == 60 || passo == 98) tentar(raio, agora);
    if (passo == 42) tentar(arrancada, agora);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra main.cpp -o main && ./main
```

```text saída
 0.0s arrancada  usou
 0.3s arrancada  usou
 0.6s arrancada  recarregando
 3.5s arrancada  usou
 4.0s raio       usou
 4.2s arrancada  ocupado
 4.5s raio       saiu! energia 20
 6.0s raio       recarregando
 9.8s raio       sem energia
```

Acompanhe a arrancada: duas cargas saíram seguidas, a terceira tentativa esbarrou na recarga, e aos 3,5 segundos já havia uma carga de volta. O raio levou meio segundo de preparo, e durante ele a outra habilidade ficou bloqueada. Na última linha, a recarga tinha acabado e faltou energia.

## Quando cobrar

Se o custo sai no aperto e o herói leva um golpe durante o preparo, a pessoa perdeu a energia e não viu nada. Cobrando no instante em que o efeito **sai**, interromper não custa. Há jogos que cobram no aperto de propósito, para que interromper o adversário seja uma jogada valiosa. Decida sabendo o que está escolhendo.

## Instante, não contagem

Há duas formas de guardar a recarga:

| Guardar | Como se atualiza | Consequência |
| --- | --- | --- |
| Quanto falta | Diminui `dt` em todo quadro | Um número para mexer por habilidade, em todo mundo |
| **Quando** fica pronta | Nada; compara com o relógio | Só se faz conta ao perguntar |

A segunda escala melhor com cem inimigos de quatro habilidades. Use o [tempo do jogo](/conceitos/pausa-camera-lenta-e-tempo-do-jogo), que para na pausa, e nunca o relógio do computador. Com o relógio de verdade, a pessoa pausa, toma um café e volta com tudo carregado.

## Os botões de ajuste

| Ajuste | Efeito no jogo |
| --- | --- |
| Recarga curta (1 a 3 s) | Faz parte do movimento; usa-se sem pensar |
| Recarga longa (60 s ou mais) | Vira um acontecimento; muita gente guarda e **nunca** usa |
| Cargas | Permite um momento explosivo sem diminuir a média |
| Recarga comum a todas (0,5 a 1,5 s) | Impede soltar quatro no mesmo instante |
| Devolver parte ao acertar | Recompensa quem acerta |

## Mostrar na tela

O ícone escurece e volta a clarear em volta, como um relógio. Nos últimos instantes, mostre o número. Quando fica pronta, um brilho e um som curto. E aceite o aperto feito pouco **antes** de ficar pronta, com o mesmo [buffer](/conceitos/pulo-que-responde-bem-coyote-time-e-buffer) do pulo: ninguém acerta o décimo exato.

> [!nao] O efeito é outra peça
>
> Esta classe decide **se pode** e quanto custa. O que acontece, curar, empurrar, queimar, vem de fora, como uma função ou uma lista de [efeitos](/conceitos/efeitos-de-estado-veneno-gelo-e-fogo). Assim, trinta habilidades dividem um código só. Na Unreal, o [Gameplay Ability System](/conceitos/gameplay-ability-system-na-unreal) é essa ideia em tamanho grande.

> [!atencao] Só o cliente confere
>
> Em jogo em rede, se a recarga é verificada apenas no computador de quem joga, alguém vai mexer no programa e usar sem parar. O [servidor](/conceitos/servidor-com-autoridade-em-jogos) faz a mesma pergunta e dá a palavra final.
