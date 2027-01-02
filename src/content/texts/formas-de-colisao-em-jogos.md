> [!definicao]
>
> A **forma de colisão** (em inglês, *collider*) é o contorno que a física usa no lugar do desenho. O desenho do Faísca tem antena, parafusos e rodinhas. Para a física, ele é uma pílula.

> [!analogia] O estojo do violão
>
> O violão tem curvas, cravelhas e um braço comprido. O **estojo** tem só a forma geral. Na hora de saber se cabe no porta-malas, ninguém mede as cravelhas: mede o estojo. Ele sobra um pouco em alguns lugares, e em troca a resposta sai em um segundo.

```animacao
estojo-do-violao-cpp
```

## O cardápio de formas

| Forma | O que guarda | Custo | Boa para |
| --- | --- | --- | --- |
| Círculo (esfera em 3D) | Centro e raio | O menor | Bolas, baterias, explosões |
| Caixa alinhada (AABB) | Dois cantos | Muito baixo | Ladrilhos, filtros rápidos |
| Cápsula | Um segmento e um raio | Baixo | Personagens, braços, espadas |
| Caixa girada (OBB) | Centro, tamanho e ângulo | Médio | Caixotes, carros |
| Polígono convexo | Lista de pontos | Médio | Pedras, rampas |
| Malha de triângulos | Milhares de pontos | Alto | Cenário que não se move |

A **cápsula** é um segmento de reta engordado: todos os pontos a uma certa distância dele. Tem a cara de uma pílula de remédio. Personagens a usam porque o pé redondo desliza por degraus pequenos e não engancha em quinas.

## Três perguntas, uma conta

Círculo e cápsula se resolvem com a mesma ideia: achar o **ponto mais próximo** e medir a distância até ele.

```cpp formas.cpp
#include <algorithm>
#include <cmath>
#include <print>

struct Vetor { float x, y; };
float dist(Vetor a, Vetor b) { return std::hypot(b.x - a.x, b.y - a.y); }

struct Circulo { Vetor c; float r; };
struct Caixa { Vetor min, max; };
struct Capsula { Vetor a, b; float r; };         // segmento de a até b, engordado em r

// O ponto do segmento que fica mais perto de p.
Vetor maisPerto(Vetor a, Vetor b, Vetor p) {
  Vetor d{b.x - a.x, b.y - a.y};
  float t = ((p.x - a.x) * d.x + (p.y - a.y) * d.y) / (d.x * d.x + d.y * d.y);
  t = std::clamp(t, 0.0f, 1.0f);                 // não passa das pontas
  return {a.x + d.x * t, a.y + d.y * t};
}

bool tocam(Circulo p, Circulo q) { return dist(p.c, q.c) < p.r + q.r; }
bool tocam(Circulo p, Capsula q) { return dist(p.c, maisPerto(q.a, q.b, p.c)) < p.r + q.r; }
bool tocam(Circulo p, Caixa q) {
  Vetor perto{std::clamp(p.c.x, q.min.x, q.max.x), std::clamp(p.c.y, q.min.y, q.max.y)};
  return dist(p.c, perto) < p.r;
}

int main() {
  Circulo bateria{{1.0f, 1.4f}, 0.3f};
  Capsula faisca{{0.4f, 0.4f}, {0.4f, 1.4f}, 0.4f};
  Caixa porRetangulo{{0, 0}, {0.8f, 1.8f}};
  std::println("com cápsula: {}   com caixa: {}", tocam(bateria, faisca), tocam(bateria, porRetangulo));
  bateria.c = {1.0f, 1.95f};                     // perto da quina de cima
  std::println("com cápsula: {}  com caixa: {}", tocam(bateria, faisca), tocam(bateria, porRetangulo));
}
```

```bash
g++ -std=c++23 -Wall -Wextra formas.cpp -o formas && ./formas
```

```text saída
com cápsula: true   com caixa: true
com cápsula: false  com caixa: true
```

Na segunda linha, a bateria está na diagonal do ombro. A caixa tem uma quina ali, no meio do ar, e acusa um toque que a pessoa não vê. A cápsula é redonda e responde o que o olho espera.

## Convexo e côncavo

Uma forma é **convexa** quando o risco reto entre dois pontos quaisquer dela nunca sai para fora. Caixa, círculo e triângulo são convexos. A letra L, uma ferradura e uma xícara são **côncavas**: têm uma reentrância.

A diferença pesa porque os métodos rápidos que vêm a seguir só funcionam com formas convexas. Para saber se uma lista de pontos é convexa, ande pelo contorno: em todo canto a curva precisa ser **para o mesmo lado**.

```cpp convexo.cpp
#include <print>
#include <vector>

struct Vetor { float x, y; };

bool convexo(const std::vector<Vetor>& p) {
  bool esquerda = false, direita = false;
  for (size_t i = 0; i < p.size(); ++i) {
    Vetor a = p[i], b = p[(i + 1) % p.size()], c = p[(i + 2) % p.size()];
    float curva = (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x);
    if (curva > 0) esquerda = true;
    if (curva < 0) direita = true;
  }
  return !(esquerda && direita);                 // virou para os dois lados: tem reentrância
}

int main() {
  std::println("caixa: {}", convexo({{0, 0}, {2, 0}, {2, 1}, {0, 1}}));
  std::println("rampa: {}", convexo({{0, 0}, {3, 0}, {3, 1}}));
  std::println("letra L: {}", convexo({{0, 0}, {2, 0}, {2, 1}, {1, 1}, {1, 2}, {0, 2}}));
}
```

```bash
g++ -std=c++23 -Wall -Wextra convexo.cpp -o convexo && ./convexo
```

```text saída
caixa: true
rampa: true
letra L: false
```

O L vira **duas caixas** presas ao mesmo corpo. Uma mesa vira um tampo e quatro pés. Ferramentas fazem essa divisão sozinhas para modelos complicados; o nome a procurar é *convex decomposition*.

## Como escolher

```ramos
Que objeto é?
Personagem -> Cápsula
Caixote, carro, porta -> Caixa girada
Bola, moeda, explosão -> Círculo ou esfera
Pedra irregular que rola -> Polígono convexo com poucos pontos
Mesa, xícara, escada que se move -> Várias formas convexas em um corpo
Montanha, prédio parado -> Malha de triângulos ou ladrilhos
```

Comece sempre pela forma mais grosseira que não incomoda. Um polígono de oito pontos é mais do que suficiente para uma pedra de duzentos.

> [!nao] Dá para ser injusto a favor
>
> Muitos jogos usam uma forma **menor** que o desenho para o herói levar dano e **maior** para ele pegar moedas. Quem joga não nota a diferença, só sente que o jogo é justo. Uma mesma entidade pode ter duas formas, uma para cada assunto.

> [!atencao] Malha de triângulos em objeto que se move
>
> Usar o modelo do desenho como forma parece mais preciso. Na prática é lento, e uma malha é só uma casca: não tem lado de dentro, e um objeto que passe da casca fica preso lá. Para o que se move, use formas convexas.
