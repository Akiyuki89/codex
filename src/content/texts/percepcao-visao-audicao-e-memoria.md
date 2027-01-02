> [!definicao]
>
> **Percepção** é a parte da IA que responde "o que este inimigo sabe agora?". Ela fica entre o mundo e a decisão. O jogo conhece a posição exata do Faísca. O aspirador só conhece o que seus **olhos e ouvidos** alcançaram, e o que ainda **lembra**.

> [!analogia] Esconde-esconde
>
> Quem procura não sabe onde estão os outros. **Vê** quem está à frente e não está atrás do muro. **Ouve** um risinho no corredor e vai conferir, sem ter certeza. **Lembra** que a Bia correu para o lado da caixa d'água. Cinco minutos depois, a Bia já pode estar em qualquer lugar. A graça da brincadeira está nessas falhas. Um procurador que sabe tudo estraga o jogo.

```animacao
esconde-esconde-cpp
```

## Ver: três perguntas, da mais barata à mais cara

**O aspirador vê o Faísca?**

```fluxo
Alcance | Está a menos de 8 metros?
Cone | Está dentro do ângulo do olhar?
Linha livre | Há parede entre os dois?
```

Se uma responde não, as seguintes nem são feitas. A ordem importa: a distância custa uma conta, e a linha livre percorre o mapa.

O cone usa o [produto escalar](/conceitos/produto-escalar-e-produto-vetorial): escalar maior que o cosseno da metade do ângulo. A linha livre anda do olho até o alvo em passos curtos e para se pisar em parede. Em jogo com física, quem responde é o [raycast](/conceitos/raycast-e-consultas-em-jogos).

```cpp sentidos.h
#pragma once
#include <algorithm>
#include <cmath>
#include <string>
#include <vector>

struct V2 { float x = 0, y = 0; };
using Mapa = std::vector<std::string>;
inline float distancia(V2 a, V2 b) { return std::hypot(b.x - a.x, b.y - a.y); }

inline bool linhaLivre(const Mapa& m, V2 a, V2 b) {
  int passos = int(distancia(a, b) * 8) + 1;                       // oito conferências por casa
  for (int i = 0; i <= passos; ++i) {
    float t = float(i) / passos;
    if (m[int(a.y + (b.y - a.y) * t)][int(a.x + (b.x - a.x) * t)] == '#') return false;
  }
  return true;
}

struct Olhos { float alcance = 8, cosMeio = 0.707f; };              // 45 graus para cada lado

inline bool ve(const Mapa& m, const Olhos& o, V2 eu, V2 olhar, V2 alvo) {
  float d = distancia(eu, alvo);
  if (d > o.alcance) return false;
  if (d < 0.5f) return true;                                       // encostado
  float escalar = (olhar.x * (alvo.x - eu.x) + olhar.y * (alvo.y - eu.y)) / d;
  return escalar > o.cosMeio && linhaLivre(m, eu, alvo);
}

// O barulho perde força com a distância, e a parede abafa metade.
inline float ouvido(const Mapa& m, V2 eu, V2 fonte, float volume) {
  float chega = volume - distancia(eu, fonte);
  return std::max(0.0f, linhaLivre(m, eu, fonte) ? chega : chega * 0.5f);
}
```

Este programa pinta cada casa que o aspirador `A` enxerga, olhando para a direita:

```cpp visao.cpp
#include <print>
#include "sentidos.h"

int main() {
  const Mapa m{"....................",
               "....................",
               "......##............",
               "....................",
               "..A.................",
               "....................",
               ".......#............",
               ".......#............",
               "...................."};
  const V2 eu{2.5f, 4.5f};
  for (int l = 0; l < int(m.size()); ++l) {
    for (int c = 0; c < int(m[0].size()); ++c) {
      bool viu = ve(m, {}, eu, {1, 0}, {c + 0.5f, l + 0.5f});
      std::print("{}", m[l][c] != '.' ? m[l][c] : viu ? '+' : '.');
    }
    std::println("");
  }
  std::println("passo no corredor: {:.1f}", ouvido(m, eu, {8.5f, 7.5f}, 4));
  std::println("vaso quebrado: {:.1f}", ouvido(m, eu, {8.5f, 7.5f}, 15));
}
```

```bash
g++ -std=c++23 -Wall -Wextra visao.cpp -o visao && ./visao
```

```text saída
......++............
.....++.............
....++##............
...+++++++..........
..A++++++++.........
...+++++++..........
....+++#............
.....++#............
......++............
passo no corredor: 0.0
vaso quebrado: 4.1
```

Atrás de cada parede sobra uma **sombra**: ali o Faísca pode se esconder. Nessas mesmas sombras, um vaso quebrado ainda é ouvido.

## Ouvir: o barulho é um evento

Ninguém confere todos os sons do jogo a cada quadro. Quem **faz** barulho avisa: "vaso quebrado em (8, 7), volume 15". O sistema pergunta a cada inimigo próximo se aquilo chegou até ele. Quem ouviu anota o lugar, e vai investigar **sem** saber o que era.

| Som | Volume | Efeito pretendido |
| --- | --- | --- |
| Andar agachado | 1 | Passar por trás |
| Correr | 5 | Arriscar |
| Vaso quebrado | 15 | Distrair de propósito |

## Lembrar, e esquecer

Ver por um instante não deveria disparar o alarme. Use uma **barra de alerta** que enche enquanto ele vê e esvazia quando não vê. Perto, ela enche depressa:

```cpp alerta.cpp
#include <algorithm>
#include <print>
#include <string>

int main() {
  float alerta = 0;
  for (int i = 0; i <= 12; ++i) {
    float t = i * 0.5f;
    bool viu = t < 1 || (t >= 2 && t < 4);                   // espiada rápida, depois demorada
    const float distancia = 4;                               // perto enche depressa: divide pela distância
    alerta = std::clamp(alerta + (viu ? 1.6f / distancia : -0.15f), 0.0f, 1.0f);
    std::println("{:.1f} s {} {:<10} {}", t, viu ? "vê " : "não", std::string(int(alerta * 10 + 0.5f), '='),
                 alerta >= 1 ? "perseguir" : alerta > 0.5f ? "investigar" : "");
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra alerta.cpp -o alerta && ./alerta
```

```text saída
0.0 s vê  ====       
0.5 s vê  ========   investigar
1.0 s não =======    investigar
1.5 s não =====      
2.0 s vê  =========  investigar
2.5 s vê  ========== perseguir
3.0 s vê  ========== perseguir
3.5 s vê  ========== perseguir
4.0 s não =========  investigar
4.5 s não =======    investigar
5.0 s não ======     investigar
5.5 s não ====       
6.0 s não ===        
```

Sem a barra, o primeiro meio segundo já seria perseguição. Com ela, a pessoa espia, recua e ainda tem chance. Mostre o alerta na tela, com um símbolo sobre a cabeça do inimigo.

Ao perder o Faísca de vista, ele corre até o **último lugar visto**, procura em volta e desiste. Essa anotação, com a hora, mora no [blackboard](/conceitos/blackboard-a-memoria-compartilhada).

## Ajustes que deixam justo

- **Dois cones**: um estreito e longo, que enxerga tudo; outro largo e curto, que só enche a barra.
- **Mirar em vários pontos**: cabeça, peito e pés. Só um braço de fora não conta como visto.
- **Sentir nas costas**: um raio curto em volta, para ninguém ficar colado atrás dele para sempre.
- **Tolerância**: meio segundo de atraso antes de reagir.

> [!nao] Distribua a conta
>
> Linha livre é a parte cara. Faça dez verificações por quadro, em rodízio, e não cem. Com 60 quadros por segundo, cada inimigo ainda olha várias vezes por segundo.

> [!atencao] O inimigo que lê a sua mente
>
> Se a perseguição usa a posição real do Faísca, e não a última vista, ele faz curvas atrás de paredes que não poderia conhecer. A pessoa nota na hora. Passe à decisão apenas o que a percepção anotou.
