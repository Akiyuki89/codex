> [!definicao]
>
> **Som em 3D** é ajustar cada som conforme a **posição** de quem ouve e de quem faz barulho. O jogo calcula o volume, a divisão entre os dois ouvidos e um filtro, a cada quadro. A pessoa aponta para o lado certo de olhos fechados.

> [!analogia] O mosquito no quarto escuro
>
> Luz apagada, e um mosquito. Você não vê nada, e sabe **exatamente** onde ele está. Está baixo: está longe. Ficou alto: chegou. Está mais forte no ouvido esquerdo: é à esquerda. O zumbido afinou e depois engrossou: passou voando. Entrou atrás da cortina: ficou abafado. Ninguém ensinou isso. O jogo só precisa imitar.

```animacao
mosquito-no-quarto-cpp
```

## Longe é mais baixo

Ao ar livre, dobrar a distância corta a amplitude pela **metade**. A conta é **distância mínima ÷ distância**. Com mínima de 1 metro: a 2 metros, 0,5; a 10, 0,1.

Essa curva nunca chega a zero, e o jogo ficaria com sons fraquíssimos tocando à toa. Por isso define-se também uma distância **máxima**, em que o volume morre. Muitos jogos usam curvas desenhadas à mão: a realidade é um ponto de partida.

## De que lado

O [produto escalar](/conceitos/produto-escalar-e-produto-vetorial) entre a direção do som e a **direita** do ouvinte vai de -1, todo à esquerda, a 1, todo à direita. Falta dividir entre os dois canais. Se no meio cada um receber 0,5, o som parece **afundar** ao passar pela frente. A divisão que mantém a força usa cosseno e seno, e no meio dá 0,71 para cada.

```cpp ouvir.cpp
#include <algorithm>
#include <cmath>
#include <numbers>
#include <print>

struct V2 { float x, y; };
constexpr float SOM = 343;                                            // metros por segundo, no ar

struct Ouvinte { V2 pos, direita; };                                  // direita: direção de tamanho 1
struct Mistura { float esquerda, direita, tom; };

Mistura ouvir(const Ouvinte& o, V2 fonte, V2 vel, float minima = 1, float maxima = 40) {
  const V2 ate{fonte.x - o.pos.x, fonte.y - o.pos.y};
  const float d = std::max(std::hypot(ate.x, ate.y), 0.001f);

  float volume = minima / std::max(d, minima);                        // dobra a distância, metade
  volume *= std::clamp((maxima - d) / (maxima * 0.25f), 0.0f, 1.0f);  // e morre de verdade perto do fim

  float lado = (ate.x * o.direita.x + ate.y * o.direita.y) / d;       // -1 esquerda, 1 direita
  lado *= std::min(1.0f, d / minima);                                 // colado em você, não tem lado
  const float a = (lado + 1) * std::numbers::pi_v<float> / 4;

  const float afasta = (vel.x * ate.x + vel.y * ate.y) / d;           // quanto foge de mim, em m/s
  return {volume * std::cos(a), volume * std::sin(a), SOM / (SOM + afasta)};
}

int main() {
  const Ouvinte eu{{0, 0}, {1, 0}};
  const V2 vel{20, 0};                                                // passa a 20 metros por segundo
  std::println("  x     esquerda  direita  tom");
  for (float x : {-35.0f, -20.0f, -10.0f, -4.0f, 0.0f, 4.0f, 10.0f, 20.0f, 35.0f}) {
    Mistura m = ouvir(eu, {x, 2}, vel);
    std::println("{:>4}     {:.3f}     {:.3f}   {:.3f}", x, m.esquerda, m.direita, m.tom);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra ouvir.cpp -o ouvir && ./ouvir
```

```text saída
  x     esquerda  direita  tom
 -35     0.014     0.000   1.062
 -20     0.050     0.000   1.062
 -10     0.098     0.001   1.061
  -4     0.223     0.019   1.055
   0     0.354     0.354   1.000
   4     0.019     0.223   0.950
  10     0.001     0.098   0.946
  20     0.000     0.050   0.945
  35     0.000     0.014   0.945
```

Leia de cima para baixo, como um carrinho passando na sua frente. O som cresce no ouvido esquerdo, fica igual nos dois e vai embora pelo direito. A última coluna é o **Doppler**: mais agudo chegando, normal ao lado, mais grave indo.

Com os valores, chame a sua biblioteca. Na raylib são `SetSoundVolume`, `SetSoundPan` e `SetSoundPitch`.

## Parede no meio

Um [raio](/conceitos/raycast-e-consultas-em-jogos) da fonte ao ouvinte diz se há obstáculo. Se há, abaixe o volume e **corte os agudos**: a parede deixa passar o "tum tum" da festa do vizinho, e não a letra da música. O nome é oclusão. Mude aos poucos, ou o som estala ao virar a esquina.

## O lugar tem voz

| Lugar | O que se ouve |
| --- | --- |
| Campo aberto | O som puro, e acabou |
| Banheiro | Reflexos rápidos e fortes |
| Catedral | Uma cauda de segundos |

Esse efeito é a **reverberação**. Marca-se cada sala com um ajuste, e o jogo passa de um para outro ao cruzar a porta. Uma parte de cada som vai para o barramento de reverberação.

## Em cima, embaixo, atrás

Dois volumes não dizem se o som vem de trás. O ouvido percebe isso pelo formato da orelha, que muda o som conforme a direção, e pelo atraso de menos de um milésimo de segundo entre um lado e outro. A técnica que imita isso com fones se chama **HRTF**. Bibliotecas de áudio 3D a oferecem pronta, e ela faz muita diferença em realidade virtual.

> [!nao] Onde fica o ouvinte?
>
> Em primeira pessoa, na câmera. Em terceira, a câmera está metros atrás do herói, e os passos dele soariam longe. Um meio-termo comum: posição perto do **herói** e direção da **câmera**.

> [!atencao] Som estéreo em objeto 3D
>
> Um arquivo estéreo já tem esquerda e direita decididas, e muitas bibliotecas não o posicionam. Exporte em **mono** tudo o que tem lugar no mundo. Estéreo fica para a música e o ambiente.
