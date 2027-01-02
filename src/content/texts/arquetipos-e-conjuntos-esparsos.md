> [!definicao]
>
> São as duas formas mais usadas de guardar componentes em um [ECS](/conceitos/entity-component-system-ecs). No **conjunto esparso**, cada **tipo** de componente tem a sua lista. No **arquétipo**, cada **combinação** de componentes tem a sua tabela.

> [!analogia] Gavetas e malas prontas
>
> Há quem guarde roupa em **gavetas**: uma de meias, uma de camisas, uma de casacos. Para se vestir, abre três. Há quem deixe **malas prontas** por ocasião: a da praia, a do frio. Pega uma e sai. Só que, se a praia esfriou e você quer levar um casaco, precisa passar **tudo** para outra mala.

```animacao
gavetas-e-malas-cpp
```

## Gavetas: o conjunto esparso

São duas listas. A **densa** guarda os valores juntos, sem buracos. A **esparsa** tem um lugar por entidade e diz onde, na densa, está o valor dela:

| Entidade | 0 | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- | --- |
| Esparsa | | 0 | | 2 | 1 |

| Posição na densa | 0 | 1 | 2 |
| --- | --- | --- | --- |
| De quem é | 1 | 4 | 3 |
| Veneno | 5 | 2 | 9 |

"A entidade 3 tem veneno?" Olhe a esparsa na casa 3: está na posição 2. Valor 9. Foi uma espiada só. Para percorrer todos os venenos, ande pela densa: três lugares seguidos.

Ao tirar um, o último ocupa o buraco, na [troca com o último](/conceitos/remover-elementos-erase-if-e-a-troca-com-o-ultimo-em-cpp):

```cpp esparso.h
#pragma once
#include <utility>
#include <vector>

template <class T>
class Conjunto {
  std::vector<int> esparsa;                   // entidade -> posição na densa, ou -1
public:
  std::vector<int> donas;                     // posição -> entidade
  std::vector<T> valores;                     // posição -> valor

  bool tem(int e) const { return e < int(esparsa.size()) && esparsa[e] >= 0; }
  T& de(int e) { return valores[esparsa[e]]; }

  void por(int e, T v) {
    if (e >= int(esparsa.size())) esparsa.resize(e + 1, -1);
    esparsa[e] = int(donas.size());
    donas.push_back(e);
    valores.push_back(std::move(v));
  }

  void tirar(int e) {
    int buraco = esparsa[e], ultima = donas.back();
    donas[buraco] = ultima;                   // o último ocupa o lugar
    valores[buraco] = std::move(valores.back());
    esparsa[ultima] = buraco;
    esparsa[e] = -1;
    donas.pop_back();
    valores.pop_back();
  }
};
```

```cpp veneno.cpp
#include <print>
#include "esparso.h"

void mostrar(const Conjunto<int>& c) {
  for (std::size_t i = 0; i < c.donas.size(); ++i) std::print("  [{}] entidade {}, valor {}", i, c.donas[i], c.valores[i]);
  std::println("");
}

int main() {
  Conjunto<int> veneno;
  veneno.por(1, 5);
  veneno.por(4, 2);
  veneno.por(3, 9);
  mostrar(veneno);
  veneno.tirar(1);                            // o 3 vem ocupar o lugar dele
  mostrar(veneno);
  std::println("o 3 continua achável: {}", veneno.de(3));
}
```

```bash
g++ -std=c++23 -Wall -Wextra veneno.cpp -o veneno && ./veneno
```

```text saída
  [0] entidade 1, valor 5  [1] entidade 4, valor 2  [2] entidade 3, valor 9
  [0] entidade 3, valor 9  [1] entidade 4, valor 2
o 3 continua achável: 9
```

## Malas: o arquétipo

Aqui as entidades são agrupadas pela **combinação exata** de peças. Quem tem posição e velocidade fica em uma tabela. Quem tem posição, velocidade e veneno, em outra:

| Tabela | Colunas | Quem está lá |
| --- | --- | --- |
| A | Posição, Velocidade | balas, aspiradores |
| B | Posição, Velocidade, Veneno | o aspirador envenenado |
| C | Posição | caixas |

O sistema de movimento pede posição e velocidade. Ele escolhe as tabelas que têm as duas (A e B) e, dentro delas, percorre as colunas **sem conferir ninguém**. Todos ali têm.

Quando um aspirador de A é envenenado, ele precisa sair de A e entrar em B, levando posição e velocidade: cada componente é copiado.

## Contando o trabalho

Este programa não mede tempo. Ele conta **quantas vezes** cada forma confere ou copia alguma coisa, com mil entidades:

```cpp conta.cpp
#include <map>
#include <print>
#include <vector>
#include "esparso.h"

int main() {
  constexpr int N = 1000;                                 // todas com posição; 1 em 2 com velocidade

  // Gavetas: percorre a menor e confere na outra.
  Conjunto<float> pos, vel, veneno;
  for (int e = 0; e < N; ++e) { pos.por(e, 0); if (e % 2 == 0) vel.por(e, 1); }
  int conferidas = 0, movidas = 0;
  for (std::size_t i = 0; i < vel.donas.size(); ++i) {
    ++conferidas;
    if (pos.tem(vel.donas[i])) { pos.de(vel.donas[i]) += vel.valores[i]; ++movidas; }
  }
  std::println("gavetas: mover {} pediu {} conferências", movidas, conferidas);

  // Malas: as tabelas certas são escolhidas uma vez.
  struct Tabela { std::vector<float> pos, vel, veneno; };
  std::map<int, Tabela> malas;                            // 1 = posição, 2 = velocidade, 4 = veneno
  for (int e = 0; e < N; ++e) {
    Tabela& t = malas[e % 2 == 0 ? 1 | 2 : 1];
    t.pos.push_back(0);
    if (e % 2 == 0) t.vel.push_back(1);
  }
  conferidas = movidas = 0;
  for (auto& [chave, t] : malas) {
    ++conferidas;                                         // uma por tabela, e não por entidade
    if ((chave & 3) == 3)
      for (std::size_t i = 0; i < t.pos.size(); ++i) { t.pos[i] += t.vel[i]; ++movidas; }
  }
  std::println("malas:   mover {} pediu {} conferências", movidas, conferidas);

  // Agora 100 entidades ganham veneno.
  int copiasGavetas = 0, copiasMalas = 0;
  for (int e = 0; e < 200; e += 2) { veneno.por(e, 3); ++copiasGavetas; }
  Tabela &de = malas[3], &para = malas[7];
  for (int i = 0; i < 100; ++i) {
    para.pos.push_back(de.pos.back()); de.pos.pop_back();
    para.vel.push_back(de.vel.back()); de.vel.pop_back();
    para.veneno.push_back(3);
    copiasMalas += 3;
  }
  std::println("envenenar 100: gavetas gravam {} valores, malas {}", copiasGavetas, copiasMalas);
}
```

```bash
g++ -std=c++23 -Wall -Wextra conta.cpp -o conta && ./conta
```

```text saída
gavetas: mover 500 pediu 500 conferências
malas:   mover 500 pediu 2 conferências
envenenar 100: gavetas gravam 100 valores, malas 300
```

Com vinte componentes por entidade, envenenar custaria 21 cópias nas malas e continuaria custando 1 nas gavetas. Em compensação, um sistema que pede cinco componentes confere quatro listas por entidade nas gavetas, e nenhuma nas malas.

## Comparando

| | Conjunto esparso | Arquétipo |
| --- | --- | --- |
| Pôr e tirar componente | Mexe em uma lista | Copia a entidade para outra tabela |
| Percorrer um componente | Linha reta | Linha reta, tabela por tabela |
| Percorrer vários juntos | Confere e pula de lista em lista | Linha reta em todas as colunas |
| Muitas combinações diferentes | Não sente | Muitas tabelas com poucas linhas |
| Quem usa | EnTT | flecs, Unity Entities, Unreal Mass |

Há misturas. A Bevy, uma engine em Rust, usa tabelas e deixa você marcar certos componentes para irem a um conjunto esparso. A EnTT tem os **grupos**, que mantêm algumas listas na mesma ordem para percorrê-las juntas, sem conferir.

## Preciso escolher?

Com alguns milhares de entidades, as duas sobram. A escolha da biblioteca pesa mais pela facilidade de uso e pela documentação. Saber como ela guarda os dados serve para **não brigar com ela**: em uma de arquétipos, evite pôr e tirar a mesma marca todo quadro em milhares de entidades. Guarde um `bool` dentro de um componente que já existe.

> [!atencao] Ordem garantida
>
> Nos dois casos, tirar alguém muda a ordem dos que ficaram. Se a sua regra diz "o primeiro da lista é o líder", ela vai trocar de líder quando alguém morrer. Guarde o número da entidade do líder.
