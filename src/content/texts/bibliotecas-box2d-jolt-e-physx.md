> [!definicao]
>
> Uma **biblioteca de física** é tudo o que este módulo mostrou, pronto e afinado por anos: detecção, solver, juntas, consultas e sono. Em C++, três nomes aparecem sempre: **Box2D**, para jogos 2D, e **Jolt** e **PhysX**, para 3D.

> [!analogia] A massa de pastel
>
> Dá para fazer a massa de pastel em casa: farinha, água, um gole de cachaça, braço e uma tarde. Quem faz uma vez entende por que ela borbulha. Mas a barraca da feira que vende quatrocentos por dia compra a **massa pronta**, e gasta o tempo no recheio, que é o que o freguês lembra. O recheio é o seu jogo.

```animacao
massa-de-pastel-cpp
```

## Os três

| | Box2D | Jolt Physics | PhysX |
| --- | --- | --- | --- |
| Dimensões | 2D | 3D | 3D |
| Escrita em | C | C++17 | C++ |
| Quem faz | Erin Catto | Jorrit Rouwe | NVIDIA |
| Licença | MIT | MIT | BSD |
| Ponto forte | Pilhas firmes, API pequena | Muitos núcleos, mundos grandes | Recursos de robótica e cálculo na placa de vídeo |
| Onde aparece | Um sem-número de jogos 2D | Horizon Forbidden West, Death Stranding 2, Godot | Unity no 3D, muitos jogos da década passada |

Há outras. **Bullet** é antiga, aberta e ainda usada. **Havok** é comercial e está em muitos jogos grandes. **Chaos** é a da Unreal Engine, que aposentou a PhysX na versão 5.

## Quase as mesmas palavras

Quem aprende uma lê as outras, porque a divisão é a mesma:

| Ideia | Box2D 3.2 | Jolt | PhysX |
| --- | --- | --- | --- |
| O mundo | `b2WorldId` | `PhysicsSystem` | `PxScene` |
| O corpo | `b2BodyId` | `BodyID` | `PxRigidDynamic` |
| A forma | `b2ShapeId` | `Shape` | `PxShape` |
| A prenda entre dois | `b2JointId` | `Constraint` | `PxJoint` |
| Um passo | `b2World_Step` | `Update` | `simulate` e `fetchResults` |

Um trecho com a Jolt, no estilo do exemplo oficial. Ele é para ler, e não foi executado aqui; a preparação do mundo, mais comprida, ficou de fora:

```cpp
BodyCreationSettings bola(new SphereShape(0.5f), RVec3(0.0_r, 2.0_r, 0.0_r), Quat::sIdentity(),
                          EMotionType::Dynamic, Camadas::MOVEL);
BodyID id = corpos.CreateAndAddBody(bola, EActivation::Activate);
corpos.SetLinearVelocity(id, Vec3(0.0f, -5.0f, 0.0f));
mundo.Update(1.0f / 60.0f, 1, &memoriaTemporaria, &tarefas);
```

Você reconhece tudo: a forma, a posição, a rotação, o tipo dinâmico, a camada, a velocidade e o passo fixo.

## Uma camada fina no meio

O jogo inteiro chamando `b2Body_...` diretamente é um jogo que não troca de biblioteca nunca mais. Escreva as poucas perguntas que **o seu jogo** faz e deixe a biblioteca em um arquivo só:

```cpp fisica.h
#pragma once
#include <memory>

struct Lugar { float x, y; };

class Fisica {                                   // o que o jogo precisa, com palavras do jogo
 public:
  Fisica();
  ~Fisica();
  int caixote(Lugar centro, float lado);
  void chao(float altura);
  void chutar(int quem, Lugar impulso);
  void passo();
  Lugar onde(int quem) const;

 private:
  struct Dentro;                                 // a Box2D mora aqui
  std::unique_ptr<Dentro> d_;
};
```

```cpp fisica.cpp
#include "fisica.h"
#include <box2d/box2d.h>
#include <vector>

struct Fisica::Dentro { b2WorldId mundo; std::vector<b2BodyId> corpos; };

Fisica::Fisica() : d_(std::make_unique<Dentro>()) {
  b2WorldDef def = b2DefaultWorldDef();
  def.gravity = {0, -10};
  d_->mundo = b2CreateWorld(&def);
}
Fisica::~Fisica() { b2DestroyWorld(d_->mundo); }

int Fisica::caixote(Lugar c, float lado) {
  b2BodyDef corpo = b2DefaultBodyDef();
  corpo.type = b2_dynamicBody;
  corpo.position = {c.x, c.y};
  b2BodyId id = b2CreateBody(d_->mundo, &corpo);
  b2ShapeDef forma = b2DefaultShapeDef();
  b2Polygon caixa = b2MakeBox(lado / 2, lado / 2);
  b2CreatePolygonShape(id, &forma, &caixa);
  d_->corpos.push_back(id);
  return int(d_->corpos.size()) - 1;
}
void Fisica::chao(float altura) {
  b2BodyDef corpo = b2DefaultBodyDef();          // sem tipo: estático
  corpo.position = {0, altura - 0.5f};
  b2BodyId id = b2CreateBody(d_->mundo, &corpo);
  b2ShapeDef forma = b2DefaultShapeDef();
  b2Polygon caixa = b2MakeBox(50, 0.5f);
  b2CreatePolygonShape(id, &forma, &caixa);
}
void Fisica::chutar(int quem, Lugar j) { b2Body_ApplyLinearImpulseToCenter(d_->corpos[size_t(quem)], {j.x, j.y}, true); }
void Fisica::passo() { b2World_Step(d_->mundo, 1.0f / 60, 4); }
Lugar Fisica::onde(int quem) const {
  auto p = b2Body_GetPosition(d_->corpos[size_t(quem)]);
  return {float(p.x), float(p.y)};
}
```

```cpp main.cpp
#include <print>
#include "fisica.h"

int main() {
  Fisica fisica;
  fisica.chao(0);
  int caixa = fisica.caixote({1, 3}, 1);
  for (int q = 0; q < 120; ++q) fisica.passo();
  std::println("caiu e parou em   ({:.1f}, {:.1f})", fisica.onde(caixa).x, fisica.onde(caixa).y);
  fisica.chutar(caixa, {5, 0});
  for (int q = 0; q < 120; ++q) fisica.passo();
  std::println("depois do chute:  ({:.1f}, {:.1f})", fisica.onde(caixa).x, fisica.onde(caixa).y);
}
```

```bash
g++ -std=c++23 -Wall -Wextra main.cpp fisica.cpp -o main -lbox2d && ./main
```

```text saída
caiu e parou em   (1.0, 0.5)
depois do chute:  (3.1, 0.5)
```

O `main.cpp` não sabe que a Box2D existe. É o [Pimpl](/conceitos/pimpl-e-tempo-de-compilacao-em-cpp) do módulo de arquitetura em um uso real. Não tente cobrir **todos** os recursos na sua camada: cubra os que o jogo usa hoje.

## Escolher

```ramos
Qual é o seu caso?
Uso Unity, Godot ou Unreal -> A física da engine
Jogo 2D em C++ -> Box2D
Jogo 3D em C++ -> Jolt
Robôs, ou milhares de corpos na placa de vídeo -> PhysX
Plataforma com pulo de precisão e ladrilhos -> Talvez nenhuma: um controlador próprio
Quero aprender -> Escreva um pequeno e depois use uma pronta
```

A penúltima linha é séria. Muitos jogos de plataforma 2D não usam biblioteca nenhuma, porque quase nada na fase precisa quicar e rolar.

> [!nao] Repetir igual em outra máquina
>
> Box2D e Jolt são feitas para dar o **mesmo** resultado quando recebem as mesmas entradas, com condições descritas na documentação de cada uma. Isso importa para replay e para jogo em rede com [lockstep](/conceitos/lockstep-deterministico-em-jogos). Leia essas condições antes de contar com elas.

> [!atencao] Um tutorial de outra versão
>
> A Box2D mudou por completo da 2.4, com classes como `b2World`, para a 3, com funções como `b2World_Step`. Metade dos tutoriais da internet é da antiga e não compila na nova. Confira a versão antes de copiar qualquer linha.
