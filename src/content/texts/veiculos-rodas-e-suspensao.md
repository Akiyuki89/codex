> [!definicao]
>
> Nos jogos, um carro costuma ser **um corpo só**, a carroceria, flutuando sobre quatro **molas invisíveis**. A roda que se vê é enfeite: é desenhada no lugar em que a mola terminou. Essa técnica se chama *raycast vehicle*.

> [!analogia] O carrinho de bebê na calçada
>
> Na calçada de pedra portuguesa, o carrinho **sem molas** sacode o bebê a cada pedrinha. O **com molas** deixa a roda subir e descer, e o assento quase não se mexe. Agora tire o amortecimento e deixe só a mola: passada a última pedra, o bebê continua subindo e descendo, como em uma cama elástica. Uma peça **empurra**, a outra **acalma**.

```animacao
carrinho-de-bebe-na-calcada-cpp
```

## Uma roda

De cada canto da carroceria sai um raio para baixo, com o comprimento da suspensão. Se encontrou chão antes do fim, a mola está apertada:

- **mola** = dureza × quanto apertou
- **amortecedor** = atrito × velocidade com que está apertando
- a força para cima é a soma dos dois, e nunca negativa (o chão não puxa).

O programa passa um quarto de carro por uma lombada, com três amortecedores:

```cpp mola.cpp
#include <algorithm>
#include <cmath>
#include <print>

float chao(float x) { return x > 3 && x < 4 ? 0.12f : 0.0f; }      // uma lombada de 12 cm

int main() {
  const float dt = 1.0f / 240, massa = 300, dureza = 30000, repouso = 0.5f, v = 8;
  std::println("amortecedor   subiu até   desceu até   balançou por");
  for (float amortece : {300.0f, 2500.0f, 6000.0f}) {
    float y = repouso - massa * 10 / dureza, vy = 0;               // já assentado com o peso
    const float normal = y;
    float apertoAntes = repouso - y, alto = y, baixo = y, calmo = 0;
    for (int i = 0; i < 240 * 6; ++i) {
      float x = v * float(i) * dt;
      float aperto = std::clamp(repouso - (y - chao(x)), 0.0f, repouso);
      float forca = std::max(0.0f, dureza * aperto + amortece * (aperto - apertoAntes) / dt);
      apertoAntes = aperto;
      vy += (forca / massa - 10) * dt;
      y += vy * dt;
      alto = std::max(alto, y);
      baixo = std::min(baixo, y);
      if (std::abs(y - normal) > 0.01f) calmo = float(i) * dt - 3 / v;
    }
    std::println("{:>11}   {:>6.0f} cm   {:>7.0f} cm   {:>8.1f} s", amortece, (alto - normal) * 100, (baixo - normal) * 100, calmo);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra mola.cpp -o mola && ./mola
```

```text saída
amortecedor   subiu até   desceu até   balançou por
        300       15 cm       -12 cm        5.3 s
       2500       15 cm        -4 cm        0.7 s
       6000       31 cm        -1 cm        0.7 s
```

O amortecedor fraco deixa o carro balançando por segundos. O forte demais transmite a pancada inteira para a carroceria. O do meio sobe como o fraco e assenta logo.

Para acertar os números sem chutar, parta do quanto o carro deve afundar parado: dureza = peso da parte ÷ afundamento. Aqui, 3.000 N ÷ 0,1 m = 30.000. O amortecedor "exato", que volta sem balançar, é 2 × √(dureza × massa), perto de 6.000. Carros usam algo entre um quarto e metade disso.

## Virar

As rodas da frente apontam para um lado, as de trás seguem reto. O carro gira em torno de um ponto, e o raio da curva é **distância entre os eixos ÷ tangente do ângulo**:

```cpp curva.cpp
#include <cmath>
#include <numbers>
#include <print>

int main() {
  const float dt = 1.0f / 60, entreEixos = 2.5f, v = 10;
  for (float graus : {5.0f, 15.0f, 30.0f}) {
    const float volante = graus * std::numbers::pi_v<float> / 180;
    float x = 0, y = 0, rumo = 0, longe = 0;
    while (rumo < 2 * std::numbers::pi_v<float>) {           // uma volta completa
      rumo += v / entreEixos * std::tan(volante) * dt;
      x += std::cos(rumo) * v * dt;
      y += std::sin(rumo) * v * dt;
      longe = std::fmax(longe, std::hypot(x, y));            // o ponto oposto fica a um diâmetro
    }
    std::println("rodas a {:>2}°: raio {:>5.1f} m na conta, {:>5.1f} m na pista", graus, entreEixos / std::tan(volante), longe / 2);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra curva.cpp -o curva && ./curva
```

```text saída
rodas a  5°: raio  28.6 m na conta,  28.6 m na pista
rodas a 15°: raio   9.3 m na conta,   9.3 m na pista
rodas a 30°: raio   4.3 m na conta,   4.3 m na pista
```

Em alta velocidade, limite o ângulo das rodas. Trinta graus a 100 km/h viram o carro em um espaço que nenhum pneu aguenta. Quase todo jogo de corrida diminui o ângulo conforme a velocidade sobe.

## O pneu anda para a frente, não de lado

Separe a velocidade da roda em duas partes: ao longo dela e de lado. A primeira fica livre, com motor e freio. A segunda o pneu tenta **zerar**, com uma força que tem teto:

```cpp
float deLado = escalar(velocidadeDaRoda, direita);
float querer = -deLado * massaNaRoda / dt;                   // o que pararia o deslize já
float teto = aderencia * forcaDaMola;                        // roda no ar não segura nada
float forcaLateral = std::clamp(querer, -teto, teto);        // passou do teto: derrapou
```

O **derrapar** nasce dessa última linha. Puxar o freio de mão é diminuir a `aderencia` das rodas de trás. A frente segura, a traseira foge, o carro roda. Jogo de corrida descontraído usa aderência alta e pouca perda; simulador usa curvas medidas em pneus reais.

## Ajustes que salvam o carro

| Problema | Ajuste |
| --- | --- |
| Capota em qualquer curva | Baixe o centro de massa, até abaixo do piso se preciso |
| Aplica a força lateral e inclina demais | Aplique-a na altura do centro de massa |
| Treme parado | Passos menores (240 por segundo) e deslize zerado abaixo de 0,1 m/s |
| Roda afunda na quina do meio-fio | Troque o raio por uma esfera varrida |
| Duro de controlar no teclado | Suavize o volante: o ângulo leva uns 0,2 s para chegar ao fim |

> [!nao] E as rodas de verdade?
>
> Dá para fazer cada roda como um corpo, preso por uma junta de roda. Em 2D funciona muito bem e é o que o `b2WheelJoint` da Box2D oferece. Em 3D e em alta velocidade, cilindros girando depressa sobre triângulos do chão dão trancos, e por isso o raio venceu.

> [!atencao] Mola dura em passo grande
>
> Dobrar a dureza para o carro "não encostar no chão" pode fazê-lo [explodir](/conceitos/integracao-euler-e-verlet). Se precisar de mola dura, aumente o número de subpassos. Para segurar o fim do curso, ponha um batente: abaixo de certa altura, trate como colisão.
