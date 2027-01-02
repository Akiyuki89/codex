> [!definicao]
>
> O **designer de fase** decide onde fica cada plataforma, inimigo e prêmio. As **ferramentas** dele tiram do caminho o que é repetitivo ou fácil de errar: escolher a peça da quina, calcular se o pulo alcança, conferir se a fase tem fim.

> [!analogia] A tesoura sem ponta
>
> Na escola, a tesoura das crianças tem a **ponta redonda**. Ela corta o papel igual, e não machuca. A professora não fica ao lado de cada um dizendo "cuidado". O cuidado já está **na tesoura**. Uma boa ferramenta de fase é assim: a pessoa cria à vontade, e o erro mais comum não cabe na mão.

```animacao
tesoura-sem-ponta-cpp
```

## Pintar sem escolher a peça

Um chão bonito tem peça de quina, de borda e de meio. Escolher uma a uma cansa, e cada mudança obriga a refazer as vizinhas. Com **autotile**, a pessoa pinta "chão", e a conta escolhe a peça.

Cada vizinho igual vale um número: cima 1, direita 2, baixo 4, esquerda 8. A soma vai de 0 a 15, e é o número da peça no conjunto.

```cpp fase.h
#pragma once
#include <cmath>
#include <format>
#include <string>
#include <vector>

struct Fase {
  std::vector<std::string> casas;                          // '#' chão, '.' vazio, F início, S saída, b bateria
  char em(int x, int y) const {
    if (y < 0 || y >= int(casas.size()) || x < 0 || x >= int(casas[std::size_t(y)].size())) return '#';
    return casas[std::size_t(y)][std::size_t(x)];
  }
  bool chao(int x, int y) const { return em(x, y) == '#'; }
};

inline int peca(const Fase& f, int x, int y) {
  return f.chao(x, y - 1) * 1 + f.chao(x + 1, y) * 2 + f.chao(x, y + 1) * 4 + f.chao(x - 1, y) * 8;
}

// Os mesmos números que o jogo usa.
struct Pulo { float andar = 6, impulso = 9, gravidade = 20; };
inline float altura(const Pulo& p) { return p.impulso * p.impulso / (2 * p.gravidade); }
inline float alcance(const Pulo& p, float subir) {         // distância ao cair em um lugar "subir" casas acima
  float d = p.impulso * p.impulso - 2 * p.gravidade * subir;
  return d < 0 ? -1 : p.andar * (p.impulso + std::sqrt(d)) / p.gravidade;
}
```

O 14, por exemplo, é direita, baixo e esquerda: a borda de cima do chão. A casa de fora do mapa conta como chão. Assim, a borda da tela não ganha um acabamento que ninguém vê.

## A régua do pulo

"Será que alcança?" é a pergunta mais feita no dia. Sem ferramenta, a resposta custa abrir o jogo, andar até lá e pular. A `alcance` responde com os números do jogo, os de [Gravidade e pulo](/conceitos/gravidade-e-pulo-em-jogos). No editor, desenhe o arco por cima do mapa.

## O conferidor

Ele anda pela fase como o Faísca faria: de cada lugar de pé, tenta todos os outros ao alcance do pulo. O que não foi visitado é impossível.

```cpp conferir.cpp
#include <print>
#include <queue>
#include <set>
#include "fase.h"

using Lugar = std::pair<int, int>;

bool vaga(const Fase& f, int x, int y) { return !f.chao(x, y); }
bool emPe(const Fase& f, int x, int y) { return vaga(f, x, y) && f.chao(x, y + 1); }

// Conta aproximada: ignora paredes no meio do arco.
bool alcanca(const Pulo& p, Lugar a, Lugar b) {
  float subir = float(a.second - b.second), lado = float(std::abs(a.first - b.first));
  return alcance(p, subir) >= lado;
}

std::vector<std::string> conferir(const Fase& f, const Pulo& p) {
  std::vector<std::string> avisos;
  std::vector<Lugar> pes;
  Lugar inicio{-1, -1};
  for (int y = 0; y < int(f.casas.size()); ++y)
    for (int x = 0; x < int(f.casas[std::size_t(y)].size()); ++x) {
      if (f.em(x, y) == 'F') inicio = {x, y};
      if (emPe(f, x, y)) pes.push_back({x, y});
      if (std::string("SFb").contains(f.em(x, y)) && !emPe(f, x, y))
        avisos.push_back(std::format("({}, {}): '{}' está no ar, sem chão embaixo", x, y, f.em(x, y)));
    }
  if (inicio.first < 0) return {"falta o começo (F)"};
  std::set<Lugar> visto{inicio};
  for (std::queue<Lugar> fila({inicio}); !fila.empty(); fila.pop())
    for (Lugar q : pes) if (!visto.contains(q) && alcanca(p, fila.front(), q)) { visto.insert(q); fila.push(q); }
  for (auto [x, y] : pes)
    if (char c = f.em(x, y); (c == 'S' || c == 'b') && !visto.contains({x, y}))
      avisos.push_back(std::format("({}, {}): {} fora de alcance", x, y, c == 'S' ? "a saída está" : "bateria"));
  return avisos;
}

int main() {
  const Pulo pulo;
  std::println("altura do pulo: {:.1f} casas; no plano alcança {:.1f}; subindo 1, {:.1f}", altura(pulo), alcance(pulo, 0), alcance(pulo, 1));
  Fase f{{"....................",
          "..............b.....",
          ".....b.......###....",
          "....###.............",
          ".F.................S",
          "#####...####....####"}};
  for (const auto& linha : f.casas) std::println("  {}", linha);
  std::print("peças do chão de baixo:");
  for (int x = 0; x < 12; ++x) if (f.chao(x, 5)) std::print(" {}", peca(f, x, 5));
  std::println("");
  for (const auto& a : conferir(f, pulo)) std::println("AVISO {}", a);

  f.casas[3] = "....###...##........";                       // o designer põe um degrau
  std::println("com um degrau: {} avisos", conferir(f, pulo).size());
}
```

```bash
g++ -std=c++23 -Wall -Wextra conferir.cpp -o conferir && ./conferir
```

```text saída
altura do pulo: 2.0 casas; no plano alcança 5.4; subindo 1, 4.6
  ....................
  ..............b.....
  .....b.......###....
  ....###.............
  .F.................S
  #####...####....####
peças do chão de baixo: 14 14 14 14 12 6 14 14 12
AVISO (14, 1): bateria fora de alcance
com um degrau: 0 avisos
```

O aviso diz **onde** está o problema, e o conserto foi uma plataforma. Um conferidor desses pode rodar em todas as fases a cada envio, como em [Integração contínua](/conceitos/integracao-continua-para-cpp).

Ele é otimista: ignora paredes no meio do pulo. Serve para pegar o impossível. Quem diz se a fase é **boa** são pessoas jogando.

## Outras que se pagam

| Ferramenta | O que poupa |
| --- | --- |
| Pincel de objetos com espaçamento sorteado | Plantar cem tufos de grama um a um |
| Carimbo: copiar um pedaço e colar virado | Refazer salas parecidas |
| Mapa de calor das mortes | Adivinhar onde o jogo está difícil demais |
| Linhas ligando botão e porta | Abrir o inspetor para saber quem abre quem |
| Contador na tela: baterias, inimigos, tempo | Contar à mão |
| Recomeçar neste ponto | Atravessar a fase a cada teste |

## Como descobrir o que fazer

Sente ao lado de quem faz as fases por uma hora e **fique calado**. Anote cada gesto repetido e cada suspiro. Três cliques feitos duzentas vezes por dia valem mais que o recurso que a pessoa pediu na reunião.

Depois entregue em uma semana uma versão feia. Se ela for usada, melhore.

> [!nao] Aviso, e não proibição
>
> Uma bateria impossível pode ser proposital: ela se abre com um item de outra fase. Deixe a pessoa marcar "**é assim mesmo**", com o motivo escrito. Um aviso sem essa saída passa a ser ignorado, e leva os outros junto.

> [!atencao] Números copiados
>
> A régua precisa ler o mesmo arquivo de ajustes do jogo. Se alguém copiou "gravidade 20" para dentro da ferramenta, no dia em que o jogo mudar para 24 ela vai aprovar pulos impossíveis, com toda a segurança.
