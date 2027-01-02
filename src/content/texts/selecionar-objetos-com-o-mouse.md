> [!definicao]
>
> **Selecionar com o mouse** (em inglês, *picking*) é descobrir **qual objeto** está debaixo do cursor. O caminho mais comum: transformar o ponto da tela em um **raio**, testar com a caixa de cada objeto e ficar com o **mais próximo** da câmera.

> [!analogia] A pescaria da festa junina
>
> Na barraca da pescaria, você segura a vara e solta a linha em um ponto. Ela desce reta e engancha **o primeiro peixe** que encontrar. Se há outro embaixo dele, esse fica para a próxima. Você não escolheu o peixe pelo nome. Escolheu **onde soltar a linha**.

```animacao
pescaria-da-festa-cpp
```

## Raio contra caixa

O raio do mouse foi explicado em [Gizmos](/conceitos/gizmos-mover-girar-e-escalar). Falta perguntar se ele atravessa uma caixa. A ideia é tratar a caixa como três pares de paredes. Em cada eixo, o raio **entra** em um momento e **sai** em outro. Ele está dentro da caixa só quando já entrou nos três e ainda não saiu de nenhum.

E se a caixa estiver girada? Em vez de girar as paredes, leve o **raio** para o mundo da caixa, com a matriz inversa. Lá, a caixa está reta.

```cpp selecao.h
#pragma once
#include <algorithm>
#include <limits>
#include <optional>
#include <string>
#include <vector>
#include <glm/glm.hpp>
#include <glm/gtc/matrix_transform.hpp>

struct Raio { glm::vec3 origem, direcao; };
struct Objeto { std::string nome; glm::mat4 matriz{1}; glm::vec3 metade{0.5f}; };   // caixa de -metade a +metade

// Distância até a caixa, ou nada.
inline std::optional<float> tocar(Raio r, const Objeto& o) {
  glm::mat4 volta = glm::inverse(o.matriz);
  glm::vec3 p = volta * glm::vec4(r.origem, 1), d = volta * glm::vec4(r.direcao, 0);   // 1 é ponto, 0 é direção
  float entra = 0, sai = std::numeric_limits<float>::infinity();
  for (int i = 0; i < 3; ++i) {
    if (std::abs(d[i]) < 1e-8f) {                       // corre paralelo a estas paredes
      if (std::abs(p[i]) > o.metade[i]) return std::nullopt;
      continue;
    }
    float a = (-o.metade[i] - p[i]) / d[i], b = (o.metade[i] - p[i]) / d[i];
    entra = std::max(entra, std::min(a, b));
    sai = std::min(sai, std::max(a, b));
  }
  return entra <= sai ? std::optional(entra) : std::nullopt;
}

struct Toque { int qual; float distancia; };
inline std::vector<Toque> tudoEmbaixo(const Raio& r, const std::vector<Objeto>& cena) {
  std::vector<Toque> t;
  for (int i = 0; i < int(cena.size()); ++i)
    if (auto d = tocar(r, cena[std::size_t(i)])) t.push_back({i, *d});
  std::ranges::sort(t, {}, &Toque::distancia);           // o mais perto primeiro
  return t;
}
```

Como a direção não é normalizada de novo depois da inversa, a distância sai na medida do **mundo**. Assim dá para comparar objetos com escalas diferentes.

## Ver com os olhos do mouse

Este teste solta a linha em **cada ponto** de uma tela pequena e escreve a letra de quem foi fisgado:

```cpp olhar.cpp
#include <print>
#include "selecao.h"

int main() {
  const glm::mat4 um(1);
  std::vector<Objeto> cena{
      {"Chão", glm::translate(um, {0, -1, 0}), {4, 0.05f, 3}},
      {"Faísca", glm::translate(um, {-0.8f, 0, 1.5f}), {0.5f, 0.9f, 0.5f}},
      {"Porta", glm::rotate(glm::translate(um, {0.8f, 0.3f, -1}), glm::radians(35.0f), {0, 0, 1}), {1.2f, 0.9f, 0.1f}},
  };
  glm::mat4 vista = glm::lookAt(glm::vec3(0, 2, 6), {0, 0, 0}, {0, 1, 0});
  const int L = 64, A = 18;
  glm::mat4 proj = glm::perspective(glm::radians(45.0f), L / (A * 2.0f), 0.1f, 100.0f);
  auto raio = [&](float x, float y) {
    glm::vec4 area(0, 0, L, A);
    glm::vec3 a = glm::unProject({x, A - y, 0}, vista, proj, area), b = glm::unProject({x, A - y, 1}, vista, proj, area);
    return Raio{a, glm::normalize(b - a)};
  };
  for (int y = 0; y < A; ++y) {
    std::string linha;
    for (int x = 0; x < L; ++x) {
      auto t = tudoEmbaixo(raio(float(x) + 0.5f, float(y) + 0.5f), cena);
      linha += t.empty() ? '.' : cena[std::size_t(t[0].qual)].nome[0];
    }
    std::println("{}", linha);
  }
  std::print("clique em (28, 7):");
  for (auto [qual, d] : tudoEmbaixo(raio(28, 7), cena)) std::print("  {} a {:.1f}", cena[std::size_t(qual)].nome, d);
  std::println("");
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra olhar.cpp -o olhar && ./olhar
```

```text saída
................................................................
................................................................
................................................................
......................................PPP.......................
...................................PPPPPPPP.....................
................................PPPPPPPPPPPP....................
.............................PPPPPPPPPPPPPPPP...................
...................FFFFFFFFFFPPPPPPPPPPPPPPPPP..................
..................FFFFFFFFFFFFPPPPPPPPPPPPP.....................
............CCCCCCCFFFFFFFFFFFCPPPPPPPPCCCCCCCCCCCCC............
..........CCCCCCCCCFFFFFFFFFFFCCCPPPCCCCCCCCCCCCCCCCCC..........
.......CCCCCCCCCCCCFFFFFFFFFFFCCCCCCCCCCCCCCCCCCCCCCCCCCC.......
....CCCCCCCCCCCCCCCFFFFFFFFFFFCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC....
..CCCCCCCCCCCCCCCCCCFFFFFFFFFFCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC..
CCCCCCCCCCCCCCCCCCCCFFFFFFFFFCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCCCCCCFFFFFFFFFCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC
CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC
clique em (28, 7):  Faísca a 4.7  Porta a 7.0
```

A porta inclinada foi encontrada pela inclinação dela, e o Faísca, que está na frente, ganhou onde os dois se cobrem. A última linha mostra a fila completa daquele ponto.

## A fila serve para alguma coisa

Em uma cena cheia, o que você quer está sempre atrás de algo. Guarde a fila. Se o próximo clique for no mesmo lugar, escolha o **seguinte**. É assim que se alcança a cadeira atrás da mesa sem mover a câmera.

Convém também **ignorar** alguns: o chão, o céu e objetos trancados. Um clique que sempre pega o chão irrita.

## O outro caminho: cor-número

Desenhe a cena mais uma vez, em uma imagem escondida, com cada objeto pintado de uma **cor que é o número dele**. Depois leia o ponto debaixo do cursor.

| | Raio | Cor-número |
| --- | --- | --- |
| Precisão | A da caixa, a não ser que teste triângulos | Exata, ponto a ponto |
| Folhas e grades vazadas | Acerta o vazio | Respeita os buracos |
| Objeto animado | Trabalhoso | Já sai certo |
| Todos embaixo do cursor | Sim | Só o da frente |
| Custo | Conta na CPU | Mais um desenho, e ler da placa de vídeo |

Ler da placa na mesma hora a obriga a parar. Peça agora e leia um ou dois quadros depois. Ninguém percebe.

Editores grandes costumam ter os dois: cor-número para o clique, raio para soltar um objeto sobre o chão.

## Caixa de seleção

Arrastar um retângulo na tela para pegar vários: projete o centro de cada objeto na tela e veja se caiu dentro. A conta é de duas dimensões. Combine as teclas de costume: Shift acrescenta, Ctrl alterna.

> [!nao] Muitos objetos
>
> Testar dez mil caixas por clique leva pouco, porque o clique é raro. Para destacar o objeto **enquanto** o mouse passa, a conta se repete todo quadro, e aí vale uma [BVH](/conceitos/grade-uniforme-quadtree-e-bvh).

> [!atencao] Clique ou arrasto?
>
> Se a pessoa aperta, move um pouco a mão e solta, foi clique ou arrasto? Use uma folga de 3 ou 4 pontos. Abaixo dela, é clique. E não selecione nada quando o mouse estiver sobre um painel.
