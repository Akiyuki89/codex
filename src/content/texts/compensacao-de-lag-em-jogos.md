> [!definicao]
>
> **Compensação de lag** é o servidor **voltar no tempo** para julgar um tiro. Ele guarda onde cada um estava nos últimos instantes. Quando chega um disparo, confere o acerto contra o mundo **como o atirador o via**, e não como está agora.

> [!analogia] O carimbo do correio
>
> A promoção aceita cartas **até sexta-feira**. A sua foi postada na sexta e chegou na terça. Vale? Vale: o que conta é a data do **carimbo**, e não a da entrega. Quem mora longe não perde por causa da distância. Mas há um prazo: carta que chega dois meses depois não entra, mesmo com o carimbo certo.

```animacao
carimbo-do-correio-cpp
```

## Onde o alvo estava

Quando você aperta o gatilho, o adversário na sua tela está atrasado por duas razões: a foto demorou a chegar e a [interpolação](/conceitos/interpolacao-de-entidades-em-jogos) espera mais um pouco. O tiro ainda leva outra viagem até o servidor.

Some tudo com uma ida de 60 ms e uma espera de 100: 60 + 100 + 60 = **220 ms**. Alguém correndo a 6 metros por segundo andou 1,3 metro nesse tempo. Um tiro certeiro na tela passaria no vazio.

O comando de tiro leva então o **instante que estava na tela**. O servidor volta até lá:

```cpp voltar.cpp
#include <algorithm>
#include <cmath>
#include <deque>
#include <print>

struct Marca { int tempo; float x; };

class Historico {
  std::deque<Marca> marcas;
 public:
  void anotar(int tempo, float x) {
    marcas.push_back({tempo, x});
    while (marcas.front().tempo < tempo - 1000) marcas.pop_front();      // guarda um segundo
  }
  float em(int tempo) const {
    auto b = std::ranges::lower_bound(marcas, tempo, {}, &Marca::tempo);
    if (b == marcas.begin()) return marcas.front().x;
    if (b == marcas.end()) return marcas.back().x;
    auto a = b - 1;
    return a->x + (b->x - a->x) * float(tempo - a->tempo) / float(b->tempo - a->tempo);
  }
};

constexpr int voltaMaxima = 250;                       // milissegundos

bool acertou(const Historico& alvo, int agora, int vistoEm, float mira, bool compensar) {
  const int quando = compensar ? std::clamp(vistoEm, agora - voltaMaxima, agora) : agora;
  return std::abs(alvo.em(quando) - mira) <= 0.4f;     // meio corpo de largura
}

int main() {
  Historico alvo;
  for (int t = 0; t <= 2000; t += 16) alvo.anotar(t, float(t) * 0.006f);  // corre a 6 m/s

  const int agora = 2000, espera = 100;
  std::println("viagem  alvo andou  sem compensar  compensando");
  for (int viagem : {5, 40, 70, 200}) {
    const int vistoEm = agora - viagem - espera - viagem;    // foto vindo, espera, tiro indo
    const float mira = alvo.em(vistoEm);                      // mirou bem no meio do que viu
    std::println("{:>4}ms  {:>8.2f} m  {:>13}  {:>11}", viagem, alvo.em(agora) - mira,
                 acertou(alvo, agora, vistoEm, mira, false) ? "acertou" : "errou",
                 acertou(alvo, agora, vistoEm, mira, true) ? "acertou" : "errou");
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra voltar.cpp -o voltar && ./voltar
```

```text saída
viagem  alvo andou  sem compensar  compensando
   5ms      0.66 m          errou      acertou
  40ms      1.08 m          errou      acertou
  70ms      1.44 m          errou      acertou
 200ms      3.00 m          errou        errou
```

Os quatro miraram **perfeitamente** no que viam. Sem compensar, todos erram, até quem joga com 5 ms de viagem, por causa da espera da interpolação. Com a volta no tempo, três acertam.

O de 200 ms ficou de fora. Ele precisaria de 500 ms de volta, e o servidor aceita no máximo 250.

## Por que existe um limite

Toda compensação tira de um lado e põe no outro. Imagine o alvo correndo para trás de uma parede. Na tela dele, já está protegido. Chega então o tiro de alguém que o viu 200 ms antes, ainda exposto. O servidor volta, confere e confirma: atingido **atrás da parede**.

| Escolha | Quem fica contente | Quem reclama |
| --- | --- | --- |
| Sem compensação | Quem foge | Todo mundo que atira |
| Compensação com limite | Quase todos | Quem tem conexão muito ruim |
| Compensação sem limite | Quem tem conexão péssima | Todos os que jogam contra ele |

O limite também é defesa. O instante veio do cliente e, portanto, o servidor não acredita nele às cegas. Ele calcula o que seria plausível com o ping medido e **corta** o que passa disso. O `clamp` do código é essa linha.

## Os passos no servidor

**Chega um tiro**

```fluxo
Conferir o atirador | Está vivo, tem munição, a arma já recarregou?
Calcular o instante | O que ele diz ter visto, preso ao limite
Voltar os alvos | Só quem está perto da linha de tiro
Testar o raio | Contra os corpos nas posições antigas
Trazer de volta | Todos voltam ao presente antes de qualquer outra regra
Aplicar o dano | No presente, na vida atual
```

Volte também a **pose**, se o acerto depende de cabeça ou perna. E confira as paredes **do presente** com cuidado: uma porta que fechou nesse meio tempo é uma decisão de projeto, não uma conta.

## Nem toda arma precisa

A volta no tempo serve para acertos **instantâneos** ([hitscan](/conceitos/armas-hitscan-e-projetil)). Uma flecha ou um foguete demora a chegar e vive no mundo do servidor. O jogador já mira adiante do alvo, e o foguete bate no que existir quando chegar lá.

> [!nao] A vantagem de quem aparece
>
> Quem sai de trás da parede vê o adversário parado antes de ser visto, porque a notícia da saída ainda está viajando. Os jogadores chamam isso de vantagem de quem espia. Menos espera na interpolação e mais ticks por segundo a diminuem, mas ela nunca some.

> [!atencao] Voltar o mundo inteiro
>
> Não refaça a física nem mova objetos de verdade. Consulte as posições antigas em uma cópia e descarte. Se um erro deixar alguém preso no passado, o resto do tick usa um mundo que não existe.
