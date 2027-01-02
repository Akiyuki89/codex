> [!definicao]
>
> O **ciclo de dia e noite** transforma a hora do jogo em luz: posição do sol, cor do céu, força da sombra. O **clima** é um segundo ajuste por cima: limpo, nublado, chuva. Os dois mudam **devagar**, e quase tudo se resume a misturar valores de uma tabela.

> [!analogia] O iluminador do teatro
>
> O iluminador tem um roteiro: "às 19h10, laranja na lateral; às 19h30, azul no fundo". Ele não vira a chave de uma vez. **Gira o botão devagar**, e entre uma marca e outra as luzes estão no meio do caminho. Se o diretor pede "agora uma tempestade", ele põe o filtro cinza por cima do que já estava aceso.

```animacao
iluminador-do-teatro-cpp
```

## Um número comanda tudo

Guarde a hora do jogo como um número de 0 a 24. Com dias de 20 minutos de verdade, cada segundo real vale 72 do jogo: 24 × 60 × 60 ÷ 1.200.

A cor do céu vem de uma tabela com poucas marcas. Entre duas, [mistura-se](/conceitos/interpolacao-lerp-slerp-e-easing):

```cpp dia.cpp
#include <algorithm>
#include <array>
#include <cmath>
#include <numbers>
#include <print>

struct Cor { float r, g, b; };
struct Marca { float hora; Cor ceu; float luz; };              // luz: 0 a 1

constexpr std::array<Marca, 8> roteiro{{{0, {12, 16, 40}, 0.15f},   {5, {24, 28, 64}, 0.15f},
                                        {6.5f, {240, 150, 100}, 0.5f}, {9, {120, 180, 240}, 0.9f},
                                        {16, {120, 180, 240}, 1.0f},  {18, {250, 130, 80}, 0.5f},
                                        {19.5f, {40, 36, 80}, 0.2f},  {24, {12, 16, 40}, 0.15f}}};

Marca na(float hora) {
  auto b = std::ranges::upper_bound(roteiro, hora, {}, &Marca::hora);
  if (b == roteiro.end()) return roteiro.back();
  const Marca &depois = *b, &antes = *(b - 1);
  const float t = (hora - antes.hora) / (depois.hora - antes.hora);
  auto mistura = [t](float x, float y) { return x + (y - x) * t; };
  return {hora, {mistura(antes.ceu.r, depois.ceu.r), mistura(antes.ceu.g, depois.ceu.g), mistura(antes.ceu.b, depois.ceu.b)},
          mistura(antes.luz, depois.luz)};
}

// 0 no horizonte às 6h e às 18h, 1 a pino ao meio-dia, negativo à noite
float alturaDoSol(float hora) { return std::sin((hora - 6) / 12 * std::numbers::pi_v<float>); }

int main() {
  std::println(" hora   céu (r, g, b)     luz   sol");
  for (float h : {0.0f, 5.5f, 6.5f, 8.0f, 12.0f, 17.0f, 18.5f, 22.0f}) {
    const Marca m = na(h);
    std::println("{:>5.1f}   {:>3.0f} {:>3.0f} {:>3.0f}      {:.2f}  {:>5.2f}", h, m.ceu.r, m.ceu.g, m.ceu.b, m.luz, alturaDoSol(h));
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra dia.cpp -o dia && ./dia
```

```text saída
 hora   céu (r, g, b)     luz   sol
  0.0    12  16  40      0.15  -1.00
  5.5    96  69  76      0.27  -0.13
  6.5   240 150 100      0.50   0.13
  8.0   168 168 184      0.74   0.50
 12.0   120 180 240      0.94   1.00
 17.0   185 155 160      0.75   0.26
 18.5   180  99  80      0.40  -0.13
 22.0    24  25  58      0.17  -0.87
```

Às 17h o céu está a meio caminho entre o azul e o laranja. Ninguém escreveu essa cor: ela saiu da mistura. Quem cuida da arte mexe só na tabela, e nenhuma linha de código muda.

Quando a altura do sol fica negativa, ele está abaixo do horizonte. Troque a luz pela da **lua**, fraca e azulada, vinda de outro lado. Faça a troca quando as duas estão quase apagadas, senão as sombras saltam.

## A noite que se enxerga

De noite, em uma tela, preto é só preto. O cinema resolve com azul escuro e contraste, e os jogos copiam. Repare na tabela: a menor luz é 0,15, nunca zero. E deixe ao jogador uma lanterna, a luz das janelas ou os olhos do Faísca.

## O clima por cima

O clima é uma [máquina de estados](/conceitos/maquinas-de-estados-finitos). De tempos em tempos sorteia-se o próximo, e só alguns caminhos existem: não se pula do sol para a tempestade. A passagem leva uns segundos:

```cpp clima.cpp
#include <algorithm>
#include <array>
#include <print>
#include <random>
#include <string_view>

enum Tempo { Limpo, Nublado, Chuva, quantosTempos };
constexpr std::array<std::string_view, 3> nomes{"limpo", "nublado", "chuva"};
// Chance de ir da linha para a coluna, em 100
constexpr int chances[quantosTempos][quantosTempos] = {{60, 40, 0}, {35, 30, 35}, {0, 60, 40}};
struct Ar { float nuvens, chuva, atrito; };
constexpr std::array<Ar, 3> valores{{{0.1f, 0, 1}, {0.7f, 0, 1}, {1, 1, 0.7f}}};

class Clima {
  std::mt19937 motor;
  Ar agora = valores[Limpo];
 public:
  Tempo atual = Limpo;
  explicit Clima(unsigned semente) : motor(semente) {}
  void sortear() {
    int n = int(motor() % 100);
    for (int t = 0; t < quantosTempos; ++t)
      if ((n -= chances[atual][t]) < 0) { atual = Tempo(t); return; }
  }
  const Ar& avancar(float dt) {                              // anda até o alvo, no máximo 1/20 por segundo
    auto ir = [dt](float& v, float alvo) { v += std::clamp(alvo - v, -dt / 20, dt / 20); };
    const Ar& alvo = valores[std::size_t(atual)];
    ir(agora.nuvens, alvo.nuvens), ir(agora.chuva, alvo.chuva), ir(agora.atrito, alvo.atrito);
    return agora;
  }
};

int main() {
  Clima c(5);
  for (int segundo = 1; segundo <= 180; ++segundo) {
    if (segundo % 30 == 1) c.sortear();
    const Ar& a = c.avancar(1);
    if (segundo % 5 == 0 && segundo >= 60 && segundo <= 115)
      std::println("{:>3} s  {:<8} nuvens {:.2f}  chuva {:.2f}  atrito {:.2f}", segundo, nomes[std::size_t(c.atual)], a.nuvens, a.chuva, a.atrito);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra clima.cpp -o clima && ./clima
```

```text saída
 60 s  limpo    nuvens 0.10  chuva 0.00  atrito 1.00
 65 s  nublado  nuvens 0.35  chuva 0.00  atrito 1.00
 70 s  nublado  nuvens 0.60  chuva 0.00  atrito 1.00
 75 s  nublado  nuvens 0.70  chuva 0.00  atrito 1.00
 80 s  nublado  nuvens 0.70  chuva 0.00  atrito 1.00
 85 s  nublado  nuvens 0.70  chuva 0.00  atrito 1.00
 90 s  nublado  nuvens 0.70  chuva 0.00  atrito 1.00
 95 s  chuva    nuvens 0.95  chuva 0.25  atrito 0.75
100 s  chuva    nuvens 1.00  chuva 0.50  atrito 0.70
105 s  chuva    nuvens 1.00  chuva 0.75  atrito 0.70
110 s  chuva    nuvens 1.00  chuva 1.00  atrito 0.70
115 s  chuva    nuvens 1.00  chuva 1.00  atrito 0.70
```

O nome do estado troca de uma vez, e os números vão atrás, aos poucos. O desenho usa `nuvens` para misturar o céu com cinza e `chuva` para a quantidade de gotas e o volume do som. O `atrito` entra na regra: o chão molhado escorrega.

## O que muda com a hora e o tempo

| Parte | Dia e noite | Chuva |
| --- | --- | --- |
| Luz | Direção, cor e força | Mais fraca e espalhada, sombra quase some |
| Chão | | Mais escuro e mais brilhante |
| Som | Grilos no lugar de pássaros | Chuva lá fora, abafada dentro de casa |
| Gente | Lojas fecham, janelas acendem | Procuram abrigo |
| Regra | Inimigos diferentes à noite | Fogo apaga, chão escorrega |

Mudança que afeta a regra precisa ser **avisada**: um trovão ao longe, o céu que escurece. Quem perde a corrida porque começou a chover do nada sente injustiça.

## Chuva que não molha o sofá

A chuva é um punhado de partículas em volta da **câmera**, e não no mundo inteiro. Para ela não cair dentro de casa, tire uma foto de profundidade olhando de cima, como se faz com as [sombras](/conceitos/sombras-em-jogos). Gota abaixo do telhado não é desenhada.

> [!nao] Em rede, mande a hora
>
> O servidor manda a hora do jogo e o estado do clima, e cada máquina faz as misturas. São poucos bytes de vez em quando, e todos veem a mesma tempestade.

> [!atencao] Dia curto demais
>
> Com dias de cinco minutos, as sombras correm pelo chão e distraem. Teste com alguém parado olhando a paisagem. Uma alternativa é avançar a hora só quando algo importante acontece, e deixar a luz perfeita em cada cena.
