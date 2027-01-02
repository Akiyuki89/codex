> [!definicao]
>
> Três recursos dão peso a um impacto. O **tremor** mexe a câmera por um instante. O **hit stop** congela os envolvidos por alguns quadros. As **partículas** mostram de onde veio a força. Nenhum deles muda o dano. Todos mudam a impressão dele.

> [!analogia] O prato da fanfarra
>
> No circo, o acrobata salta, gira e cai em pé. No instante exato em que os pés tocam o chão, a banda dá a batida no **prato**. Antes dela houve um **silêncio** de meio segundo, com todo mundo prendendo o ar. O salto seria igual sem a banda. Com ela, a arquibancada sente o chão. E o músico sabe que, se batesse o prato a cada passo do acrobata, na hora do salto ninguém ouviria nada.

```animacao
prato-da-fanfarra-cpp
```

## Tremor com trauma

O primeiro tremor que todos escrevem sorteia uma posição por quadro durante meio segundo e para de repente. Fica nervoso, e duas explosões seguidas não se somam. O jeito que funciona guarda um número de **trauma**, entre 0 e 1:

- cada pancada **soma** um pouco, com teto em 1;
- ele cai sozinho, sempre na mesma velocidade;
- o deslocamento é **trauma ao quadrado** × máximo × ruído.

O quadrado faz o começo ser forte e o fim sumir com suavidade.

```cpp tremor.h
#pragma once
#include <algorithm>
#include <cmath>

// Ruído suave: passa por valores sorteados sem dar saltos. De -1 a 1.
inline float ruido(float t, int semente) {
  auto ponto = [&](int i) { unsigned h = unsigned(i) * 374761393u + unsigned(semente) * 668265263u; h = (h ^ (h >> 13)) * 1274126177u; return float(h % 2001) / 1000 - 1; };
  const int i = int(std::floor(t));
  const float f = t - float(i), s = f * f * (3 - 2 * f);
  return ponto(i) * (1 - s) + ponto(i + 1) * s;
}

struct Tremor {
  float trauma = 0, tempo = 0;
  float maximo = 12;                             // pontos da tela
  float ajuste = 1;                              // vem do menu: 0 desliga

  void bater(float quanto) { trauma = std::min(1.0f, trauma + quanto); }
  void passo(float dt) { trauma = std::max(0.0f, trauma - 1.4f * dt); tempo += dt; }
  float x() const { return trauma * trauma * maximo * ajuste * ruido(tempo * 18, 6); }
  float y() const { return trauma * trauma * maximo * ajuste * ruido(tempo * 18, 2); }
};
```

```cpp main.cpp
#include <print>
#include <string>
#include "tremor.h"

int main() {
  Tremor t;
  for (int q = 0; q < 72; ++q) {
    if (q == 4) t.bater(0.4f);                               // um tiro
    if (q == 24) t.bater(0.9f);                              // uma explosão
    t.passo(1.0f / 60);
    if (q % 3 == 0) {
      std::string linha(41, ' ');
      linha[20] = '.';
      linha[size_t(std::lround(20 + t.x() * 1.6f))] = 'O';
      std::println("{:>2} trauma {:.2f} |{}|", q, t.trauma, linha);
    }
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra main.cpp -o main && ./main
```

```text saída
 0 trauma 0.00 |                    O                    |
 3 trauma 0.00 |                    O                    |
 6 trauma 0.33 |                    .O                   |
 9 trauma 0.26 |                   O.                    |
12 trauma 0.19 |                    O                    |
15 trauma 0.12 |                    O                    |
18 trauma 0.05 |                    O                    |
21 trauma 0.00 |                    O                    |
24 trauma 0.88 |                O   .                    |
27 trauma 0.81 |              O     .                    |
30 trauma 0.74 |                    .   O                |
33 trauma 0.67 |                    .        O           |
36 trauma 0.60 |                    .      O             |
39 trauma 0.53 |                    .O                   |
42 trauma 0.46 |                 O  .                    |
45 trauma 0.39 |                   O.                    |
48 trauma 0.32 |                    O                    |
51 trauma 0.25 |                    .O                   |
54 trauma 0.18 |                    O                    |
57 trauma 0.11 |                    O                    |
60 trauma 0.04 |                    O                    |
63 trauma 0.00 |                    O                    |
66 trauma 0.00 |                    O                    |
69 trauma 0.00 |                    O                    |
```

Cada linha são três quadros, e o `O` é a posição da câmera. O tiro mal aparece. A explosão joga a câmera para os dois lados, e ela volta ao centro aos poucos.

Em 3D, prefira tremer o **giro** em vez da posição: uma câmera que anda 20 centímetros pode entrar na parede. Um tremor pequeno de inclinação lateral convence mais do que um grande de lado.

Some o tremor **na hora de desenhar** e não o guarde na posição da câmera. Se guardar, ela sai do lugar e não volta.

## Hit stop

No momento do golpe, quem bateu e quem apanhou **param** por alguns quadros. O olho ganha tempo para ver o contato, e o cérebro lê o atraso como resistência: a espada encontrou algo duro.

```cpp parada.cpp
#include <print>
#include <string>

struct Lutador {
  float x, v;
  int congelado = 0;
  void passo() { if (congelado > 0) { --congelado; return; } x += v; }
};

int main() {
  for (int parada : {0, 4}) {
    Lutador faisca{0, 2}, aspirador{20, 0}, drone{40, -1};
    std::string rastroF, rastroD;
    bool bateu = false;
    for (int q = 0; q < 24; ++q) {
      if (!bateu && faisca.x >= aspirador.x - 4) {
        bateu = true;
        faisca.congelado = aspirador.congelado = parada;     // só os dois envolvidos
        aspirador.v = 3;                                     // o arremesso sai depois da parada
      }
      const float fx = faisca.x, dx = drone.x;
      faisca.passo();
      aspirador.passo();
      drone.passo();
      rastroF += faisca.x == fx ? '|' : '-';
      rastroD += drone.x == dx ? '|' : '-';
    }
    std::println("parada de {} quadros   golpe {}   drone ao fundo {}", parada, rastroF, rastroD);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra parada.cpp -o parada && ./parada
```

```text saída
parada de 0 quadros   golpe ------------------------   drone ao fundo ------------------------
parada de 4 quadros   golpe --------||||------------   drone ao fundo ------------------------
```

O `|` é quadro parado. O drone, que não tem nada com a briga, seguiu voando.

| Golpe | Quadros a 60 fps |
| --- | --- |
| Tapinha | 2 ou 3 |
| Golpe médio | 4 a 6 |
| Golpe final | 8 a 12, com a câmera aproximando |

Passou de uns 12, parece que o jogo travou. Continue **lendo os botões** durante a parada, senão o [buffer](/conceitos/pulo-que-responde-bem-coyote-time-e-buffer) perde o próximo golpe. Um detalhe que ajuda: quem apanhou treme no lugar por 1 ou 2 pontos enquanto está congelado.

## Partículas que informam

Um punhado de faíscas aleatórias é melhor que nada. Partículas com **informação** são outra coisa:

| O que mostram | Como |
| --- | --- |
| Direção do golpe | Um leque apontado para onde a força foi |
| Material | Faísca no metal, lasca na madeira, poeira na parede |
| Força | Quantidade e velocidade |
| Acertou ou foi bloqueado | Cor e formato diferentes |

Elas devem ser rápidas: aparecem no quadro do contato, freiam depressa e somem em menos de meio segundo. Como criar milhares sem pesar está em [Sistema de partículas](/conceitos/sistema-de-particulas-em-jogos).

## A receita de uma pancada

**Quadro a quadro**

```fluxo
0 | Contato: dano, som, hitbox e hurtbox conferidas
0 | Inimigo fica branco por 2 quadros; faíscas saem
0 a 4 | Os dois congelam; o inimigo vibra
5 | O inimigo é arremessado; a câmera recebe trauma
5 a 30 | O tremor cai, a poeira baixa, o controle já voltou
```

O tremor começa **junto com o arremesso**, e não com o contato. Durante a parada, a quietude é o que dá o contraste.

> [!atencao] Sem botão de desligar
>
> Tremor e tela piscando causam enjoo e, em pessoas com epilepsia fotossensível, podem causar uma crise. Ofereça um controle de 0 a 100% para o tremor, e evite clarões fortes repetidos: a recomendação internacional é não passar de **três por segundo**.
