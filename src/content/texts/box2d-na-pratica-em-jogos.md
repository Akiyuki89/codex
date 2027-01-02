> [!definicao]
>
> A **Box2D** é uma biblioteca de física 2D, gratuita e de código aberto. Ela cuida de um **mundo** onde existem **corpos**, cada um com uma ou mais **formas**. Você pede um passo de tempo e depois pergunta onde cada corpo foi parar.

> [!analogia] A mesa de sinuca
>
> Primeiro vem a **mesa**, com o pano e as bordas. Depois você põe as **bolas**, cada uma no seu lugar. Dá a **tacada** e não toca em mais nada: elas batem, rolam e param por conta própria. Terminada a jogada, você **olha** onde cada uma parou e quem caiu na caçapa.

```animacao
mesa-de-sinuca-cpp
```

## O mesmo gesto para tudo

Toda criação tem três tempos: pedir a **definição padrão**, mudar o que interessa e **criar**. Nunca monte a definição do zero: a função padrão preenche um campo de controle, e a biblioteca recusa quem não o tem.

Neste exemplo, uma bola rola e derruba uma pilha de caixotes. Há também uma área que avisa quem passou.

```cpp boliche.cpp
#include <box2d/box2d.h>
#include <cmath>
#include <print>
#include <string>
#include <vector>

b2BodyId novoCorpo(b2WorldId mundo, b2BodyType tipo, float x, float y) {
  b2BodyDef def = b2DefaultBodyDef();                        // 1. a definição padrão
  def.type = tipo;                                           // 2. os ajustes
  def.position = {x, y};
  return b2CreateBody(mundo, &def);                          // 3. criar
}

int main() {
  b2WorldDef defMundo = b2DefaultWorldDef();
  defMundo.gravity = {0, -10};
  b2WorldId mundo = b2CreateWorld(&defMundo);

  b2ShapeDef forma = b2DefaultShapeDef();                    // densidade 1, atrito 0,6
  forma.enableSensorEvents = true;
  b2Polygon piso = b2MakeBox(15, 0.5f);                      // METADE da largura e da altura
  b2CreatePolygonShape(novoCorpo(mundo, b2_staticBody, 15, -0.5f), &forma, &piso);

  std::vector<b2BodyId> caixotes;
  b2Polygon caixa = b2MakeBox(0.5f, 0.5f);
  for (int i = 0; i < 5; ++i) {
    b2BodyId c = novoCorpo(mundo, b2_dynamicBody, 14, 0.5f + float(i));
    b2CreatePolygonShape(c, &forma, &caixa);
    caixotes.push_back(c);
  }

  b2BodyId bola = novoCorpo(mundo, b2_dynamicBody, 1, 0.8f);
  b2Circle redonda{{0, 0}, 0.8f};
  b2ShapeDef pesada = forma;
  pesada.density = 4;
  pesada.enableHitEvents = true;                             // quero saber das pancadas
  b2CreateCircleShape(bola, &pesada, &redonda);

  b2ShapeDef defSensor = b2DefaultShapeDef();
  defSensor.isSensor = true;
  defSensor.enableSensorEvents = true;
  b2Polygon faixa = b2MakeBox(0.25f, 2);
  b2CreatePolygonShape(novoCorpo(mundo, b2_staticBody, 7, 2), &defSensor, &faixa);

  auto mostrar = [&](const char* titulo) {
    std::vector<std::string> m(6, std::string(64, ' '));
    auto marca = [&](b2BodyId id, char c) {
      auto p = b2Body_GetPosition(id);
      size_t lin = size_t(p.y), col = size_t(p.x * 2.5f);
      if (lin < m.size() && col < 64) m[lin][col] = c;
    };
    for (b2BodyId c : caixotes) marca(c, '#');
    marca(bola, 'O');
    std::println("{}", titulo);
    for (size_t i = m.size(); i-- > 0;) std::println("  {}", m[i]);
    std::println("  {}", std::string(64, '='));
  };

  mostrar("antes");
  b2Body_ApplyLinearImpulseToCenter(bola, {b2Body_GetMass(bola) * 12, 0}, true);      // a tacada

  for (int q = 1; q <= 180; ++q) {
    b2World_Step(mundo, 1.0f / 60, 4);                       // passo fixo, 4 subpassos
    b2SensorEvents s = b2World_GetSensorEvents(mundo);
    for (int i = 0; i < s.beginCount; ++i)
      if (B2_ID_EQUALS(b2Shape_GetBody(s.beginEvents[i].visitorShapeId), bola)) std::println("quadro {}: a bola passou na faixa", q);
    b2ContactEvents c = b2World_GetContactEvents(mundo);
    for (int i = 0; i < c.hitCount; ++i) std::println("quadro {}: pancada a {:.1f} m/s", q, c.hitEvents[i].approachSpeed);
  }
  mostrar("depois de 3 segundos");
  b2DestroyWorld(mundo);                                     // leva tudo junto
}
```

```bash
g++ -std=c++23 -Wall -Wextra boliche.cpp -o boliche -lbox2d && ./boliche
```

```text saída
antes
                                                                  
                                     #                            
                                     #                            
                                     #                            
                                     #                            
    O                                #                            
  ================================================================
quadro 29: a bola passou na faixa
quadro 79: pancada a 8.0 m/s
quadro 79: pancada a 7.7 m/s
quadro 80: pancada a 1.9 m/s
quadro 93: pancada a 1.1 m/s
quadro 105: pancada a 2.5 m/s
quadro 106: pancada a 1.9 m/s
quadro 118: pancada a 2.4 m/s
quadro 145: pancada a 1.8 m/s
quadro 180: pancada a 1.1 m/s
depois de 3 segundos
                                                                  
                                                                  
                                                                  
                                                                  
                                                    #             
                                   #   #        O  #    #         
  ================================================================
```

O desenho marca só o **centro** de cada corpo, com `O` para a bola e `#` para os caixotes.

## Pontos em que todos tropeçam

| Detalhe | O que acontece se errar |
| --- | --- |
| `b2MakeBox` recebe **metade** do tamanho | Caixas com o dobro do esperado, presas umas nas outras |
| Unidade é o metro | Um herói de 32 "metros" cai em câmera lenta |
| Ângulo como `b2Rot` | Use `b2Rot_GetAngle` para obter radianos |
| Avisos vêm desligados | Nada chega até ligar `enableContactEvents`, `enableHitEvents` ou `enableSensorEvents` |
| Sensor precisa dos dois lados | A forma visitante também tem de ligar `enableSensorEvents` |
| O `b2BodyId` é um número | Depois de destruir o corpo, confira com `b2Body_IsValid` |

## Ligar o corpo ao seu objeto

A Box2D guarda um ponteiro seu em cada corpo, o `userData`. Com ele, o aviso "a forma 12 bateu na 40" vira "o Faísca bateu no aspirador":

```cpp
def.userData = &faisca;                                      // ao criar
auto* quem = static_cast<Entidade*>(b2Body_GetUserData(id)); // ao receber o aviso
```

O ponteiro precisa continuar válido enquanto o corpo existir. Se os seus objetos moram em um `vector` que cresce, guarde um [identificador](/conceitos/identificadores-handles-guid-e-hash-de-nome).

## Perguntar e empurrar

```cpp raio.cpp
#include <box2d/box2d.h>
#include <print>

int main() {
  b2WorldDef defMundo = b2DefaultWorldDef();
  b2WorldId mundo = b2CreateWorld(&defMundo);
  for (float x : {4.0f, 8.0f}) {
    b2BodyDef def = b2DefaultBodyDef();
    def.type = b2_dynamicBody;
    def.position = {x, 1};
    b2BodyId id = b2CreateBody(mundo, &def);
    b2ShapeDef forma = b2DefaultShapeDef();
    b2Polygon caixa = b2MakeBox(0.5f, 0.5f);
    b2CreatePolygonShape(id, &forma, &caixa);
  }
  b2RayResult r = b2World_CastRayClosest(mundo, {0, 1}, {20, 0}, b2DefaultQueryFilter());
  if (r.hit) std::println("acertou em x={:.2f}, normal ({:.0f}, {:.0f}), a {:.1f}% do caminho", float(r.point.x), r.normal.x, r.normal.y, r.fraction * 100);
  b2BodyId alvo = b2Shape_GetBody(r.shapeId);
  b2Body_ApplyLinearImpulseToCenter(alvo, {3, 2}, true);
  auto v = b2Body_GetLinearVelocity(alvo);
  std::println("o alvo saiu a ({:.0f}, {:.0f}) m/s", v.x, v.y);
  b2DestroyWorld(mundo);
}
```

```bash
g++ -std=c++23 -Wall -Wextra raio.cpp -o raio -lbox2d && ./raio
```

```text saída
acertou em x=3.50, normal (-1, 0), a 17.5% do caminho
o alvo saiu a (3, 2) m/s
```

Repare que o raio recebe a **origem** e o **deslocamento**, e não o ponto final.

## Desenhar com a raylib

Leia posição e ângulo, converta metros em pontos e vire o y. Na raylib o ângulo é em graus e cresce para o outro lado:

```cpp
auto p = b2Body_GetPosition(id);
float graus = -b2Rot_GetAngle(b2Body_GetRotation(id)) * RAD2DEG;
Rectangle alvo{p.x * 32, alturaDaTela - p.y * 32, 32, 32};
DrawRectanglePro(alvo, {16, 16}, graus, BROWN);              // {16, 16}: gira pelo centro
```

Para instalar com CMake, o `FetchContent` usado com a raylib serve igual: repositório `https://github.com/erincatto/box2d.git`, `GIT_TAG v3.2.0` e o alvo `box2d`.

> [!atencao] Passo variável
>
> Passar `GetFrameTime()` para o `b2World_Step` faz as pilhas tremerem e os pulos mudarem de altura conforme a máquina. Use sempre 1/60, chamando o passo zero, uma ou duas vezes por quadro conforme o tempo acumulado. É o [passo fixo](/conceitos/passo-de-tempo-fixo-e-variavel).
