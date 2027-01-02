> [!definicao]
>
> **Root motion** é usar o movimento da **raiz** do esqueleto, gravado na animação, para mover o personagem no mundo. No modo comum, chamado *in place*, o boneco corre sem sair do lugar, e o **código** o empurra.

> [!analogia] Passos na areia
>
> Ande na praia e olhe para trás. Cada pegada é **nítida**, porque o pé ficou parado enquanto o corpo passava por cima. Agora peça a um amigo que puxe você por uma corda enquanto você anda. Se ele puxa mais depressa que o seu passo, as pegadas viram **riscos**. O seu andar está perfeito. Quem errou foi a corda.

```animacao
passos-na-areia-cpp
```

## O pé que patina

Ao andar de verdade, o corpo não avança em velocidade constante. Ele acelera quando empurra o chão e perde um pouco a cada pisada. Se o código empurra a 100 pontos por segundo o tempo todo, há instantes em que o corpo anda mais do que o pé permitiria. O pé apoiado **escorrega**.

O programa mede isso. O clipe diz quanto a raiz avançou em cada instante, e o pé apoiado fica firme quando o corpo segue exatamente esse avanço:

```cpp patina.cpp
#include <cmath>
#include <numbers>
#include <print>

constexpr float VOLTA = 2 * std::numbers::pi_v<float>;
constexpr float CICLO = 1.0f, PASSADA = 100;                     // um ciclo de 1 s avança 100 pontos

// Quanto a raiz andou desde o começo do clipe, com o vai e vem natural do passo.
float raizEm(float t) {
  float voltas = std::floor(t / CICLO), f = t / CICLO - voltas;
  return PASSADA * (voltas + f + 0.015f * std::sin(2 * VOLTA * f));
}

int main() {
  struct { const char* nome; float rapidez; bool raiz; } modos[]{
      {"código a 100 por segundo", 100, false}, {"código a 130 por segundo", 130, false}, {"root motion", 0, true}};
  const float dt = 1 / 60.0f;
  for (auto& [nome, rapidez, raiz] : modos) {
    float x = 0, escorregou = 0, t = 0;
    for (int q = 0; q < 180; ++q, t += dt) {
      float gravado = raizEm(t + dt) - raizEm(t);                // o avanço que deixaria o pé firme
      float andou = raiz ? gravado : rapidez * dt;
      x += andou;
      escorregou += std::abs(andou - gravado);
    }
    std::println("{:<26} andou {:>3.0f}, o pé escorregou {:>3.0f}", nome, x, escorregou);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra patina.cpp -o patina && ./patina
```

```text saída
código a 100 por segundo   andou 300, o pé escorregou  36
código a 130 por segundo   andou 390, o pé escorregou  90
root motion                andou 300, o pé escorregou   0
```

Com a rapidez média certa, o pé ainda patina um pouco. Com a rapidez errada, patina muito. Com root motion, o erro some, porque o corpo anda **o que o clipe andou**.

## O que se tira do clipe

A cada quadro, o jogo pergunta: "quanto a raiz andou e girou desde o quadro anterior?". Esse pedaço é **retirado** da pose e entregue ao personagem:

```cpp
V2 andou = raizEm(clipe, t + dt) - raizEm(clipe, t);   // no clipe, virado para a frente
mover(personagem, girar(andou, personagem.angulo));    // vira o pedaço para onde ele olha, e a colisão confere
```

Repare que é uma **diferença**, e não uma posição. Se fosse a posição, no fim do clipe o personagem voltaria ao começo, com um salto. É a queixa clássica: "ele anda e volta".

## Qual usar

| | Código move | Animação move |
| --- | --- | --- |
| Resposta ao controle | Imediata | Espera o passo |
| Pé firme | Precisa de ajuste | De graça |
| Mudar a rapidez | Um número | Acelerar o clipe, ou gravar outro |
| Em rede | Mais direto | Exige mais cuidado |
| Combina com | Corrida, pulo | Golpe com avanço, escalada, cutscene, criatura pesada |

Muitos jogos misturam: o código na locomoção e a raiz nas ações especiais. Quem controla um herói ágil quer resposta. Quem assiste a um gigante quer peso.

## Diminuir a patinação sem root motion

1. **Acerte o ritmo do clipe** à rapidez. Se o andar foi gravado a 100 e o herói vai a 130, toque o clipe a 1,3 vezes.
2. Use [mistura](/conceitos/mistura-de-animacoes-blending) entre andar e correr.
3. Prenda o pé apoiado com [cinemática inversa](/conceitos/cinematica-inversa-ik-em-jogos).

O primeiro item sozinho resolve a maior parte, e custa uma divisão.

> [!nao] Pular até um ponto certo
>
> Uma escalada gravada sobe 2 metros, e o muro tem 2,3. As engines oferecem o **ajuste ao alvo** (*motion warping*, *target matching*): a diferença é distribuída ao longo do clipe, e a mão termina na beirada.

> [!atencao] A parede não assistiu ao ensaio
>
> O clipe avança 100 pontos mesmo com um muro na frente. Nunca some direto na posição: entregue o deslocamento ao [controlador com colisão](/conceitos/controlador-de-personagem-com-colisao), que pode cortar o passo.
