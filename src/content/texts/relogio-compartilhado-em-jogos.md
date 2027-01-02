> [!definicao]
>
> **Relógio compartilhado** é o acordo que permite a todos falar do mesmo instante. Cada máquina tem a própria hora. O cliente calcula a **diferença** entre o relógio dele e o do servidor e, daí em diante, sabe em que tick o servidor está.

> [!analogia] Acertar o relógio por carta
>
> Um relojoeiro do interior quer a hora certa da capital. Ele manda um mensageiro, que sai às 9h00 e volta às 9h40 com um papel: "aqui são **10h15**". São 9h40 no relógio dele, mas o papel foi escrito no meio do caminho, uns **vinte minutos antes**. Logo, na capital agora são 10h35. Se o mensageiro tiver parado para almoçar na volta, a conta sai errada.

```animacao
relogio-por-carta-cpp
```

## A conta

São três números: quando perguntei, o que o servidor respondeu e quando a resposta chegou.

1. Ida e volta: chegada − saída = 9h40 − 9h00 = **40 min**.
2. Hora do servidor agora: resposta + metade da viagem = 10h15 + 20 = **10h35**.
3. Diferença: 10h35 − 9h40 = **55 min**. Guarde esse número.

Dali em diante, a hora do servidor é a sua mais 55.

A conta supõe que a ida e a volta demoram igual. Quando não demoram, o erro é de, no máximo, metade da viagem. Por isso uma viagem **curta** dá uma medida melhor, e vale a pena fazer várias e ficar com a mais rápida.

```cpp relogio.cpp
#include <cstdlib>
#include <print>

struct Medida { int diferenca, viagem; };

// Tudo em milissegundos. "chegada" e "saida" são do cliente; "respondeu" é do servidor.
Medida medir(int saida, int respondeu, int chegada) {
  const int viagem = chegada - saida;
  return {respondeu + viagem / 2 - chegada, viagem};
}

int main() {
  const int verdade = 5000;                            // o servidor está 5 s na frente
  struct { int ida, volta; } viagens[]{{30, 34}, {28, 95}, {80, 31}, {22, 24}, {26, 60}};

  Medida melhor{0, 1'000'000};
  int saida = 1000;
  for (auto [ida, volta] : viagens) {
    const int respondeu = saida + ida + verdade;       // o que o servidor escreve no papel
    Medida m = medir(saida, respondeu, saida + ida + volta);
    if (m.viagem < melhor.viagem) melhor = m;
    std::println("viagem {:>3} ms: diferença {} (erro {:>2})", m.viagem, m.diferenca, std::abs(m.diferenca - verdade));
    saida += 500;
  }
  std::println("fico com {}, da viagem de {} ms", melhor.diferenca, melhor.viagem);
}
```

```bash
g++ -std=c++23 -Wall -Wextra relogio.cpp -o relogio && ./relogio
```

```text saída
viagem  64 ms: diferença 4998 (erro  2)
viagem 123 ms: diferença 4966 (erro 34)
viagem 111 ms: diferença 5024 (erro 24)
viagem  46 ms: diferença 4999 (erro  1)
viagem  86 ms: diferença 4983 (erro 17)
fico com 4999, da viagem de 46 ms
```

A viagem de 46 ms errou por 1. A de 123, com a volta congestionada, errou por 34. Quem tirasse a média das cinco ficaria com um erro maior que o da melhor.

O relógio a usar nos dois lados é o `std::chrono::steady_clock`, que nunca volta para trás. O relógio de parede pode ser acertado no meio da partida: veja [chrono](/conceitos/chrono-em-cpp).

## Corrigir sem dar um salto

Os relógios dos computadores andam em ritmos levemente diferentes, então a medida é refeita a cada poucos segundos. Se a nova diferença for 8 ms menor, não mude de uma vez: o tempo do jogo daria um passo para trás, e o mundo inteiro tremeria.

Ande um pouco mais devagar ou mais depressa até chegar lá:

```cpp suave.cpp
#include <algorithm>
#include <cmath>
#include <print>

class Relogio {
  double tempo = 0;
 public:
  void acertarDeVez(double alvo) { tempo = alvo; }
  double avancar(double dt, double alvo) {
    const double erro = alvo - (tempo + dt);
    if (std::abs(erro) > 250) tempo = alvo;            // muito longe: aceita o salto
    else tempo += dt + std::clamp(erro, -0.05 * dt, 0.05 * dt);   // no máximo 5% mais rápido ou lento
    return tempo;
  }
};

int main() {
  Relogio r;
  r.acertarDeVez(1008);                                // estou 8 ms adiantado
  double servidor = 1000, antes = 1008;
  for (int q = 1; q <= 12; ++q) {
    servidor += 16;
    double t = r.avancar(16, servidor);
    if (q % 3 == 0) std::println("quadro {:>2}: erro {:>4.1f} ms, andou {:.1f}", q, t - servidor, t - antes);
    antes = t;
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra suave.cpp -o suave && ./suave
```

```text saída
quadro  3: erro  5.6 ms, andou 15.2
quadro  6: erro  3.2 ms, andou 15.2
quadro  9: erro  0.8 ms, andou 15.2
quadro 12: erro  0.0 ms, andou 16.0
```

Cada quadro andou 15,2 ms em vez de 16. Ninguém percebe cinco por cento, e em dez quadros o erro sumiu.

## Três relógios no mesmo jogo

| Relógio | Hora | Para quê |
| --- | --- | --- |
| O do servidor | Agora | Calcular o mundo |
| O dos **outros** na minha tela | Um pouco no **passado** | Desenhar entre duas fotos que já chegaram |
| O do **meu** personagem | Um pouco no **futuro** | O comando precisa chegar antes do tick em que será usado |

O terceiro costuma surpreender. Se o servidor está no tick 100 e a viagem leva 3 ticks, um comando marcado para o tick 100 chegará no 103, tarde demais. O cliente trabalha então no tick 100 + 3 de viagem + 1 ou 2 de folga.

Quando o servidor avisa que os comandos estão chegando em cima da hora, o cliente se adianta mais um pouco. Quando chegam cedo demais, atrasa. É o mesmo ajuste suave de cima.

> [!atencao] Confiar na hora do cliente
>
> A hora que o cliente manda é uma informação como qualquer outra, e pode vir errada. O servidor compara com o que ele mesmo calculou e limita a diferença. Recargas, tempo de partida e prêmios diários usam sempre a hora do servidor.
