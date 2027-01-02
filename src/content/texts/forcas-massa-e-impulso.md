> [!definicao]
>
> Uma **força** é um empurrão que dura enquanto alguém empurra. A **massa** diz o quanto o objeto resiste. Dividindo uma pela outra sai a aceleração. Um **impulso** é um tranco: toda a mudança de velocidade entregue de uma vez só.

> [!analogia] O carrinho de mercado
>
> Empurre o carrinho **vazio** e ele dispara. Com a mesma força, o carrinho **cheio** mal sai do lugar. Se você continua empurrando, ele ganha velocidade aos poucos: isso é força. Se alguém vem correndo e dá uma **trombada**, ele sai andando no mesmo instante: isso é impulso.

```animacao
carrinho-de-mercado-cpp
```

## A conta

**aceleração = força ÷ massa**

A força se mede em newtons (N). Para ter ideia: segurar uma maçã na palma da mão pede perto de 1 N; empurrar um armário, umas centenas. Com 200 N:

- em uma caixa de 10 kg: 200 ÷ 10 = **20** m/s²;
- em uma caixa de 40 kg: 200 ÷ 40 = **5** m/s².

Quatro vezes mais massa, quatro vezes menos resposta.

## Juntar todas as forças

No mesmo quadro, sobre a mesma caixa, agem o empurrão do Faísca, o vento de um ventilador e a resistência do ar. Somam-se todas, e só então se acelera. O objeto guarda uma "caixinha de coleta":

```cpp corpo.h
#pragma once

struct Vetor { float x = 0, y = 0; };
inline Vetor operator+(Vetor a, Vetor b) { return {a.x + b.x, a.y + b.y}; }
inline Vetor operator*(Vetor a, float k) { return {a.x * k, a.y * k}; }

struct Corpo {
  Vetor pos, vel, forcas;
  float invMassa = 1;                            // 1 ÷ massa; zero = ninguém move

  void empurrar(Vetor f) { forcas = forcas + f; }              // vale por este passo
  void tranco(Vetor j) { vel = vel + j * invMassa; }           // muda a velocidade já

  void passo(float dt) {
    vel = vel + forcas * (invMassa * dt);
    pos = pos + vel * dt;
    forcas = {};                                 // esvazia a caixinha para o próximo
  }
};

inline Corpo comMassa(float kg) { return {.pos = {}, .vel = {}, .forcas = {}, .invMassa = 1 / kg}; }
```

```cpp caixas.cpp
#include <print>
#include "corpo.h"

int main() {
  Corpo leve = comMassa(10), pesada = comMassa(40), parede{};
  parede.invMassa = 0;

  const float dt = 1.0f / 60;
  for (int q = 0; q < 60; ++q)
    for (Corpo* c : {&leve, &pesada, &parede}) {
      c->empurrar({200, 0});                     // o empurrão
      c->empurrar(c->vel * -10);                 // o ar segura mais quem corre mais
      c->passo(dt);
    }
  std::println("depois de 1 segundo de empurrão");
  std::println("10 kg:  {:.1f} m/s, andou {:.1f} m", leve.vel.x, leve.pos.x);
  std::println("40 kg:  {:.1f} m/s, andou {:.1f} m", pesada.vel.x, pesada.pos.x);
  std::println("parede: {:.1f} m/s, andou {:.1f} m", parede.vel.x, parede.pos.x);
}
```

```bash
g++ -std=c++23 -Wall -Wextra caixas.cpp -o caixas && ./caixas
```

```text saída
depois de 1 segundo de empurrão
10 kg:  12.7 m/s, andou 7.5 m
40 kg:  4.4 m/s, andou 2.3 m
parede: 0.0 m/s, andou 0.0 m
```

O `invMassa` é um costume de todas as bibliotecas de física. Uma parede tem massa "infinita", e infinito não cabe bem em uma conta. O inverso dela é **zero**, e zero multiplicado por qualquer força dá nenhum movimento. A parede usa o mesmo código das caixas, sem um `if` especial.

A linha da resistência do ar também ensina algo: ela puxa para trás e cresce com a velocidade. Por isso existe um teto natural, em que o empurrão e o ar se anulam. Aqui seria 200 ÷ 10 = 20 m/s.

## Força ou impulso?

| Situação | Use | Por quê |
| --- | --- | --- |
| Motor, vento, ímã, gravidade | Força | Age durante muitos quadros |
| Pulo, chute, tiro, explosão | Impulso | Acontece em um instante |
| Batida entre dois objetos | Impulso | O contato dura menos que um quadro |

O impulso dividido pela massa é a mudança de velocidade. Um tranco de 50 em uma caixa de 10 kg soma 5 m/s na hora. Repare que o `tranco` não usa `dt`: ele não depende da duração do quadro.

Uma explosão é um impulso para cada objeto por perto, mais fraco para quem está longe:

```cpp explosao.cpp
#include <cmath>
#include <print>
#include <vector>
#include "corpo.h"

void explodir(std::vector<Corpo>& corpos, Vetor centro, float raio, float forca) {
  for (Corpo& c : corpos) {
    Vetor d{c.pos.x - centro.x, c.pos.y - centro.y};
    float dist = std::sqrt(d.x * d.x + d.y * d.y);
    if (dist >= raio || dist < 0.001f) continue;
    float quanto = forca * (1 - dist / raio);    // cheio no centro, zero na borda
    c.tranco(d * (quanto / dist));
  }
}

int main() {
  std::vector<Corpo> caixas(4, comMassa(10));
  for (int i = 0; i < 4; ++i) caixas[size_t(i)].pos.x = float(i + 1);
  explodir(caixas, {0, 0}, 4, 80);
  for (const Corpo& c : caixas) std::println("a {} m da explosão: sai a {} m/s", c.pos.x, c.vel.x);
}
```

```bash
g++ -std=c++23 -Wall -Wextra explosao.cpp -o explosao && ./explosao
```

```text saída
a 1 m da explosão: sai a 6 m/s
a 2 m da explosão: sai a 4 m/s
a 3 m da explosão: sai a 2 m/s
a 4 m da explosão: sai a 0 m/s
```

## A gravidade não liga para o peso

Uma bigorna e uma laranja soltas juntas chegam ao chão juntas, se o ar não atrapalhar. A terra puxa mais a bigorna, mas ela também resiste mais, e as duas coisas se cancelam. No código há dois caminhos com o mesmo resultado: somar a força `massa * gravidade`, ou somar a gravidade direto na aceleração. O segundo economiza conta e é o mais usado. Só lembre de pular os corpos com `invMassa` igual a zero, senão a parede cai.

> [!atencao] Esquecer de zerar as forças
>
> Sem o `forcas = {}` no fim do passo, o empurrão de um quadro se soma ao do seguinte, e ao outro. Em um segundo a caixa recebe sessenta empurrões acumulados e some da tela. Quando um objeto "enlouquece" sozinho, esse é o primeiro lugar para olhar.
