> [!definicao]
>
> **Integrar** uma biblioteca é fazê-la trabalhar dentro da engine sem que o resto do código dependa dela. A física e o áudio têm cada um o seu mundo. A engine copia posições na hora certa e transforma a **batida** de um em **som** do outro.

> [!analogia] Os dois empreiteiros da reforma
>
> Na reforma da loja trabalham um pedreiro e um eletricista, de empresas diferentes. Cada um tem **a sua planta**. Eles não se falam: quem passa recado é a mestre de obras. Às sete, ela confere se a parede que o pedreiro subiu está na planta do outro. Se a parede mudou e ninguém avisou, a tomada sai no meio da porta.

```animacao
dois-empreiteiros-cpp
```

## Quem manda na posição

A entidade tem uma posição na cena. A [Box2D](/conceitos/box2d-na-pratica-em-jogos) tem outra, dentro do corpo. Duas cópias do mesmo fato pedem uma regra escrita:

| Tipo de corpo | Quem manda | Quando se copia |
| --- | --- | --- |
| Dinâmico (caixote, bola) | A física | Depois do passo, da física para a cena |
| Guiado (plataforma que vai e vem) | O jogo | Antes do passo, da cena para a física |
| Parado (chão) | Ninguém | Uma vez, ao criar |

Escrever direto na posição de um caixote dinâmico não funciona: no passo seguinte a física passa por cima. Para empurrá-lo, peça uma força à física.

## A interface, com palavras do jogo

```cpp fisica.h
#pragma once
#include <functional>
#include <memory>

namespace bancada {
struct Ponto { float x = 0, y = 0; };
struct Batida { int a, b; float velocidade; Ponto onde; };       // a e b: números das entidades

class Fisica {
public:
  Fisica();
  ~Fisica();
  void caixa(int entidade, Ponto centro, float lado, bool movel);
  void passo(float dt);
  void cadaMovida(const std::function<void(int, Ponto)>& f) const;
  void cadaBatida(const std::function<void(const Batida&)>& f) const;
private:
  struct Dentro;                                                 // a Box2D mora aqui
  std::unique_ptr<Dentro> d;
};
}
```

É a [camada fina](/conceitos/bibliotecas-box2d-jolt-e-physx) já conhecida, com uma novidade: cada corpo guarda o **número da entidade**. Sem ele, a batida diria "o corpo 7 bateu no 12", e ninguém saberia quem são.

```cpp fisica.cpp
#include "fisica.h"
#include <box2d/box2d.h>
#include <cstdint>

using namespace bancada;
struct Fisica::Dentro { b2WorldId mundo; };
static int entidadeDe(b2BodyId c) { return int(reinterpret_cast<std::intptr_t>(b2Body_GetUserData(c))); }

Fisica::Fisica() : d(std::make_unique<Dentro>()) {
  b2WorldDef def = b2DefaultWorldDef();
  def.gravity = {0, -10};
  def.hitEventThreshold = 1.0f;                                  // abaixo de 1 m/s não é batida
  d->mundo = b2CreateWorld(&def);
}
Fisica::~Fisica() { b2DestroyWorld(d->mundo); }

void Fisica::caixa(int entidade, Ponto c, float lado, bool movel) {
  b2BodyDef corpo = b2DefaultBodyDef();
  corpo.type = movel ? b2_dynamicBody : b2_staticBody;
  corpo.position = {c.x, c.y};
  corpo.userData = reinterpret_cast<void*>(std::intptr_t(entidade));
  const b2BodyId id = b2CreateBody(d->mundo, &corpo);
  b2ShapeDef forma = b2DefaultShapeDef();
  forma.enableHitEvents = true;
  forma.material.restitution = movel ? 0.4f : 0.0f;
  const b2Polygon q = b2MakeBox(lado / 2, movel ? lado / 2 : 0.5f);
  b2CreatePolygonShape(id, &forma, &q);
}
void Fisica::passo(float dt) { b2World_Step(d->mundo, dt, 4); }

void Fisica::cadaMovida(const std::function<void(int, Ponto)>& f) const {
  const b2BodyEvents e = b2World_GetBodyEvents(d->mundo);        // só quem se mexeu neste passo
  for (int i = 0; i < e.moveCount; ++i) {
    const b2BodyId c = e.moveEvents[i].bodyId;
    const auto p = b2Body_GetPosition(c);
    f(entidadeDe(c), {float(p.x), float(p.y)});
  }
}
void Fisica::cadaBatida(const std::function<void(const Batida&)>& f) const {
  const b2ContactEvents e = b2World_GetContactEvents(d->mundo);
  for (int i = 0; i < e.hitCount; ++i) {
    const b2ContactHitEvent& h = e.hitEvents[i];
    f({entidadeDe(b2Shape_GetBody(h.shapeIdA)), entidadeDe(b2Shape_GetBody(h.shapeIdB)), h.approachSpeed,
       {float(h.point.x), float(h.point.y)}});
  }
}
```

A Box2D guarda os eventos do passo em uma lista, e a engine a lê **depois**. Nada do jogo roda no meio das contas da física.

## O som, do mesmo jeito

```cpp som.h
#pragma once
#include <algorithm>
#include <print>
#include <string>

namespace bancada {
class Som {
public:
  virtual ~Som() = default;
  virtual void tocar(const std::string& nome, float volume, float lado) = 0;   // lado: -1 esquerda, 1 direita
};
class SomAnotado : public Som {                                  // para testes e para servidor
public:
  int tocados = 0;
  void tocar(const std::string& nome, float volume, float lado) override {
    ++tocados;
    std::println("    som {}: volume {:.2f}, lado {:+.2f}", nome, volume, lado);
  }
};
inline float volumeDaBatida(float velocidade) { return std::clamp((velocidade - 1) / 9, 0.0f, 1.0f); }
}
```

O `SomAnotado` escreve o que tocaria. O de verdade, com raylib, miniaudio ou [FMOD](/conceitos/fmod-e-wwise-em-jogos), cumpre a mesma interface.

## A mestre de obras

```cpp main.cpp
#include <map>
#include "fisica.h"
#include "som.h"

using namespace bancada;
struct Coisa { std::string nome, material; Ponto lugar; };

int main() {
  std::map<int, Coisa> cena{{1, {"chão", "madeira", {0, -0.5f}}}, {2, {"caixote", "madeira", {-3, 4}}}, {3, {"panela", "lata", {4, 9}}}};
  Fisica fisica;
  fisica.caixa(1, cena[1].lugar, 40, false);
  fisica.caixa(2, cena[2].lugar, 1, true);
  fisica.caixa(3, cena[3].lugar, 1, true);
  SomAnotado som;
  const float ouvinte = 0;

  for (int passo = 1; passo <= 240; ++passo) {
    fisica.passo(1.0f / 60);
    fisica.cadaMovida([&](int e, Ponto p) { cena[e].lugar = p; });       // 1. física -> cena
    fisica.cadaBatida([&](const Batida& b) {                            // 2. batida -> som
      const Coisa &x = cena[b.a], &y = cena[b.b];
      const Coisa& quem = x.nome == "chão" ? y : x;
      std::println("{:.2f} s: {} bateu a {:.1f} m/s", float(passo) / 60, quem.nome, b.velocidade);
      som.tocar("batida_" + quem.material, volumeDaBatida(b.velocidade), std::clamp((b.onde.x - ouvinte) / 10, -1.0f, 1.0f));
    });
  }
  std::println("no fim: caixote em y={:.2f}, panela em y={:.2f}, {} sons", cena[2].lugar.y, cena[3].lugar.y, som.tocados);
}
```

```bash
g++ -std=c++23 -Wall -Wextra main.cpp fisica.cpp -o jogo -lbox2d && ./jogo
```

```text saída
0.85 s: caixote bateu a 8.3 m/s
    som batida_madeira: volume 0.81, lado -0.25
1.33 s: panela bateu a 13.2 m/s
    som batida_lata: volume 1.00, lado +0.45
1.53 s: caixote bateu a 3.4 m/s
    som batida_madeira: volume 0.26, lado -0.24
1.80 s: caixote bateu a 1.2 m/s
    som batida_madeira: volume 0.02, lado -0.34
2.37 s: panela bateu a 4.9 m/s
    som batida_lata: volume 0.44, lado +0.42
2.75 s: panela bateu a 1.7 m/s
    som batida_lata: volume 0.08, lado +0.42
2.77 s: panela bateu a 1.3 m/s
    som batida_lata: volume 0.03, lado +0.32
no fim: caixote em y=0.50, panela em y=0.50, 7 sons
```

A panela caiu de mais alto e tocou mais forte, do lado direito. Cada quique bateu mais fraco que o anterior, até ficar abaixo do limite e silenciar. Nenhuma linha de `fisica.cpp` fala de som.

Veja a ordem dentro do laço: **passo, posições, batidas**. Se as batidas viessem antes, o som sairia do lugar onde o caixote estava no passo anterior.

## O que costuma dar errado

| Sintoma | Causa provável |
| --- | --- |
| Metralhadora de estalos quando algo arrasta | Falta o limite mínimo de velocidade, ou um intervalo entre dois sons da mesma dupla |
| Dez caixotes caem e o som estoura | Falta um teto de sons iguais ao mesmo tempo |
| O som atrasa em relação à imagem | Fila de áudio grande demais; veja [Áudio sem falhas](/conceitos/audio-sem-falhas-a-thread-de-som) |
| Objeto treme na tela | O desenho usa a posição do passo, sem [interpolar](/conceitos/interpolar-entre-dois-passos) |
| Bateu em algo que já foi apagado | O corpo ficou no mundo da física depois que a entidade morreu |

Para a última linha, crie e apague o corpo **junto** com o componente. Quem apaga a entidade não deve precisar lembrar da física.

> [!atencao] Ponteiro no userData
>
> O campo `userData` aceita qualquer endereço, e guardar ali um `Coisa*` parece direto. Quando a lista de coisas cresce e muda de lugar, todos os endereços ficam errados ao mesmo tempo. Guarde o **número** da entidade e procure na hora.
