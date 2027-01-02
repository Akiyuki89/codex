> [!definicao]
>
> Um corpo **dorme** quando fica quase parado por algum tempo. Enquanto dorme, a física não faz conta nenhuma com ele. Ele **acorda** quando algo o toca ou o empurra. Em uma fase com mil caixotes, é comum haver dez acordados.

> [!analogia] A luz do corredor
>
> No corredor do prédio há um **sensor de presença**. Passou alguém, a luz acende. Ficou meio minuto sem ninguém, apaga. Deixar tudo aceso a noite inteira também funcionaria, só que com uma conta de luz enorme. E repare no prazo: se apagasse no mesmo instante em que você para, qualquer pessoa amarrando o sapato ficaria no escuro.

```animacao
luz-do-corredor-cpp
```

## Dois números decidem

A regra precisa de uma **velocidade mínima** e de um **prazo**. Só a velocidade não serve: uma bola jogada para cima fica parada por um instante no topo da curva, e dormir ali seria ficar pendurada no céu.

```cpp soneca.cpp
#include <algorithm>
#include <cmath>
#include <print>

struct Bola {
  float y = 2, v = 0, parada = 0;
  bool acordada = true;
};

constexpr float DT = 1.0f / 60, QUASE_PARADA = 0.05f, PRAZO = 0.5f;

bool passo(Bola& b) {                            // devolve true se adormeceu neste passo
  if (!b.acordada) return false;                 // dormindo: custo zero
  b.v -= 10 * DT;
  b.y += b.v * DT;
  if (b.y <= 0) {
    b.y = 0;
    b.v = b.v < -1 ? -b.v * 0.5f : 0;
  }
  b.parada = std::abs(b.v) < QUASE_PARADA ? b.parada + DT : 0;      // mexeu: zera o relógio
  if (b.parada < PRAZO) return false;
  b.acordada = false;
  b.v = 0;
  return true;
}

void chutar(Bola& b, float impulso) {
  b.acordada = true;                             // primeiro acorda
  b.parada = 0;
  b.v += impulso;
}

int main() {
  Bola b;
  int contas = 0;
  for (int q = 1; q <= 1200; ++q) {              // vinte segundos
    if (q == 600) { std::println("{:>5.2f}s chute", q * DT); chutar(b, 4); }
    contas += b.acordada;
    if (passo(b)) std::println("{:>5.2f}s dormiu", q * DT);
  }
  std::println("quadros com conta: {} de 1200", contas);
}
```

```bash
g++ -std=c++23 -Wall -Wextra soneca.cpp -o soneca && ./soneca
```

```text saída
 2.17s dormiu
10.00s chute
11.82s dormiu
quadros com conta: 240 de 1200
```

Em vinte segundos, a bola só deu trabalho em uma parte pequena dos quadros. No topo de cada quique a velocidade passou por zero, e o prazo evitou a soneca fora de hora.

## Ilhas

Uma caixa apoiada em outra não pode decidir sozinha. Se a de baixo acorda e sai do lugar, a de cima precisa cair. Por isso os corpos que se encostam formam uma **ilha**: dormem juntos, quando **todos** estão quietos, e acordam juntos.

Descobrir as ilhas é seguir os contatos como quem segue amizades:

```cpp ilhas.cpp
#include <numeric>
#include <print>
#include <utility>
#include <vector>

struct Ilhas {
  std::vector<int> chefe;
  explicit Ilhas(int n) : chefe(size_t(n)) { std::iota(chefe.begin(), chefe.end(), 0); }
  int de(int i) { return chefe[size_t(i)] == i ? i : chefe[size_t(i)] = de(chefe[size_t(i)]); }
  void juntar(int a, int b) { chefe[size_t(de(b))] = de(a); }
};

int main() {
  // 0,1,2: uma pilha.  3,4: duas caixas lado a lado.  5: sozinha.
  const std::vector<std::pair<int, int>> contatos{{0, 1}, {1, 2}, {3, 4}};
  std::vector<bool> quieta{true, true, true, true, false, true};

  Ilhas ilhas(6);
  for (auto [a, b] : contatos) ilhas.juntar(a, b);

  std::vector<bool> podeDormir(6, true);
  for (int i = 0; i < 6; ++i) if (!quieta[size_t(i)]) podeDormir[size_t(ilhas.de(i))] = false;
  for (int i = 0; i < 6; ++i)
    std::println("caixa {}: ilha {}, {}", i, ilhas.de(i), podeDormir[size_t(ilhas.de(i))] ? "dorme" : "fica acordada");
}
```

```bash
g++ -std=c++23 -Wall -Wextra ilhas.cpp -o ilhas && ./ilhas
```

```text saída
caixa 0: ilha 0, dorme
caixa 1: ilha 0, dorme
caixa 2: ilha 0, dorme
caixa 3: ilha 3, fica acordada
caixa 4: ilha 3, fica acordada
caixa 5: ilha 5, dorme
```

A caixa 3 está quieta, e fica acordada por causa da vizinha. O chão **não** conta para formar ilha: se contasse, tudo o que pisa nele seria uma ilha só e ninguém dormiria nunca.

## O que acorda um corpo

| Acontecimento | Acorda? |
| --- | --- |
| Outro corpo acordado encosta nele | Sim |
| Impulso ou força pela função da biblioteca | Sim, em geral |
| Mudar uma junta ligada a ele | Sim, em geral |
| Uma plataforma embaixo começa a andar | Depende: confira |
| Mudar a gravidade do mundo | Costuma ser preciso acordar à mão |
| Ler a posição | Não |

Na Box2D, as funções de impulso trazem um parâmetro `wake`, que diz se a chamada deve acordar o corpo.

> [!nao] Outro ganho, este de graça
>
> Uma pilha acordada sempre oscila uma fração de milímetro. Dormindo, ela fica **imóvel**. Se a sua pilha treme depois de assentar, confira se ela está conseguindo dormir: às vezes um som de passos, um vento ou um `aplicarForca(0)` a cada quadro não deixa.

> [!atencao] A caixa que flutua
>
> O jogador derruba a parede, você apaga o corpo dela, e as caixas que estavam em cima ficam **paradas no ar**. Elas estavam dormindo e ninguém avisou. Apague sempre pela função da biblioteca, que acorda quem encostava, ou acorde a vizinhança à mão.
