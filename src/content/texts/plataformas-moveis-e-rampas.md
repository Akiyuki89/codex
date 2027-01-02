> [!definicao]
>
> Chão que se move e chão inclinado quebram um controlador feito para piso reto. No primeiro caso falta **herdar o movimento** de quem está embaixo. No segundo falta **seguir a inclinação** do piso em vez de andar na horizontal.

> [!analogia] A escada rolante
>
> Você para de andar na escada rolante e, mesmo assim, sobe. O seu passo é zero; quem anda é o **degrau**, e você vai junto. Se resolver andar também, as duas velocidades se somam. Agora imagine que a escada só lembrasse de levar você de vez em quando: os seus pés ficariam para trás e você cairia aos trancos.

```animacao
escada-rolante-cpp
```

## Ir junto

A cada quadro a plataforma anda um tanto. Quem estava em cima dela anda o **mesmo tanto**, e só depois faz o próprio movimento. O programa compara quem herda e quem não herda:

```cpp elevador.cpp
#include <cmath>
#include <print>

struct Plataforma {
  float x = 0, xAntes = 0, tempo = 0;
  void mover(float dt) {
    tempo += dt;
    xAntes = x;
    x = 3 * std::sin(tempo);                     // vai e volta, 3 metros para cada lado
  }
  float andou() const { return x - xAntes; }
};

int main() {
  const float dt = 1.0f / 60, meiaLargura = 1;
  Plataforma p;
  float comHeranca = 0, semHeranca = 0;
  bool caiu = false;
  for (int q = 1; q <= 180; ++q) {
    p.mover(dt);                                 // 1. primeiro a plataforma
    comHeranca += p.andou();                     // 2. quem pisa nela vai junto
    if (!caiu && std::abs(semHeranca - p.x) > meiaLargura) {
      std::println("{:.2f}s  sem herdar: caiu, a plataforma já está em {:.2f}", q * dt, p.x);
      caiu = true;
    }
    if (q % 60 == 0) std::println("{:.2f}s  plataforma em {:>5.2f}, quem herda em {:>5.2f}", q * dt, p.x, comHeranca);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra elevador.cpp -o elevador && ./elevador
```

```text saída
0.35s  sem herdar: caiu, a plataforma já está em 1.03
1.00s  plataforma em  2.52, quem herda em  2.52
2.00s  plataforma em  2.73, quem herda em  2.73
3.00s  plataforma em  0.42, quem herda em  0.42
```

Dois detalhes evitam horas de caça a erros:

- **A ordem.** Se o herói se mover antes da plataforma, ele usa o lugar antigo dela e fica sempre um quadro atrasado. Aparece como tremor nos pés. Veja [Ordem dos sistemas](/conceitos/ordem-dos-sistemas-em-jogos).
- **O pulo.** Ao pular, some a velocidade da plataforma à do herói. Quem pula de um trem em movimento continua andando com o trem. Sem isso, a plataforma foge debaixo dele.

Se ela também **gira**, não há velocidade única: a borda anda mais que o centro. Guarde a posição do herói em relação à plataforma e refaça a conta a cada quadro, como em uma [hierarquia](/conceitos/hierarquia-de-transformacoes-em-jogos).

## A descida que quica

Um herói desce uma ladeira andando na horizontal. A cada quadro ele avança, o chão **foge para baixo**, e ele fica no ar até a gravidade alcançá-lo. Ele passa a descida quase inteira "no ar", aos pulinhos, e o botão de pular falha.

```cpp ladeira.cpp
#include <print>

float chao(float x) { return x < 2 ? 4.0f : x < 8 ? 4 - (x - 2) * 0.6f : 0.4f; }     // plano, ladeira, plano

int noArDescendo(bool grudar) {
  const float dt = 1.0f / 60, v = 6, gravidade = 20;
  float x = 0, y = chao(0), vy = 0;
  bool noChao = true;
  int noAr = 0;
  while (x < 8) {
    x += v * dt;
    vy -= gravidade * dt;
    y += vy * dt;
    bool estavaNoChao = noChao;
    noChao = y <= chao(x);
    if (!noChao && grudar && estavaNoChao && y - chao(x) < 0.15f) noChao = true;     // perto: puxa para o piso
    if (noChao) { y = chao(x); vy = 0; }
    if (x > 2 && !noChao) ++noAr;
  }
  return noAr;
}

int main() {
  std::println("sem grudar: {} quadros no ar durante a descida", noArDescendo(false));
  std::println("grudando:   {} quadros no ar durante a descida", noArDescendo(true));
}
```

```bash
g++ -std=c++23 -Wall -Wextra ladeira.cpp -o ladeira && ./ladeira
```

```text saída
sem grudar: 59 quadros no ar durante a descida
grudando:   0 quadros no ar durante a descida
```

O nome do truque é *ground snapping* (grudar no chão). Ele tem duas condições: o herói **estava** no chão no quadro anterior e o piso está a poucos centímetros. Desligue-o no quadro do pulo, senão o herói é puxado de volta e não decola.

## Andar na rampa

Subindo, o erro é outro: andar na horizontal **contra** a rampa gasta parte da velocidade entrando nela. Projete o movimento na superfície, para o passo ter o mesmo tamanho em qualquer piso. Com a normal do chão `(nx, ny)`, a direção "para a direita" é `(ny, -nx)`.

E decida o limite. Um piso com a normal `ny` acima de 0,7 tem até uns 45 graus: dá para subir. Abaixo disso, trate como parede e deixe escorregar.

## Plataforma de passar por baixo

Nos jogos de plataforma, muitas prateleiras deixam subir por baixo e seguram por cima. A regra tem três partes:

```cpp
bool segura = vy <= 0                            // está caindo ou parado
           && pesAntes >= topo - 0.001f          // no quadro anterior os pés estavam acima
           && pesAgora <= topo;                  // e agora passaram
```

A segunda linha é a que mais se esquece. Sem ela, o herói que sobe só até a metade da prateleira é cuspido para cima dela. Para descer de propósito, ignore a prateleira por uns 0,2 segundo quando a pessoa apertar baixo e pular.

> [!atencao] Esmagado entre o elevador e o teto
>
> A plataforma empurra o herói para cima, o teto empurra para baixo, e o controlador o joga para fora do mapa. Detecte o aperto: se depois das correções ele ainda está dentro de algo, decida o que o jogo quer. Parar o elevador e dar dano são as escolhas comuns.
