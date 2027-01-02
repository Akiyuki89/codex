> [!definicao]
>
> O **diretor de jogo** é uma IA que não aparece na fase. Ele observa a partida e cuida do **ritmo**: quando mandar inimigos, quantos, e quando **não** mandar nenhum. O caso mais conhecido é *Left 4 Dead*, de 2008, em que o diretor monta cada partida de um jeito.

> [!analogia] O DJ da festa
>
> O DJ olha a pista, e não só o computador. Está vazia, ele sobe o ritmo. Encheu, ele leva ao auge. Viu gente ofegante, põe uma **música lenta**, e as pessoas bebem água e conversam. Se tocasse só as mais agitadas, em uma hora não haveria ninguém. O descanso é o que faz a próxima subida funcionar.

```animacao
dj-da-festa-cpp
```

## Medir a tensão

Ninguém lê o pensamento da pessoa. Lê-se o que acontece com ela e transforma-se em um número de 0 a 1:

| Sinal | Efeito na tensão |
| --- | --- |
| Levou dano | Sobe de uma vez, conforme o tamanho |
| Inimigo muito perto | Sobe aos poucos |
| Vida baixa | Faz tudo subir mais depressa |
| Nada acontecendo | **Desce** devagar |

A descida só começa quando não há inimigos atacando. No meio da briga, o número não cai.

## Quatro momentos

```ramos
Em que momento estamos?
Subida -> Manda inimigos aos poucos, até a tensão passar do limite
Pico -> Sustenta por alguns segundos, sem aumentar
Alívio -> Para de mandar e espera a tensão cair
Descanso -> Tempo mínimo garantido, sem inimigos
```

É uma [máquina de estados](/conceitos/maquinas-de-estados-finitos) cujo personagem é a partida.

```cpp diretor.h
#pragma once
#include <algorithm>
#include <print>
#include <string_view>
#include <utility>

enum class Momento { Subida, Pico, Alivio, Descanso };
constexpr std::string_view NOME[] = {"subida", "pico", "alívio", "descanso"};

class Diretor {
 public:
  void dano(float quanto) { tensao_ = std::min(1.0f, tensao_ + quanto); }

  // Devolve quantos inimigos criar agora.
  int passo(int inimigosVivos, float dt) {
    tempo_ += dt;
    desdeUltimo_ += dt;
    if (inimigosVivos == 0) tensao_ = std::max(0.0f, tensao_ - 0.04f * dt);      // só acalma sem perigo
    switch (momento_) {
      case Momento::Subida:
        if (tensao_ > 0.7f) ir(Momento::Pico);
        else if (inimigosVivos < 4 && desdeUltimo_ > 3) { desdeUltimo_ = 0; return 1; }
        break;
      case Momento::Pico:     if (tempo_ > 4) ir(Momento::Alivio); break;
      case Momento::Alivio:   if (tensao_ < 0.3f) ir(Momento::Descanso); break;
      case Momento::Descanso: if (tempo_ > 8) ir(Momento::Subida); break;
    }
    return 0;
  }
  float tensao() const { return tensao_; }
  Momento momento() const { return momento_; }

 private:
  void ir(Momento m) { momento_ = m; tempo_ = 0; }
  Momento momento_ = Momento::Subida;
  float tensao_ = 0, tempo_ = 0, desdeUltimo_ = 0;
};
```

Para ver o ritmo sem jogar, simulamos uma pessoa: cada inimigo acerta de vez em quando e cai depois de cinco segundos.

```cpp partida.cpp
#include <random>
#include <string>
#include <vector>
#include "diretor.h"

int main() {
  Diretor d;
  std::mt19937 sorte(5);
  std::uniform_real_distribution<float> moeda(0, 1);
  std::vector<float> inimigos;                                    // quanto falta para cada um cair
  const float dt = 0.1f;
  for (int q = 0; q < 1000; ++q) {
    for (int n = d.passo(int(inimigos.size()), dt); n > 0; --n) inimigos.push_back(5);
    for (float& vida : inimigos) {
      vida -= dt;
      if (moeda(sorte) < 0.03f) d.dano(0.07f);                    // um golpe entrou
    }
    std::erase_if(inimigos, [](float v) { return v <= 0; });
    if (q % 50 == 0)
      std::println("{:>3} s {:<20} {:<8} inimigos: {}", q / 10, std::string(int(d.tensao() * 20), '#'),
                   NOME[std::to_underlying(d.momento())], inimigos.size());
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra partida.cpp -o partida && ./partida
```

```text saída
  0 s                      subida   inimigos: 0
  5 s                      subida   inimigos: 1
 10 s ########             subida   inimigos: 2
 15 s ###########          subida   inimigos: 1
 20 s ############         subida   inimigos: 2
 25 s ##############       subida   inimigos: 2
 30 s ###############      pico     inimigos: 1
 35 s ################     alívio   inimigos: 0
 40 s ############         alívio   inimigos: 0
 45 s ########             alívio   inimigos: 0
 50 s ####                 descanso inimigos: 0
 55 s                      descanso inimigos: 0
 60 s ##                   subida   inimigos: 2
 65 s ########             subida   inimigos: 1
 70 s ##############       subida   inimigos: 2
 75 s ##############       subida   inimigos: 2
 80 s ###################  alívio   inimigos: 0
 85 s ###############      alívio   inimigos: 0
 90 s ###########          alívio   inimigos: 0
 95 s #######              alívio   inimigos: 0
```

Deite a cabeça para o lado e a coluna de `#` vira um gráfico: sobe, segura, desce, recomeça. Nenhum horário foi programado. Se a pessoa jogasse melhor e levasse menos golpes, a subida duraria mais.

## Onde os inimigos aparecem

Criar um aspirador na frente da câmera quebra a magia. Regras comuns:

- fora da visão, e não muito longe: uns poucos segundos de caminhada;
- em pontos marcados pela equipe da fase, como portas e dutos;
- de preferência **à frente** do caminho, e de vez em quando atrás;
- nunca ao lado de quem acabou de renascer.

## O que mais ele pode dirigir

O diretor também cuida de **ajuda**: uma bateria a mais no caminho de quem está mal, um corredor silencioso antes do chefe, a [música](/conceitos/musica-que-reage-ao-jogo) acompanhando o momento. A música lê o mesmo número de tensão.

| Diretor | [Dificuldade adaptativa](/conceitos/dificuldade-adaptativa-em-jogos) |
| --- | --- |
| Cuida do **ritmo**, em segundos e minutos | Cuida do **nível**, ao longo da partida |
| Pergunta: está na hora de respirar? | Pergunta: está difícil demais para esta pessoa? |

> [!nao] Surpresa com memória
>
> Guarde as últimas decisões e evite repetir. Três emboscadas seguidas na mesma porta viram rotina.

> [!atencao] O diretor mudo
>
> Quando alguém reclama que "a fase estava impossível", você precisa saber o que o diretor fez. Grave em [log](/conceitos/logs-em-uma-engine) cada mudança de momento, a tensão e a semente do sorteio. Com a semente, dá para repetir a partida igual.
