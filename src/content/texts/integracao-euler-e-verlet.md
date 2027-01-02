> [!definicao]
>
> **Integrar**, em um jogo, é descobrir a próxima posição a partir da atual, andando um pedacinho de tempo. O mundo real muda sem parar; o programa muda aos saltos. Cada método de integração é um jeito de dar esse salto errando pouco.

> [!analogia] A trilha de olhos fechados
>
> Você anda em volta de uma lagoa, mas só pode **abrir os olhos a cada dez passos**. Abre, vê a direção da margem, fecha e anda reto. Como a margem faz curva, dar passos retos leva você um pouco **para fora** da trilha a cada vez. Se decidir a direção olhando para onde vai chegar, e não para onde está, o erro de um trecho compensa o do outro.

```animacao
trilha-de-olhos-fechados-cpp
```

## Duas linhas, duas ordens

Quem escreve física pela primeira vez costuma fazer assim:

```cpp
pos += vel * dt;      // Euler explícito: anda com a velocidade velha
vel += acel * dt;
```

E quem já apanhou um pouco faz assim:

```cpp
vel += acel * dt;     // Euler semi-implícito: muda a velocidade primeiro
pos += vel * dt;      // e anda com a nova
```

Parece detalhe. O teste clássico é uma bolinha presa em uma mola: puxada até 1 metro e solta, ela deveria balançar entre 1 e -1 para sempre. Medimos até onde vai cada balanço:

```cpp mola.cpp
#include <algorithm>
#include <cmath>
#include <print>

constexpr float DT = 1.0f / 60, DUREZA = 40;
float puxao(float x) { return -DUREZA * x; }     // a mola puxa de volta ao zero

int main() {
  float xe = 1, ve = 0;                          // Euler explícito
  float xs = 1, vs = 0;                          // Euler semi-implícito
  float xv = 1, antes = 1;                       // Verlet: posição de agora e a anterior

  std::println("segundo  explícito  semi-implícito  Verlet");
  for (int seg = 1; seg <= 10; ++seg) {
    float maxE = 0, maxS = 0, maxV = 0;
    for (int q = 0; q < 60; ++q) {
      float a = puxao(xe);
      xe += ve * DT;
      ve += a * DT;

      vs += puxao(xs) * DT;
      xs += vs * DT;

      float novo = 2 * xv - antes + puxao(xv) * DT * DT;
      antes = xv;
      xv = novo;

      maxE = std::max(maxE, std::abs(xe));
      maxS = std::max(maxS, std::abs(xs));
      maxV = std::max(maxV, std::abs(xv));
    }
    if (seg % 3 == 1) std::println("{:>7}  {:>9.2f}  {:>14.2f}  {:>6.2f}", seg, maxE, maxS, maxV);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra mola.cpp -o mola && ./mola
```

```text saída
segundo  explícito  semi-implícito  Verlet
      1       1.39            1.00    1.00
      4       3.76            1.00    1.00
      7      10.12            1.00    1.00
     10      27.29            1.00    1.00
```

O explícito começa bem e vai **inventando energia**. Em dez segundos a mola que balançava 1 metro balança dezenas. No jogo, é aquela corrente que treme, treme e sai voando pela tela. O semi-implícito faz a mesma quantidade de contas e fica em 1.

## Por que a ordem importa

Quando a bolinha passa pelo meio da mola, a velocidade está no máximo. O explícito usa esse valor **velho** e anda demais, sempre para fora. O semi-implícito já descontou o puxão antes de andar. Ele também erra, só que o erro de um lado do balanço é devolvido no outro, em vez de se acumular.

## Verlet: sem velocidade

O método de **Verlet** faz uma pergunta diferente: "se no último passo eu andei tanto, no próximo vou andar a mesma coisa, mais o efeito da aceleração". A velocidade não é guardada. Ela está escondida na diferença entre a posição de agora e a anterior.

Isso tem uma vantagem enorme. Se alguém **mover a bolinha à força**, para tirá-la de dentro de uma parede ou manter uma corda esticada, a velocidade se ajusta sozinha, porque ela é só uma diferença de posições. Por isso cordas, tecidos e cabelos costumam usar Verlet. Há um exemplo em [Tecido, fluidos e partículas](/conceitos/tecido-fluidos-e-particulas).

| Método | Guarda | Bom para |
| --- | --- | --- |
| Euler explícito | Posição e velocidade | Nada que tenha mola. Evite |
| Euler semi-implícito | Posição e velocidade | Quase todo jogo; é o das bibliotecas de corpos rígidos |
| Verlet | Posição e posição anterior | Cordas, tecido, partículas presas entre si |
| RK4 (quatro medições por passo) | Posição e velocidade | Órbitas e simulação científica |

## O limite de todos eles

Uma mola muito dura com um passo grande quebra até o método bom. O que conta é quanto a mola puxa durante **um** passo:

```cpp limite.cpp
#include <cmath>
#include <print>

int main() {
  for (float dureza : {1000.0f, 10000.0f, 15000.0f}) {
    float x = 1, v = 0;
    int q = 0;
    while (q < 600 && std::abs(x) < 1000) {
      v += -dureza * x / 60;
      x += v / 60;
      ++q;
    }
    if (q == 600) std::println("dureza {:>5}: dez segundos sem explodir", dureza);
    else std::println("dureza {:>5}: passou de 1 km no quadro {}", dureza, q);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra limite.cpp -o limite && ./limite
```

```text saída
dureza  1000: dez segundos sem explodir
dureza 10000: dez segundos sem explodir
dureza 15000: passou de 1 km no quadro 15
```

Há três saídas: diminuir a dureza, dividir o quadro em **subpassos** (quatro passos de 1/240 no lugar de um de 1/60) ou trocar a mola por uma [junta](/conceitos/juntas-e-restricoes-em-jogos), que corrige a distância sem empurrão.

> [!nao] O passo precisa ser fixo
>
> Os três métodos contam com um `dt` constante. Se cada quadro dura um tempo diferente, o pulo muda de altura e a mola que era estável deixa de ser. O jeito de garantir isso está em [Passo de tempo fixo e variável](/conceitos/passo-de-tempo-fixo-e-variavel).

> [!atencao] Amortecer para esconder
>
> Diante de um tremor, a tentação é multiplicar a velocidade por 0,9 até ele sumir. O tremor some, e junto some a sensação de peso: tudo passa a se mover como dentro d'água. Troque a ordem das linhas e diminua o passo antes de mexer no amortecimento.
