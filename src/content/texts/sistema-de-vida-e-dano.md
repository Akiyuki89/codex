> [!definicao]
>
> O **sistema de vida e dano** responde a uma pergunta: este golpe tira quanto? A resposta passa por uma **fila de etapas**, sempre na mesma ordem, e termina mudando um número. Tudo o mais, tela vermelha, som, queda, é reação a essa mudança.

> [!analogia] O tombo de skate
>
> O menino cai. O **capacete** segura uma parte. A **joelheira** segura outra. O que sobrou vira **ralado**. E então acontece algo importante: os amigos correm, ajudam, e durante uns segundos ninguém passa por cima dele. Se a pista inteira continuasse andando por cima de quem caiu, todo tombo acabaria no hospital.

```animacao
tombo-de-skate-cpp
```

## O golpe é um pacote

Em vez de chamar `vida -= 10` em vinte lugares, monte um pacote e entregue em **uma** porta:

```cpp vida.h
#pragma once
#include <algorithm>
#include <functional>
#include <map>
#include <string>
#include <vector>

struct Golpe {
  int dano = 0;
  std::string tipo = "pancada";                  // pancada, choque, fogo...
  std::string origem;
  bool critico = false;
};

struct Resultado { int escudo = 0, vida = 0; bool ignorado = false, derrotou = false; };

class Vida {
 public:
  explicit Vida(int maxima, int escudo = 0, int armadura = 0) : maxima_(maxima), vida_(maxima), escudo_(escudo), armadura_(armadura) {}

  Resultado receber(const Golpe& g) {
    if (vida_ <= 0 || protegido_ > 0) return {.ignorado = true};
    float d = float(g.dano);
    if (g.critico) d *= 2;                                               // 1. crítico
    if (auto r = resistencia.find(g.tipo); r != resistencia.end()) d *= 1 - r->second;      // 2. resistência
    d = d * 100 / (100 + float(armadura_));                              // 3. armadura
    int falta = g.dano > 0 ? std::max(1, int(d + 0.5f)) : 0;             // golpe que acerta tira ao menos 1

    Resultado r;
    r.escudo = std::min(escudo_, falta);                                 // 4. o escudo gasta primeiro
    escudo_ -= r.escudo;
    r.vida = std::min(vida_, falta - r.escudo);                          // 5. o que sobrou
    vida_ -= r.vida;
    r.derrotou = vida_ == 0;
    protegido_ = 0.6f;                                                   // 6. um respiro
    for (auto& f : aoMudar) f(r, g);
    return r;
  }
  void curar(int quanto) { if (vida_ > 0) vida_ = std::min(maxima_, vida_ + quanto); }
  void passo(float dt) { protegido_ = std::max(0.0f, protegido_ - dt); }
  int atual() const { return vida_; }

  std::map<std::string, float> resistencia;                              // 0.5 = metade; -0.5 = leva 50% a mais
  std::vector<std::function<void(const Resultado&, const Golpe&)>> aoMudar;

 private:
  int maxima_, vida_, escudo_, armadura_;
  float protegido_ = 0;
};
```

```cpp main.cpp
#include <print>
#include "vida.h"

int main() {
  Vida faisca(50, 10, 25);
  faisca.resistencia = {{"choque", -0.5f}, {"fogo", 0.5f}};              // robô: teme choque, aguenta fogo
  faisca.aoMudar.push_back([](const Resultado& r, const Golpe& g) {
    std::println("  tela: {} ({}) tirou {} do escudo e {} da vida{}", g.origem, g.tipo, r.escudo, r.vida, r.derrotou ? ", fim!" : "");
  });

  auto golpe = [&](const Golpe& g, float esperar) {
    if (faisca.receber(g).ignorado) std::println("  {}: ignorado, estava protegido", g.origem);
    std::println("vida {}", faisca.atual());
    faisca.passo(esperar);
  };
  golpe({20, "pancada", "vassoura"}, 0.1f);
  golpe({20, "pancada", "vassoura de novo"}, 1);
  golpe({20, "fogo", "fogão"}, 1);
  golpe({20, "choque", "tomada"}, 1);
  golpe({10, "pancada", "martelo", true}, 1);
}
```

```bash
g++ -std=c++23 -Wall -Wextra main.cpp -o main && ./main
```

```text saída
  tela: vassoura (pancada) tirou 10 do escudo e 6 da vida
vida 44
  vassoura de novo: ignorado, estava protegido
vida 44
  tela: fogão (fogo) tirou 0 do escudo e 8 da vida
vida 36
  tela: tomada (choque) tirou 0 do escudo e 24 da vida
vida 12
  tela: martelo (pancada) tirou 0 do escudo e 12 da vida, fim!
vida 0
```

Os golpes de 20 tiraram valores bem diferentes, conforme o tipo. E o segundo, um décimo de segundo depois do primeiro, não valeu.

## A ordem das etapas

Trocar a ordem muda o jogo. Um desconto de 5 pontos e uma resistência de 50% sobre um golpe de 20:

- metade e depois tira 5: **5**
- tira 5 e depois metade: **7,5**

Nenhuma é errada. Escolha uma, escreva em um comentário e não mude mais, porque o balanceamento inteiro vai se apoiar nela.

## Duas formas de armadura

| Fórmula | Exemplo com golpe de 20 | Característica |
| --- | --- | --- |
| Subtrair: dano - armadura | Armadura 25 zera o golpe | Golpes fracos não fazem nada |
| Dividir: dano × 100 ÷ (100 + armadura) | Armadura 25 deixa 16; 100 deixa 10 | Nunca chega a zero; cada ponto continua valendo |

A segunda é mais segura para jogos com muitos itens, porque ninguém fica invencível ao juntar armaduras.

## Os quadros de proteção

Um aspirador encosta no Faísca e fica encostado. Sem proteção, são 60 golpes por segundo, e a vida some antes de a pessoa entender. O instante em que o dano é ignorado se chama **i-frames** (quadros de invencibilidade). De 0,5 a 1 segundo é comum para contato. Faça o herói **piscar** enquanto dura, para a pessoa saber que está protegida.

Cuidado com um efeito: se a proteção vale para todos os golpes, um tapinha de 1 ponto protege do martelo de 40. Quando isso atrapalhar, guarde a proteção **por quem bateu**.

## Inteiro ou com vírgula?

Guarde a vida como **inteiro**. Com vírgula, aparece o inimigo de "0 de vida" que não morre, porque tem 0,004. As contas do meio podem usar `float`, desde que o arredondamento seja feito uma vez, no fim. Em rede, inteiros também evitam que dois computadores discordem.

## Quem reage

A barra, o som, a câmera que treme e a conquista "vencer sem levar dano" não devem estar dentro de `receber`. Eles se inscrevem no aviso, como em [Observer](/conceitos/observer-e-sistema-de-eventos-em-cpp). Repare que o aviso leva o **resultado**, e não o pedido: a tela mostra o que de fato saiu.

> [!atencao] Dano em quem já caiu
>
> Uma explosão acerta o mesmo inimigo duas vezes no mesmo quadro: a primeira derruba, a segunda derruba de novo, e a pessoa recebe duas recompensas. A primeira linha de `receber` existe para isso. Todo caminho que termina em "derrotou" deve acontecer uma vez só.
