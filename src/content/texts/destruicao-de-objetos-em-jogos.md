> [!definicao]
>
> **Destruir** um objeto, para a física, é tirar um corpo do mundo e pôr vários no lugar. O trabalho está em três perguntas: **quando** quebra, **em que pedaços** e **o que cai** depois.

> [!analogia] A barra de chocolate
>
> A barra de chocolate já vem com os **riscos**. Ela parece inteira, mas quem a fez decidiu de antemão por onde vai partir. Um toque leve não faz nada. Uma pancada forte solta os quadradinhos, e sempre pelos riscos. Ninguém precisa calcular, na hora, como o chocolate racha.

```animacao
barra-de-chocolate-cpp
```

## Pedaços prontos

Quem modela o vaso faz duas versões: inteiro e **em cacos**. No jogo existe só o inteiro. No momento da quebra, ele some e os cacos aparecem no mesmo lugar, com a mesma velocidade mais um empurrão que sai do ponto da batida:

```cpp vaso.cpp
#include <cmath>
#include <print>
#include <vector>

struct Vetor { float x, y; };
struct Caco { Vetor pos, vel; };
struct Vaso {
  Vetor pos, vel;
  float resistencia = 8;                         // impulso que ele aguenta
  std::vector<Vetor> riscos{{-0.2f, 0.3f}, {0.2f, 0.3f}, {-0.2f, -0.2f}, {0.2f, -0.2f}};     // centro de cada caco
};

std::vector<Caco> bater(const Vaso& v, Vetor onde, float impulso) {
  if (impulso < v.resistencia) return {};        // só balançou
  std::vector<Caco> cacos;
  for (Vetor r : v.riscos) {
    Vetor p{v.pos.x + r.x, v.pos.y + r.y}, d{p.x - onde.x, p.y - onde.y};
    float dist = std::hypot(d.x, d.y) + 0.1f, forca = (impulso - v.resistencia) * 0.3f / dist;
    cacos.push_back({p, {v.vel.x + d.x / dist * forca, v.vel.y + d.y / dist * forca}});
  }
  return cacos;
}

int main() {
  const Vaso vaso{{0, 1}, {2, 0}};
  for (float impulso : {5.0f, 14.0f}) {
    auto cacos = bater(vaso, {-0.4f, 1}, impulso);
    std::println("impulso {}: {} cacos", impulso, cacos.size());
    for (const Caco& c : cacos) std::println("  de ({:>4.1f}, {:.1f}) sai a ({:.1f}, {:>4.1f})", c.pos.x, c.pos.y, c.vel.x, c.vel.y);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra vaso.cpp -o vaso && ./vaso
```

```text saída
impulso 5: 0 cacos
impulso 14: 4 cacos
  de (-0.2, 1.3) sai a (3.7,  2.5)
  de ( 0.2, 1.3) sai a (3.8,  0.9)
  de (-0.2, 0.8) sai a (4.5, -2.5)
  de ( 0.2, 0.8) sai a (4.0, -0.7)
```

A batida veio da esquerda. Os cacos mais perto dela receberam o empurrão maior, os de cima sobem e os de baixo descem. O `vaso.vel` somado a todos é o que faz um vaso **em movimento** se espalhar para a frente, e não parar no ar para quebrar.

Use o **impulso** da batida como medida, e não a velocidade. Uma bolinha de papel a 20 m/s não quebra nada; uma bigorna a 2 m/s quebra. A física já calculou o impulso ao [resolver a batida](/conceitos/resposta-a-colisao-atrito-e-restituicao).

## Quem ficou sem apoio?

Em uma parede de blocos, o tiro remove alguns. Os de cima só devem cair se não houver **nenhum caminho** de blocos até o chão. Parta do chão e vá marcando os vizinhos, como tinta se espalhando:

```cpp parede.cpp
#include <array>
#include <cmath>
#include <print>
#include <queue>
#include <string>
#include <utility>

using Parede = std::array<std::string, 7>;

void tiro(Parede& p, float cx, float cy, float raio) {
  for (size_t y = 0; y < p.size(); ++y)
    for (size_t x = 0; x < p[0].size(); ++x)
      if (std::hypot(float(x) - cx, (float(y) - cy) * 2) < raio) p[y][x] = ' ';
}

int soltar(Parede& p) {                          // marca com 'o' quem perdeu a ligação com o chão
  const int A = int(p.size()), L = int(p[0].size());
  std::array<std::array<bool, 40>, 7> firme{};
  std::queue<std::pair<int, int>> fila;
  auto visitar = [&](int y, int x) {
    if (y < 0 || y >= A || x < 0 || x >= L || p[size_t(y)][size_t(x)] != '#' || firme[size_t(y)][size_t(x)]) return;
    firme[size_t(y)][size_t(x)] = true;
    fila.push({y, x});
  };
  for (int x = 0; x < L; ++x) visitar(A - 1, x);             // começa pela fileira do chão
  while (!fila.empty()) {
    auto [y, x] = fila.front();
    fila.pop();
    visitar(y - 1, x);  visitar(y + 1, x);  visitar(y, x - 1);  visitar(y, x + 1);
  }
  int soltos = 0;
  for (int y = 0; y < A; ++y)
    for (int x = 0; x < L; ++x)
      if (p[size_t(y)][size_t(x)] == '#' && !firme[size_t(y)][size_t(x)]) { p[size_t(y)][size_t(x)] = 'o'; ++soltos; }
  return soltos;
}

int main() {
  Parede p;
  p.fill(std::string(30, '#'));
  auto mostrar = [&](const char* o) { std::println("{}", o); for (const auto& l : p) std::println("  {}", l); };
  tiro(p, 8, 3, 5);
  std::println("primeiro tiro: {} blocos soltos", soltar(p));
  tiro(p, 17, 3, 5);
  tiro(p, 26, 3, 5);
  tiro(p, 2, 3, 4);
  int n = soltar(p);
  mostrar("depois de mais três:");
  std::println("blocos soltos: {}", n);
}
```

```bash
g++ -std=c++23 -Wall -Wextra parede.cpp -o parede && ./parede
```

```text saída
primeiro tiro: 0 blocos soltos
depois de mais três:
  oooooooooooooooooooooooooooooo
  oooooo     oooo     oooo     o
                                
                                
                                
  ######     ####     ####     #
  ##############################
blocos soltos: 45
```

O primeiro buraco não derrubou nada, porque a parede ao redor segurava. Com a faixa do meio inteira aberta, o topo virou um pedaço solto, marcado com `o`. Agora ele deixa de ser parede e vira **um** [corpo dinâmico](/conceitos/corpos-rigidos-em-jogos), formado por todos aqueles blocos juntos.

Este método olha só a ligação. Um prédio inteiro preso por um tijolo continua em pé. Jogos que querem mais somam o peso que cada bloco carrega e quebram o que passar do limite.

## De onde vêm os pedaços

| Jeito | Como é | Quando usar |
| --- | --- | --- |
| Cacos modelados à mão | O artista corta | Vasos, caixotes, janelas |
| Corte automático antes do jogo | Espalha pontos no objeto; cada lugar vai para o ponto mais próximo (*Voronoi*) | Pedra, concreto, muitos objetos |
| Corte durante o jogo | O mesmo, no lugar exato do tiro | Poucos objetos importantes |
| Blocos ou voxels | O mundo já é feito de pedaços | Jogos de construir e cavar |

## Destroço custa

Dez paredes de trinta cacos são trezentos corpos novos no mesmo quadro. Ponha um orçamento:

- um limite de cacos vivos; passou, o mais antigo some;
- cacos pequenos só batem no cenário, não entre si, pelas [camadas](/conceitos/camadas-de-colisao-e-gatilhos);
- parados, [dormem](/conceitos/dormir-e-acordar-corpos); depois de uns segundos, encolhem e somem;
- os menores nem são corpos: são partículas;
- crie-os antes, em um [pool](/conceitos/object-pool-reaproveitar-balas-e-particulas-em-cpp), para não alocar no momento da explosão.

> [!atencao] Nascer um dentro do outro
>
> Se as formas dos cacos se sobrepõem um pouco no instante da troca, a física empurra todos para fora ao mesmo tempo, e um vaso de barro explode como uma bomba. Encolha a forma de colisão de cada caco em alguns milímetros.
