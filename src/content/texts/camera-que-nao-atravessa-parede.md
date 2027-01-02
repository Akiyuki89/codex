> [!definicao]
>
> Em terceira pessoa, a câmera quer ficar a 4 metros atrás do herói. Se ele está de costas para uma parede, esses 4 metros caem **do outro lado dela**. **Colisão de câmera** é encurtar essa distância para a câmera nunca sair de onde o herói está.

> [!analogia] O pau de selfie no elevador
>
> Na praça, você estica o pau de selfie todo e cabe o grupo inteiro. Entrou no **elevador**: se insistir, a ponta bate na parede. Você recolhe **na hora**, sem pensar. Quando a porta abre, ninguém estica de uma vez na cara dos outros; vai abrindo **aos poucos**. O braço é o mesmo. O espaço é que manda.

```animacao
pau-de-selfie-cpp
```

## Três passos

1. Comece **na cabeça** do herói, um ponto que com certeza está em lugar livre.
2. Varra até a posição desejada. Se bater, a distância permitida é a da batida.
3. Aproxime-se dela: **imediatamente** para encurtar, **devagar** para esticar.

O terceiro passo parece um capricho e não é. Com a mesma rapidez nos dois sentidos, ou a parede aparece por dentro durante alguns quadros, ou a câmera pula para trás a cada poste por onde o herói passa.

```cpp camera.cpp
#include <algorithm>
#include <array>
#include <cmath>
#include <print>
#include <string>

// Visto de cima. O herói anda para a direita e olha para cima: a câmera quer ficar 4 casas abaixo dele.
const std::array<std::string, 7> mapa{
    "..............................", "..............................", "..............................",
    "........######................", "........######.....#..........", "...................#..........",
    ".............................."};
bool solido(float x, float y) {
  int cx = int(x), cy = int(y);
  return cy >= 0 && cy < 7 && cx >= 0 && cx < 30 && mapa[size_t(cy)][size_t(cx)] == '#';
}

float permitida(float x, float y, float querer, float raio) {          // varre um disco, e não um fio
  for (float d = 0; d < querer; d += 0.05f)
    for (float lado : {-raio, 0.0f, raio})
      if (solido(x + lado, y + d + raio)) return std::max(0.3f, d);
  return querer;
}

int main() {
  const float dt = 1.0f / 60, querer = 4, heroiY = 1.5f;
  float x = 4, dist = querer, maiorSalto = 0;
  std::string linha;
  bool entrou = false;
  for (int q = 0; q < 320; ++q) {
    x += 4 * dt;
    const float pode = permitida(x, heroiY, querer, 0.3f), antes = dist;
    dist = pode < dist ? pode                                          // parede: encurta já
                       : pode + (dist - pode) * std::exp(-3 * dt);     // livre: estica aos poucos
    if (dist > antes) maiorSalto = std::max(maiorSalto, dist - antes);
    entrou |= solido(x, heroiY + dist);
    if (q % 8 == 0) linha += "0123456789"[int(dist * 2)];
  }
  std::println("distância (em meias casas): {}", linha);
  std::println("entrou na parede? {}   maior passo para trás: {:.3f} casa por quadro", entrou ? "sim" : "não", maiorSalto);
}
```

```bash
g++ -std=c++23 -Wall -Wextra camera.cpp -o camera && ./camera
```

```text saída
distância (em meias casas): 8888888222222222222245667777444566777777
entrou na parede? não   maior passo para trás: 0.134 casa por quadro
```

Leia da esquerda para a direita. Com espaço, a distância é 8 meias casas. Junto ao bloco, cai de uma vez para perto. Passado o bloco, volta subindo degrau por degrau, e encolhe de novo no poste.

## Por que uma esfera

A imagem não sai de um ponto. Ela tem um plano de corte perto da câmera, o *near plane*, com alguns centímetros de largura. Se um fio passa raspando na quina, o **canto da tela** já está dentro da parede, e vê-se o interior do prédio. Use uma esfera de uns 20 a 30 centímetros, e deixe o plano de corte perto: 5 a 10 centímetros.

## O poste que passa no meio

O herói corre ao lado de uma fileira de árvores. A cada tronco, a câmera salta para a frente e volta. Dá enjoo. Algumas defesas:

| Defesa | Como funciona |
| --- | --- |
| Camada só da câmera | Troncos finos, grades e pessoas não param a câmera; veja [camadas](/conceitos/camadas-de-colisao-e-gatilhos) |
| Deixar transparente | O que fica entre a câmera e o herói some aos poucos |
| Esperar um pouco | Só encurta se o obstáculo continuar ali por uns 0,1 s. Nunca para paredes grossas |
| Raios de lado | Raios extras à esquerda e à direita percebem a parede antes, e a câmera gira para desviar |

A primeira resolve a maior parte. Dê ao cenário uma forma própria para a câmera, mais lisa que a dos personagens.

## Perto demais

De costas para um canto, a distância cai para 30 centímetros e a tela se enche com a nuca do herói. A partir de certo ponto, torne-o transparente:

```cpp
float visivel = std::clamp((dist - 0.5f) / 0.7f, 0.0f, 1.0f);    // some entre 1,2 m e 0,5 m
```

## Desenhar a fase ajuda mais

Nenhum algoritmo salva uma câmera de terceira pessoa em um corredor de 1 metro e meio. Quem monta a fase precisa saber a distância da câmera: portas largas, teto alto, cantos sem móveis na altura da cabeça. Em interiores apertados, muitos jogos trocam para uma câmera mais próxima, ou **fixa** em um canto da sala.

> [!nao] Nas engines
>
> Na Unreal, esse braço é um componente pronto, o *Spring Arm*, com o teste de colisão ligado por padrão. Na Unity, o pacote *Cinemachine* faz o papel. Os ajustes que eles pedem são os deste artigo: raio, distância e rapidez de volta.

> [!atencao] Começar do lugar errado
>
> Se a varredura começa nos **pés** ou no centro do herói, um degrau ou uma mesa já conta como parede. Se começa no ombro, o ombro pode estar dentro do muro quando ele se encosta. Comece na cabeça, e só depois vá ao ombro com uma segunda varredura.
