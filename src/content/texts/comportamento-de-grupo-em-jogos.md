> [!definicao]
>
> **Comportamento de grupo** é fazer vários inimigos agirem como **time**. Cada um continua decidindo os detalhes. Acima deles existe um **coordenador**, que não aparece na tela e responde a três perguntas: quem ataca, de onde, e quem espera.

> [!analogia] Futebol de criança
>
> Aos seis anos, o time inteiro corre atrás da bola. São dez crianças em um metro quadrado, chutando canelas, e o gol vazio. Aos doze, alguém já diz "você fica, você abre na direita". Os jogadores são os mesmos. O que apareceu foi **posição**. E a bola chega ao gol, porque há gente onde ela vai estar.

```animacao
futebol-de-crianca-cpp
```

## O bolo

Cinco aspiradores com a mesma regra, "ir até o Faísca", chegam pelo mesmo lado e atacam juntos. Para a pessoa há dois problemas: não há como se defender de cinco golpes no mesmo instante, e a cena parece boba.

## Fichas de ataque

A solução mais usada vem dos jogos de luta contra vários: **fichas**. Há duas, por exemplo. Para atacar, o inimigo precisa pegar uma. Sem ficha, ele ronda, provoca, muda de lado. Terminado o golpe, devolve.

O herói enfrenta "cinco inimigos" e se defende de dois por vez. Aumentar a dificuldade é dar uma ficha a mais.

## Lugares em volta

Divida o círculo em volta do herói em oito lugares. Cada aspirador recebe **um**, o mais perto dele que esteja vago. O cerco aparece sem ninguém programar "flanquear".

```cpp coordenador.h
#pragma once
#include <algorithm>
#include <cmath>
#include <numbers>
#include <string>
#include <vector>

struct V2 { float x = 0, y = 0; };
inline float distancia(V2 a, V2 b) { return std::hypot(b.x - a.x, b.y - a.y); }

struct Membro {
  std::string nome;
  V2 pos;
  int vida = 100, lugar = -1;
  bool ficha = false;
};

class Coordenador {
 public:
  Coordenador(int lugares, int fichas, float raio) : lugares_(lugares), fichas_(fichas), raio_(raio) {}

  V2 posicao(int lugar, V2 alvo) const {
    float a = 2 * std::numbers::pi_v<float> * lugar / lugares_;
    return {alvo.x + std::cos(a) * raio_, alvo.y + std::sin(a) * raio_};
  }

  void distribuir(std::vector<Membro>& time, V2 alvo) {
    std::vector<bool> ocupado(lugares_);
    std::vector<Membro*> ordem;
    for (Membro& m : time) if (m.vida > 0) ordem.push_back(&m);
    std::ranges::sort(ordem, {}, [&](Membro* m) { return distancia(m->pos, alvo); });   // o mais perto escolhe antes

    for (Membro* m : ordem) {
      m->lugar = -1;
      for (int i = 0; i < lugares_; ++i)
        if (!ocupado[i] && (m->lugar < 0 || distancia(m->pos, posicao(i, alvo)) < distancia(m->pos, posicao(m->lugar, alvo))))
          m->lugar = i;
      if (m->lugar >= 0) ocupado[m->lugar] = true;
    }
    int livres = fichas_;
    for (Membro* m : ordem) m->ficha = m->vida > 30 && livres-- > 0;                    // ferido não ataca
  }

 private:
  int lugares_, fichas_;
  float raio_;
};
```

```cpp main.cpp
#include <print>
#include "coordenador.h"

void mostrar(const char* titulo, const std::vector<Membro>& time) {
  std::println("{}", titulo);
  for (auto& m : time)
    if (m.vida > 0) std::println("  {:<5} lugar {}  {}", m.nome, m.lugar, m.ficha ? "ATACA" : m.vida <= 30 ? "recua e dá cobertura" : "ronda");
}

int main() {
  std::vector<Membro> time{{"Ana", {3, 0}}, {"Beto", {4, 1}}, {"Caio", {5, 0}}, {"Duda", {6, 2}}, {"Edu", {7, -1}}};
  Coordenador chefe(8, 2, 2);                                 // 8 lugares, 2 fichas, raio 2
  const V2 faisca{0, 0};

  chefe.distribuir(time, faisca);
  mostrar("todos vieram pela direita:", time);
  time[0].vida = 20;
  time[1].vida = 0;
  chefe.distribuir(time, faisca);
  mostrar("Ana ferida, Beto fora:", time);
}
```

```bash
g++ -std=c++23 -Wall -Wextra main.cpp -o main && ./main
```

```text saída
todos vieram pela direita:
  Ana   lugar 0  ATACA
  Beto  lugar 1  ATACA
  Caio  lugar 7  ronda
  Duda  lugar 2  ronda
  Edu   lugar 6  ronda
Ana ferida, Beto fora:
  Ana   lugar 0  recua e dá cobertura
  Caio  lugar 7  ATACA
  Duda  lugar 1  ATACA
  Edu   lugar 6  ronda
```

Os lugares são numerados no sentido do relógio a partir da direita: 0 é a direita, 2 é embaixo, 6 é em cima. Mesmo vindo todos pela direita, cada um foi mandado para um ponto diferente. Quando Ana se feriu, a ficha dela passou adiante, sem que Ana precisasse conhecer os outros.

## Papéis

| Papel | O que faz | Quem recebe |
| --- | --- | --- |
| Ataque | Avança e golpeia | Quem está perto e inteiro |
| Cerco | Ocupa o lado oposto | Quem está mais longe do olhar do herói |
| Cobertura | Fica longe, distrai | Ferido, ou com arma de longo alcance |
| Alarme | Corre para chamar outros | O primeiro que viu |

Redistribua de tempos em tempos, ou quando alguém cai. A cada quadro, o grupo fica trocando de ideia.

## Como eles conversam

Os membros não chamam uns aos outros. O coordenador escreve no [quadro do grupo](/conceitos/blackboard-a-memoria-compartilhada): "Duda, lugar 1". Cada um lê o seu. Se o coordenador some, cada aspirador ainda sabe se virar sozinho.

## Contar para a pessoa

Uma tática invisível parece sorte. Falas curtas mudam tudo: "ele está atrás da caixa!", "me cubra!". No jogo F.E.A.R., muita gente lembra dos soldados como geniais, e boa parte dessa fama veio das **falas**, que anunciavam o que o código já ia fazer.

> [!nao] Grupo que chega junto
>
> Para andar em formação, dê a cada um um lugar em relação ao **líder**: dois passos atrás, um à esquerda. Em porta estreita, a formação vira fila e se refaz do outro lado.

> [!atencao] A ficha que nunca volta
>
> Se o dono da ficha é derrotado, ou fica preso atrás de uma cadeira, ela some e os outros rondam para sempre. Recolha todas e distribua de novo, como no código, em vez de confiar na devolução. Ou dê à ficha um prazo de validade.
