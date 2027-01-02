> [!definicao]
>
> Um **controlador de personagem** é o código que move o herói **sem** entregá-lo à física. Ele recebe "quero andar para lá", testa as paredes e escolhe um movimento que dá para fazer: andar, escorregar, subir o degrau ou parar.

> [!analogia] O sofá no corredor
>
> Duas pessoas empurram um sofá por um corredor torto. Quando ele encosta na parede, ninguém larga e começa de novo. Ele **raspa ao longo** da parede e continua andando, só que mais devagar. No pé da porta há uma soleira de dois dedos: levantam um pouco, passam e abaixam. Uma escada inteira eles não sobem assim.

```animacao
sofa-no-corredor-cpp
```

## Por que não usar um corpo dinâmico

Um herói entregue à física tomba, escorrega em ladeira, é arrastado por uma caixa e demora a parar. Tudo isso é correto, e péssimo de jogar. Quem aperta a seta quer andar **agora** e parar **agora**. Por isso quase todo jogo usa um corpo [cinemático](/conceitos/corpos-rigidos-em-jogos): a posição é decidida pelo seu código, e a física só responde às perguntas.

## Escorregar

Faísca quer andar 1 metro para a direita e bate em uma parede inclinada. Parte desse movimento entra na parede; outra parte corre ao longo dela. Jogue fora só a primeira:

**movimento = movimento - normal × (movimento · normal)**

É a [projeção](/conceitos/projetar-e-refletir-vetores) do módulo de matemática. O ponto é o produto escalar, e a normal é a direção que sai da parede.

```cpp deslizar.cpp
#include <algorithm>
#include <cmath>
#include <print>
#include <vector>

struct Vetor { float x, y; };
Vetor operator+(Vetor a, Vetor b) { return {a.x + b.x, a.y + b.y}; }
Vetor operator-(Vetor a, Vetor b) { return {a.x - b.x, a.y - b.y}; }
Vetor operator*(Vetor a, float k) { return {a.x * k, a.y * k}; }
float escalar(Vetor a, Vetor b) { return a.x * b.x + a.y * b.y; }

struct Parede { Vetor a, b; };

// Visto de cima: Faísca é um círculo. Anda e, se entrou em uma parede, sai pelo caminho mais curto.
void mover(Vetor& pos, Vetor& vel, float raio, const std::vector<Parede>& paredes, float dt) {
  pos = pos + vel * dt;
  for (int volta = 0; volta < 4; ++volta) {                  // cantos pedem mais de uma correção
    bool livre = true;
    for (const Parede& p : paredes) {
      Vetor d = p.b - p.a;
      float t = std::clamp(escalar(pos - p.a, d) / escalar(d, d), 0.0f, 1.0f);
      Vetor fora = pos - (p.a + d * t);
      float dist = std::hypot(fora.x, fora.y);
      if (dist >= raio - 0.0001f || dist == 0) continue;
      Vetor normal = fora * (1 / dist);
      pos = pos + normal * (raio - dist);                    // tira de dentro
      float entrando = escalar(vel, normal);
      if (entrando < 0) vel = vel - normal * entrando;       // e joga fora só o que entrava
      livre = false;
    }
    if (livre) break;
  }
}

int main() {
  struct Caso { const char* nome; std::vector<Parede> paredes; };
  const std::vector<Caso> casos{
      {"sem parede", {}},
      {"parede inclinada", {{{3, -2}, {5, 2}}}},
      {"parede de frente", {{{3, -2}, {3, 2}}}},
      {"canto em V", {{{2, -2}, {4, 0}}, {{4, 0}, {2, 2}}}}};
  for (const Caso& c : casos) {
    Vetor pos{0, 0}, vel{};
    for (int q = 0; q < 60; ++q) {
      vel = {6, 0};                                          // a pessoa segura a seta para a direita
      mover(pos, vel, 0.4f, c.paredes, 1.0f / 60);
    }
    std::println("{:<17} terminou em ({:.2f}, {:.2f}), andando a {:.1f} m/s", c.nome, pos.x, pos.y, std::hypot(vel.x, vel.y));
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra deslizar.cpp -o deslizar && ./deslizar
```

```text saída
sem parede        terminou em (6.00, 0.00), andando a 6.0 m/s
parede inclinada  terminou em (4.04, 0.98), andando a 2.7 m/s
parede de frente  terminou em (2.60, 0.00), andando a 0.0 m/s
canto em V        terminou em (3.43, 0.00), andando a 0.0 m/s
```

Na parede inclinada, Faísca continuou andando, mais devagar e para o lado. De frente, parou encostado, a um raio de distância. No canto, parou entre as duas paredes sem tremer, graças às voltas extras: sair de uma parede pode empurrar para dentro da outra.

## O degrau

Uma soleira de 20 centímetros não deveria parar ninguém. A receita é tentar o mesmo passo mais alto:

```cpp degrau.cpp
#include <print>
#include <vector>

struct Caixa { float x, y, l, a; };              // canto de baixo à esquerda e tamanho

bool livre(const Caixa& h, const std::vector<Caixa>& mundo) {
  for (const Caixa& c : mundo)
    if (h.x < c.x + c.l && c.x < h.x + h.l && h.y < c.y + c.a && c.y < h.y + h.a) return false;
  return true;
}

bool andar(Caixa& h, float passo, const std::vector<Caixa>& mundo, float degrauMaximo) {
  Caixa t = h;
  t.x += passo;
  if (livre(t, mundo)) { h = t; return true; }
  t.y += degrauMaximo;                           // 1. levanta
  Caixa soSubiu = h;
  soSubiu.y += degrauMaximo;
  if (!livre(soSubiu, mundo) || !livre(t, mundo)) return false;     // teto baixo ou parede alta
  while (t.y > h.y) {                            // 2. já andou; 3. abaixa até encostar
    Caixa menos = t;
    menos.y -= 0.01f;
    if (!livre(menos, mundo)) break;
    t = menos;
  }
  h = t;
  return true;
}

int main() {
  for (float altura : {0.2f, 0.8f}) {
    Caixa faisca{0, 0, 0.6f, 1.2f};
    const std::vector<Caixa> mundo{{2, 0, 3, altura}};
    for (int q = 0; q < 40; ++q) andar(faisca, 0.06f, mundo, 0.3f);
    std::println("degrau de {} m: parou em x={:.2f}, pés a {:.2f} m do chão", altura, faisca.x, faisca.y);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra degrau.cpp -o degrau && ./degrau
```

```text saída
degrau de 0.2 m: parou em x=2.40, pés a 0.20 m do chão
degrau de 0.8 m: parou em x=1.38, pés a 0.00 m do chão
```

O primeiro foi vencido, o segundo virou parede. O limite de 0,3 é uma decisão de jogo, não de física.

## Estou no chão?

Muita coisa depende dessa resposta: pular, o som do passo, a animação. Não use "a velocidade vertical é zero", que também vale no topo do pulo. Faça uma [consulta curta para baixo](/conceitos/raycast-e-consultas-em-jogos) e confira se a normal aponta mais para cima que para o lado.

| Informação | Como se obtém |
| --- | --- |
| No chão | Forma varrida alguns centímetros para baixo |
| Inclinação do chão | O `y` da normal: 1 é plano, 0 é parede |
| Encostado na parede | Uma batida com normal quase deitada neste quadro |
| Teto | Normal apontando para baixo: zere a subida |

> [!nao] Pronto nas bibliotecas
>
> A Box2D tem funções para mover uma cápsula dessa forma, a Jolt traz a classe `CharacterVirtual` e a Unreal tem o [Character](/conceitos/movimento-com-o-character-na-unreal). Escrever um ajuda a entender os ajustes que elas pedem.

> [!atencao] Empurrar caixas
>
> O cinemático não é empurrado, e em compensação empurra com força infinita: o herói esmaga uma caixa contra a parede e ela sai voando. Dê às caixas um impulso calculado por você, com limite, e trate-as como parede quando não couberem mais.
