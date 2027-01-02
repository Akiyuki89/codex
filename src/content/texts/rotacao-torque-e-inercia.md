> [!definicao]
>
> **Torque** é a força de girar. Ele depende de duas coisas: o tamanho do empurrão e **a que distância do eixo** ele acerta. A **inércia** é o que resiste ao giro, do mesmo modo que a massa resiste ao empurrão.

> [!analogia] A porta e a dobradiça
>
> Abra uma porta pela **maçaneta**: um dedo resolve. Agora tente empurrar a dois dedos da **dobradiça**: é preciso o corpo inteiro. E se você empurrar a **borda** da porta, na direção da dobradiça, ela nem se mexe. A porta é a mesma, a força é a mesma. Mudou o lugar.

```animacao
porta-e-dobradica-cpp
```

## Andar e girar são irmãos

Tudo o que existe para andar tem um par para girar:

| Para andar | Para girar |
| --- | --- |
| Posição (m) | Ângulo (radianos) |
| Velocidade (m/s) | Giro, ou velocidade angular (rad/s) |
| Força (N) | Torque (N·m) |
| Massa (kg) | Inércia (kg·m²) |
| aceleração = força ÷ massa | aceleração do giro = torque ÷ inércia |

Você já sabe a coluna da esquerda. A da direita usa as mesmas contas com outros nomes.

## Calcular o torque em 2D

Seja `r` o caminho do centro até o ponto do empurrão. O torque é `r.x * f.y - r.y * f.x`. É o [produto vetorial](/conceitos/produto-escalar-e-produto-vetorial) em sua versão 2D, que devolve um número só. Positivo gira no sentido anti-horário, negativo no horário.

```cpp porta.cpp
#include <print>

struct Vetor { float x, y; };
float cruz(Vetor a, Vetor b) { return a.x * b.y - a.y * b.x; }

int main() {
  const float massa = 20, largura = 0.8f;
  const float inercia = massa * largura * largura / 3;       // porta que gira pela ponta
  struct Teste { const char* onde; Vetor r, forca; };
  for (Teste t : {Teste{"na maçaneta", {0.75f, 0}, {0, 10}},
                  Teste{"no meio", {0.40f, 0}, {0, 10}},
                  Teste{"perto da dobradiça", {0.05f, 0}, {0, 10}},
                  Teste{"na borda, para dentro", {0.80f, 0}, {-10, 0}}}) {
    float torque = cruz(t.r, t.forca);
    std::println("{:<22} torque {:>4.1f}, acelera {:.2f} rad/s²", t.onde, torque, torque / inercia);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra porta.cpp -o porta && ./porta
```

```text saída
na maçaneta            torque  7.5, acelera 1.76 rad/s²
no meio                torque  4.0, acelera 0.94 rad/s²
perto da dobradiça     torque  0.5, acelera 0.12 rad/s²
na borda, para dentro  torque  0.0, acelera 0.00 rad/s²
```

A maçaneta fica longe da dobradiça por esse motivo. O último caso dá zero: a força aponta **para o eixo** e não sobra nada para girar.

## Inércia: onde está o peso

Uma patinadora que fecha os braços gira mais depressa. O peso dela não mudou, só ficou mais perto do centro. Inércia é massa **vezes distância ao quadrado**, somada por todo o objeto. Para as formas comuns, a conta já está feita:

| Forma, girando pelo centro | Inércia |
| --- | --- |
| Disco cheio | massa × raio² ÷ 2 |
| Caixa | massa × (largura² + altura²) ÷ 12 |
| Aro (roda oca) | massa × raio² |

Uma caixa de 1 × 1 e uma tábua de 4 × 0,25 têm a mesma área e podem ter a mesma massa. A inércia da tábua é cerca de oito vezes maior.

## Um tranco fora do centro

Quando uma bala acerta a quina de uma caixa, a caixa **anda e gira**. Os dois efeitos saem do mesmo impulso:

```cpp quina.cpp
#include <print>

struct Vetor { float x = 0, y = 0; };
float cruz(Vetor a, Vetor b) { return a.x * b.y - a.y * b.x; }

struct Corpo {
  Vetor vel;
  float giro = 0, invMassa, invInercia;
  void tranco(Vetor j, Vetor r) {                // r: do centro até onde bateu
    vel.x += j.x * invMassa;
    vel.y += j.y * invMassa;
    giro += cruz(r, j) * invInercia;
  }
  Vetor velocidadeEm(Vetor r) const {            // a velocidade daquele ponto do corpo
    return {vel.x - giro * r.y, vel.y + giro * r.x};
  }
};

int main() {
  const float massa = 2, lado = 1;
  const float inercia = massa * (lado * lado + lado * lado) / 12;
  for (float altura : {0.0f, 0.25f, 0.5f}) {
    Corpo caixa{.vel = {}, .giro = 0, .invMassa = 1 / massa, .invInercia = 1 / inercia};
    caixa.tranco({6, 0}, {-0.5f, altura});
    std::println("bateu {:.2f} m acima do centro: anda a {} m/s, gira a {:.1f} rad/s, o topo vai a {:.1f} m/s",
                 altura, caixa.vel.x, caixa.giro, caixa.velocidadeEm({0, 0.5f}).x);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra quina.cpp -o quina && ./quina
```

```text saída
bateu 0.00 m acima do centro: anda a 3 m/s, gira a 0.0 rad/s, o topo vai a 3.0 m/s
bateu 0.25 m acima do centro: anda a 3 m/s, gira a -4.5 rad/s, o topo vai a 5.2 m/s
bateu 0.50 m acima do centro: anda a 3 m/s, gira a -9.0 rad/s, o topo vai a 7.5 m/s
```

A caixa anda à mesma velocidade nos três casos. O que muda é o giro, negativo por ser no sentido do relógio.

O método `velocidadeEm` vai aparecer em toda batida daqui em diante. O topo de uma roda que rola para a frente é mais rápido que o centro dela, e o ponto que toca o chão está **parado**. Quem resolve colisões precisa da velocidade do ponto que encostou, e não da velocidade do centro.

## Prender o giro de propósito

Com `invInercia = 0`, o corpo nunca gira, leve a batida que levar. É o que se faz com personagens, para não tombarem como uma vassoura ao esbarrar em uma quina. Na Box2D essa trava se chama `motionLocks.angularZ`.

> [!nao] E em 3D?
>
> O giro passa a ser um vetor, e a inércia vira uma tabela 3×3, porque o mesmo objeto resiste de um jeito em cada eixo: um lápis gira com dois dedos sobre o próprio comprimento e resiste bem mais a ser girado como hélice. O ângulo é guardado em um [quatérnion](/conceitos/quaternions-em-jogos).

> [!atencao] Inércia inventada
>
> Pôr a inércia igual à massa "porque funcionou na caixa" faz a tábua girar depressa demais e o aro devagar demais. O olho estranha na hora, mesmo sem saber dizer o motivo. Use a fórmula da forma, ou deixe a biblioteca calcular.
