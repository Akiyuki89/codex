> [!definicao]
>
> O mouse diz em que **pixel** a pessoa clicou. O jogo precisa saber **o que** ela clicou. Em 2D é só desfazer a câmera. Em 3D a tela perdeu a profundidade, e o clique vira um **raio**: uma linha que sai da câmera, passa pelo pixel e segue fundo adentro.

> [!analogia] O dedo na vidraça
>
> Encoste o dedo na janela, bem em cima de uma árvore lá fora. Seu dedo está tocando o **vidro**, não a árvore. Mas a linha que sai do seu olho, passa pelo dedo e continua chega nela. Se houver um poste no caminho, é o poste que você está apontando.

```animacao
dedo-na-vidraca-cpp
```

## Em duas dimensões

A câmera 2D faz tela = (mundo − alvo) × zoom + deslocamento. De trás para a frente:

mundo = (tela − deslocamento) ÷ zoom + alvo

Com alvo (1.000, 500), deslocamento (160, 90) e zoom 2, um clique em (200, 110) dá: (40 ÷ 2, 20 ÷ 2) + (1.000, 500) = **(1.020, 510)**. Na raylib é `GetScreenToWorld2D(mouse, camera)`.

## Em três dimensões

Use a câmera do artigo sobre [espaços](/conceitos/espacos-de-coordenadas-local-mundo-camera-e-tela): em (0, 2, 10), olhando para a frente, com 90 graus de visão, em uma janela de 640 por 360.

Clique em (320, 270): bem no meio na horizontal, três quartos para baixo.

1. Pixel para -1..1: x = 0; y = 1 − 2 × 270 ÷ 360 = **-0,5**.
2. Direção vista da câmera: (0, -0,5, -1). Desce meio metro a cada metro para a frente.
3. Onde toca o chão? A câmera está a 2 de altura. Descendo 0,5 por metro, chega ao chão depois de 2 ÷ 0,5 = **4 metros** para a frente. O z sai de 10 e vai a 6.

O clique foi no ponto **(0, 0, 6)** do chão.

## O programa

```cpp clique.cpp
#include <raylib.h>
#include <raymath.h>
#include <optional>
#include <print>
#include <string>
#include <vector>

struct Objeto { std::string nome; Vector3 pos; float raio; };

std::optional<Vector3> noChao(Ray r) {
  if (r.direction.y >= 0) return std::nullopt;              // olha para o céu: nunca chega
  float t = -r.position.y / r.direction.y;
  return r.position + r.direction * t;
}

const Objeto* clicado(Ray r, const std::vector<Objeto>& objetos) {
  const Objeto* melhor = nullptr;
  float perto = 1e9f;
  for (const Objeto& o : objetos) {
    RayCollision c = GetRayCollisionSphere(r, o.pos, o.raio);
    if (c.hit && c.distance < perto) { perto = c.distance; melhor = &o; }
  }
  return melhor;
}

int main() {
  Camera3D cam{.position = {0, 2, 10}, .target = {0, 2, 0}, .up = {0, 1, 0}, .fovy = 90,
               .projection = CAMERA_PERSPECTIVE};
  std::vector<Objeto> objetos{{"bateria", {3, 4, 0}, 0.5f}, {"parede", {6, 6, -10}, 3}, {"aspirador", {-2, 1, 4}, 1}};

  for (Vector2 mouse : {Vector2{320, 270}, Vector2{374, 144}, Vector2{390, 130}, Vector2{240, 210}, Vector2{320, 20}}) {
    Ray raio = GetScreenToWorldRayEx(mouse, cam, 640, 360);
    const Objeto* o = clicado(raio, objetos);
    auto chao = noChao(raio);
    std::println("clique ({}, {}): {:<10} chão: {}", mouse.x, mouse.y, o ? o->nome : "nada",
                 chao ? TextFormat("(%.1f, %.1f, %.1f)", chao->x, chao->y, chao->z) : "não toca");
  }
}
```

```bash
g++ -std=c++23 clique.cpp -o clique -lraylib && ./clique
```

```text saída
clique (320, 270): nada       chão: (0.0, 0.0, 6.0)
clique (374, 144): bateria    chão: não toca
clique (390, 130): parede     chão: não toca
clique (240, 210): aspirador  chão: (-5.3, 0.0, -2.0)
clique (320, 20): nada       chão: não toca
```

O primeiro clique confirma a conta feita à mão. No segundo, a parede está atrás da bateria e também é atravessada pelo raio; ganhou a **mais próxima**. Um pouco para o lado, no terceiro, o raio passa raspando pela bateria e chega à parede. Sem comparar distâncias, o resultado dependeria da ordem da lista.

Em um jogo aberto você usaria `GetScreenToWorldRay(GetMousePosition(), cam)`, sem informar o tamanho. A versão terminada em `Ex` aceita o tamanho da janela como parâmetro, e por isso roda sem janela nenhuma: ótima para testes.

## Usos

| No jogo | O que fazer com o raio |
| --- | --- |
| Mandar o personagem andar até ali | Cruzar com o chão |
| Selecionar uma unidade | O objeto mais próximo atingido |
| Atirar na mira do meio da tela | Raio no centro da janela, sem usar o mouse |
| Arrastar um móvel | Cruzar com o chão a cada quadro |
| Mostrar o nome ao passar o mouse | O mesmo, sem clique |

As contas de raio com esfera, caixa e plano estão em [Interseções](/conceitos/intersecoes-raio-plano-esfera-e-caixa).

## Antes do mundo, a interface

Um clique em um botão do inventário não pode mandar o herói andar para trás do botão. A ordem certa é perguntar primeiro à interface. Se ela usou o clique, o mundo nem fica sabendo.

> [!atencao] Selecionar coisa pequena
>
> Acertar uma moeda de 4 pixels é um suplício, mais ainda no toque. Use uma esfera de seleção **maior** que o desenho. Se o raio não atingir nada, escolha o objeto mais perto da linha, dentro de um limite.
