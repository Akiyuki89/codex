> [!definicao]
>
> **Colisão contínua**, ou **CCD**, é conferir o **caminho** do objeto durante o quadro, e não só o lugar onde ele terminou. Sem isso, o que é rápido atravessa o que é fino. Esse defeito se chama *tunneling*.

> [!analogia] A foto do gol
>
> Uma câmera tira uma foto a cada segundo atrás do gol. Em uma foto a bola está na marca do pênalti. Na seguinte, já bateu na rede. **Nenhuma foto** mostra a bola cruzando a linha, e quem só olha as fotos jura que ela apareceu do outro lado. Para decidir se foi gol, é preciso ligar as duas posições com um risco e ver **por onde** ele passa.

```animacao
foto-do-gol-cpp
```

## Quando o túnel acontece

A conta é curta. Uma bala a 60 m/s, a 60 quadros por segundo, anda **1 metro por quadro**. Uma parede de 20 centímetros cabe cinco vezes nesse salto. A bala só é vista se, por sorte, terminar um quadro lá dentro.

```cpp tunel.cpp
#include <print>

int main() {
  const float dt = 1.0f / 60, parede = 5.03f, grossura = 0.2f;
  for (float v : {6.0f, 30.0f, 60.0f, 120.0f}) {
    float x = 0;
    bool viu = false;
    for (int q = 0; q < 120 && !viu; ++q) {
      x += v * dt;
      viu = x >= parede && x <= parede + grossura;           // só olha onde terminou
    }
    std::println("a {:>3} m/s, anda {:.1f} m por quadro: {}", v, v * dt, viu ? "bateu" : "atravessou");
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra tunel.cpp -o tunel && ./tunel
```

```text saída
a   6 m/s, anda 0.1 m por quadro: bateu
a  30 m/s, anda 0.5 m por quadro: atravessou
a  60 m/s, anda 1.0 m por quadro: atravessou
a 120 m/s, anda 2.0 m por quadro: atravessou
```

O defeito engana porque depende da sorte. Uma bala a 30 m/s **às vezes** bate, conforme a distância de onde saiu. É o tipo de erro que some quando você tenta mostrá-lo a alguém.

## Saída 1: passos menores

Dividir o quadro em quatro faz a bala andar 25 centímetros por vez. Resolve para objetos um pouco rápidos. Para uma bala de 300 m/s seriam necessários dezenas de subpassos, para todo mundo, por causa de um objeto só.

## Saída 2: varrer o caminho

Em vez de mover e conferir, pergunte: "em que **momento** deste quadro eu encosto?". Para caixas alinhadas, a resposta vem eixo por eixo. No x, a bala entra na faixa da parede em um instante e sai em outro. No y, a mesma coisa. Ela está dentro da parede quando está dentro **nas duas faixas ao mesmo tempo**.

```cpp varredura.cpp
#include <algorithm>
#include <limits>
#include <optional>
#include <print>

struct Vetor { float x, y; };
struct Caixa { Vetor c, meia; };                 // centro e metade do tamanho

struct Toque { float quando; Vetor normal; };    // quando: 0 = início do quadro, 1 = fim

std::optional<Toque> varrer(Caixa movel, Vetor passo, Caixa parado) {
  const float infinito = std::numeric_limits<float>::infinity();
  // Engorda a parede com o tamanho da bala: agora a bala é um ponto.
  const Vetor soma{parado.meia.x + movel.meia.x, parado.meia.y + movel.meia.y};
  float entra = -infinito, sai = infinito;
  Vetor normal{};

  auto eixo = [&](float de, float quanto, float centro, float meia, Vetor menos, Vetor mais) {
    if (quanto == 0) return de > centro - meia && de < centro + meia;       // paralelo: ou está na faixa ou não
    float t1 = (centro - meia - de) / quanto, t2 = (centro + meia - de) / quanto;
    if (t1 > t2) std::swap(t1, t2);
    if (t1 > entra) { entra = t1; normal = quanto > 0 ? menos : mais; }
    sai = std::min(sai, t2);
    return true;
  };
  if (!eixo(movel.c.x, passo.x, parado.c.x, soma.x, {-1, 0}, {1, 0})) return std::nullopt;
  if (!eixo(movel.c.y, passo.y, parado.c.y, soma.y, {0, -1}, {0, 1})) return std::nullopt;
  if (entra >= sai || entra < 0 || entra > 1) return std::nullopt;
  return Toque{entra, normal};
}

int main() {
  const Caixa parede{{5, 0}, {0.1f, 2}};
  const Caixa bala{{2, 0}, {0.05f, 0.05f}};
  struct Tiro { const char* nome; Vetor passo; };
  for (Tiro t : {Tiro{"reto e muito rápido", {20, 0}}, Tiro{"na diagonal", {20, 4}}, Tiro{"passa por cima", {20, 20}}, Tiro{"curto demais", {2, 0}}}) {
    if (auto r = varrer(bala, t.passo, parede))
      std::println("{:<20} bate em {:.0f}% do quadro, com o centro em x={:.2f}, normal ({:.0f}, {:.0f})", t.nome,
                   r->quando * 100, bala.c.x + t.passo.x * r->quando, r->normal.x, r->normal.y);
    else
      std::println("{:<20} não bate", t.nome);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra varredura.cpp -o varredura && ./varredura
```

```text saída
reto e muito rápido  bate em 14% do quadro, com o centro em x=4.85, normal (-1, 0)
na diagonal          bate em 14% do quadro, com o centro em x=4.85, normal (-1, 0)
passa por cima       não bate
curto demais         não bate
```

Com o passo de 20 metros, cem vezes a grossura da parede, a batida foi encontrada no lugar certo: 4,85, que é a face da parede menos meia bala. Não importa a velocidade.

A primeira linha da função tem um truque que vale guardar. Engordar a parede com o tamanho da bala transforma "caixa contra caixa" em **"ponto contra caixa"**, que é um [raio](/conceitos/intersecoes-raio-plano-esfera-e-caixa).

## Depois de achar o instante

| O que fazer | Quando |
| --- | --- |
| Parar em `quando` e sumir | Balas, flechas |
| Andar até lá, refletir a velocidade e usar o **resto** do quadro | Bolas que quicam, sinuca |
| Andar até lá e deslizar pela parede | [Personagem](/conceitos/controlador-de-personagem-com-colisao) |

## Quem precisa disso

Ligar a colisão contínua em tudo custa caro. Nas bibliotecas ela é uma opção por corpo. A Box2D já protege os objetos dinâmicos contra o cenário **estático** sozinha, e a opção `isBullet` estende isso a outros corpos em movimento. Use-a em poucos objetos.

Muitas vezes a melhor saída é não ter bala. Um tiro de fuzil chega ao alvo antes do próximo quadro; trocar o objeto por um raio instantâneo é mais barato e mais exato. Está em [Armas: hitscan e projétil](/conceitos/armas-hitscan-e-projetil).

> [!atencao] Parede de papel
>
> Antes de qualquer algoritmo, engrosse o cenário. Um chão com 2 centímetros de espessura é um convite ao túnel; com 1 metro, quase nada o atravessa. A parte de baixo ninguém vê.
