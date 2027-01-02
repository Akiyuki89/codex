> [!definicao]
>
> Um **gizmo** é o conjunto de **alças** que o editor desenha sobre o objeto escolhido. Setas movem, arcos giram, cubinhos escalam. Cada cor é um eixo: **vermelho** para x, **verde** para y, **azul** para z. Arrastar uma alça muda o objeto só naquele eixo.

> [!analogia] A cortina no trilho
>
> Você puxa a cortina, e a mão sobe e desce um pouco no caminho. A cortina não liga: ela só anda **no trilho**. Da sua mão, conta apenas a parte que aponta na direção do trilho. Uma seta de gizmo é um trilho. O mouse passeia pela tela toda, e o objeto desliza em linha reta.

```animacao
cortina-no-trilho-cpp
```

## O problema: a tela é plana

O mouse dá dois números, e o mundo tem três. Um ponto da tela corresponde a uma **linha inteira** no mundo: tudo que está atrás dele. Essa linha é o **raio do mouse**. Ele sai da câmera e passa pelo ponto, com a conta inversa de [Câmera e projeção](/conceitos/camera-e-projecao-em-jogos).

Temos então duas linhas no espaço: o raio e o eixo da alça. Elas quase nunca se cruzam. A resposta é o ponto do eixo que fica **mais perto** do raio.

```cpp gizmo.h
#pragma once
#include <cmath>
#include <optional>
#include <glm/glm.hpp>
#include <glm/gtc/matrix_transform.hpp>

struct Raio { glm::vec3 origem, direcao; };

struct Camera {
  glm::vec3 olho{0, 3, 8}, alvo{0, 0, 0};
  glm::vec2 tela{640, 360};
  glm::mat4 vista() const { return glm::lookAt(olho, alvo, {0, 1, 0}); }
  glm::mat4 projecao() const { return glm::perspective(glm::radians(60.0f), tela.x / tela.y, 0.1f, 100.0f); }
  Raio raio(glm::vec2 mouse) const {
    glm::vec4 area(0, 0, tela);
    glm::vec3 m(mouse.x, tela.y - mouse.y, 0);                       // na tela o y desce; aqui, sobe
    glm::vec3 perto = glm::unProject(m, vista(), projecao(), area);
    glm::vec3 longe = glm::unProject({m.x, m.y, 1}, vista(), projecao(), area);
    return {perto, glm::normalize(longe - perto)};
  }
  glm::vec2 naTela(glm::vec3 p) const {
    glm::vec3 v = glm::project(p, vista(), projecao(), glm::vec4(0, 0, tela));
    return {v.x, tela.y - v.y};
  }
};

// Quanto andar no eixo, a partir de p, para ficar o mais perto possível do raio.
inline std::optional<float> noEixo(const Raio& r, glm::vec3 p, glm::vec3 eixo) {
  glm::vec3 w = p - r.origem;
  float b = glm::dot(eixo, r.direcao);
  float resto = 1 - b * b;
  if (resto < 1e-3f) return std::nullopt;                            // olhando ao longo da seta
  return (b * glm::dot(r.direcao, w) - glm::dot(eixo, w)) / resto;
}

inline float encaixar(float v, float passo) { return passo > 0 ? std::round(v / passo) * passo : v; }

class Arrasto {
  glm::vec3 inicio, eixo;
  float pegou = 0;
public:
  Arrasto(const Raio& r, glm::vec3 posicao, glm::vec3 e) : inicio(posicao), eixo(e), pegou(noEixo(r, posicao, e).value_or(0)) {}
  glm::vec3 mover(const Raio& r, float passo = 0) const {
    auto t = noEixo(r, inicio, eixo);
    return t ? inicio + eixo * encaixar(*t - pegou, passo) : inicio;
  }
};
```

O `pegou` guarda **em que ponto da seta** a mão agarrou. Sem ele, no primeiro instante o objeto saltaria para debaixo do cursor.

E tudo é calculado a partir do `inicio`, e não da posição do quadro anterior. Somar pequenos passos acumula erro, e com a grade ligada o objeto nunca sairia do lugar, porque cada passo arredondaria para zero.

```cpp arrastar.cpp
#include <print>
#include "gizmo.h"

int main() {
  Camera cam;
  glm::vec3 caixa(0, 0, 0);
  const glm::vec3 X(1, 0, 0);
  glm::vec2 mouse = cam.naTela(caixa + X * 0.8f);                    // pega perto da ponta da seta
  Arrasto a(cam.raio(mouse), caixa, X);

  std::println("{:>12} {:>10} {:>10}", "mouse", "livre x", "grade 0,5");
  for (glm::vec2 anda : {glm::vec2(0, 0), {30, 0}, {60, -40}, {90, 25}, {120, 0}}) {
    Raio r = cam.raio(mouse + anda);
    glm::vec3 p = a.mover(r), g = a.mover(r, 0.5f);
    std::println("{:>5.0f},{:>5.0f}  {:>9.2f} {:>10.2f}   y={:.0f} z={:.0f}", anda.x, anda.y, p.x, g.x, p.y, p.z);
  }

  Camera deFrente;
  deFrente.olho = {8, 0, 0};                                         // olhando na direção do X
  auto t = noEixo(deFrente.raio(deFrente.tela / 2.0f), caixa, X);
  std::println("câmera ao longo da seta: {}", t ? "calculou" : "sem resposta, a seta é desligada");
}
```

```bash
g++ -std=c++23 -Wall -Wextra arrastar.cpp -o arrastar && ./arrastar
```

```text saída
       mouse    livre x  grade 0,5
    0,    0       0.00       0.00   y=0 z=0
   30,    0       0.82       1.00   y=0 z=0
   60,  -40       1.60       1.50   y=0 z=0
   90,   25       2.45       2.50   y=0 z=0
  120,    0       3.29       3.50   y=0 z=0
câmera ao longo da seta: sem resposta, a seta é desligada
```

O mouse subiu 40 pontos e desceu 25, e o y e o z da caixa continuaram em zero. A cortina ficou no trilho. Com a grade, o x pulou de meio em meio.

Com a câmera alinhada à seta, qualquer movimento do mouse jogaria o objeto para o infinito. Editores escondem essa alça quando o ângulo fica pequeno.

## Girar e escalar

| Alça | A conta |
| --- | --- |
| Mover em um plano | Onde o raio fura o plano |
| Girar | No plano do arco, o ângulo entre o ponto em que pegou e o de agora: `atan2(b) - atan2(a)` |
| Escalar em um eixo | A distância de agora dividida pela de quando pegou |
| Escalar por igual | Quanto o mouse andou, sem raio nenhum |

Na escala, **multiplique** pela razão. Somar faria um objeto pequeno crescer muito mais depressa que um grande.

## Detalhes de quem usa o dia todo

- **Tamanho fixo na tela.** O gizmo de um objeto distante precisa continuar clicável: multiplique o tamanho pela distância até a câmera.
- **Por cima de tudo.** Desenhe sem o teste de profundidade, senão a alça some dentro do objeto.
- **Alvo maior que o desenho.** A seta tem 3 pontos de largura; aceite cliques a até 8.
- **Mundo ou local.** Em um carro virado, "para a frente" pode ser do mundo ou do carro. Ofereça os dois.
- **Um arrasto, um desfazer.** Duzentos movimentos do mouse viram **uma** entrada, como em [Desfazer e refazer](/conceitos/desfazer-e-refazer-em-jogos).

> [!nao] Pronto para usar
>
> A **ImGuizmo** é uma biblioteca aberta que desenha e calcula esses gizmos dentro do Dear ImGui, recebendo as matrizes da câmera e do objeto. Para a maioria dos editores, ela resolve. Saber a conta ajuda quando algo anda para o lado errado.

> [!atencao] Pai girado
>
> Se o objeto tem um pai, o arrasto foi calculado no **mundo**, e a posição guardada é **local**. Converta com a inversa da matriz do pai antes de gravar. O sintoma do esquecimento é o objeto andar em uma direção esquisita só quando é filho de alguém.
