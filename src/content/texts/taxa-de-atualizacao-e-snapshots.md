> [!definicao]
>
> O servidor avança o mundo em passos iguais, chamados **ticks**. A **taxa de atualização** (em inglês, *tick rate*) é quantos ele faz por segundo. De tempos em tempos ele tira uma **foto do mundo**, o **snapshot**, e manda aos jogadores.

> [!analogia] O álbum da obra
>
> Dona Lúcia mora longe e está construindo uma casa. O pedreiro trabalha **o dia inteiro**, mas manda **uma foto por dia**, com a data escrita atrás. Pelas fotos ela acompanha tudo. Uma foto por minuto encheria o correio sem contar nada de novo. Uma por mês a deixaria no escuro. E sem a data, ela não saberia qual parede veio antes.

```animacao
album-da-obra-cpp
```

## Dois ritmos no mesmo servidor

Calcular é barato: fica dentro da máquina. Enviar custa rede, e custa de novo para cada jogador. Por isso se separam os dois:

```cpp ritmos.cpp
#include <cstdint>
#include <print>
#include <vector>

struct Coisa { int id; float x, y; };
struct Foto { std::uint32_t tick; std::vector<Coisa> coisas; };

class Servidor {
  std::uint32_t tick = 0;
  std::vector<Coisa> mundo{{1, 0, 0}, {2, 100, 0}};
 public:
  static constexpr int ticksPorSegundo = 60;
  static constexpr int ticksPorFoto = 3;                       // 60 / 3 = 20 fotos por segundo

  void passo() {
    ++tick;
    mundo[0].x += 120.0f / ticksPorSegundo;                    // 120 pontos por segundo
    mundo[1].x -= 60.0f / ticksPorSegundo;
  }
  bool horaDaFoto() const { return tick % ticksPorFoto == 0; }
  Foto fotografar() const { return {tick, mundo}; }
};

int main() {
  Servidor s;
  int enviadas = 0;
  for (int i = 0; i < Servidor::ticksPorSegundo; ++i) {
    s.passo();
    if (!s.horaDaFoto()) continue;
    Foto f = s.fotografar();
    if (++enviadas <= 4)
      std::println("foto do tick {:>2}: Faísca x={:>2}, aspirador x={}", f.tick, f.coisas[0].x, f.coisas[1].x);
  }
  std::println("... em um segundo: {} ticks, {} fotos", Servidor::ticksPorSegundo, enviadas);
}
```

```bash
g++ -std=c++23 -Wall -Wextra ritmos.cpp -o ritmos && ./ritmos
```

```text saída
foto do tick  3: Faísca x= 6, aspirador x=97
foto do tick  6: Faísca x=12, aspirador x=94
foto do tick  9: Faísca x=18, aspirador x=91
foto do tick 12: Faísca x=24, aspirador x=88
... em um segundo: 60 ticks, 20 fotos
```

O passo é fixo, pelo mesmo motivo de [sempre](/conceitos/passo-de-tempo-fixo-e-variavel): o resultado não pode depender da velocidade da máquina.

O número do tick funciona como relógio da partida. Com ele o jogador sabe qual foto é mais nova, joga fora a que chegou atrasada e descobre quanto tempo passou entre duas.

## Quanto custa cada escolha

Uma partida com 10 jogadores. Cada foto traz 10 personagens de 20 bytes, mais o endereçamento de 28:

```cpp custo.cpp
#include <print>

int main() {
  const int jogadores = 10, foto = 28 + jogadores * 20;
  std::println("fotos/s  intervalo  por jogador  servidor envia");
  for (int taxa : {10, 20, 30, 60, 120})
    std::println("{:>7}  {:>6.1f} ms  {:>6.1f} KB/s  {:>9.1f} KB/s", taxa, 1000.0 / taxa,
                 foto * taxa / 1000.0, foto * taxa * jogadores / 1000.0);
}
```

```bash
g++ -std=c++23 -Wall -Wextra custo.cpp -o custo && ./custo
```

```text saída
fotos/s  intervalo  por jogador  servidor envia
     10   100.0 ms     2.3 KB/s       22.8 KB/s
     20    50.0 ms     4.6 KB/s       45.6 KB/s
     30    33.3 ms     6.8 KB/s       68.4 KB/s
     60    16.7 ms    13.7 KB/s      136.8 KB/s
    120     8.3 ms    27.4 KB/s      273.6 KB/s
```

Passar de 20 para 60 fotos triplica a rede e faz a notícia chegar, no pior caso, uns 33 ms mais nova. Em um jogo de tiro competitivo isso conta. Em um cooperativo de cozinha, ninguém percebe.

| Tipo de jogo | Ticks por segundo | Por quê |
| --- | --- | --- |
| Estratégia, mundo com milhares de pessoas | Perto de 10 a 20 | Muita gente, pouca pressa |
| Aventura e cooperativo | Perto de 20 a 30 | Movimento suave com interpolação |
| Tiro e ação competitiva | Perto de 60, às vezes 128 | Cada milésimo de segundo é disputado |

Os números são faixas comuns, não regras. Comece com 30 ticks e 15 a 20 fotos, jogue e meça.

## A foto em movimento

Com 20 fotos por segundo em uma tela de 60 quadros, há três quadros para cada foto. Se o jogo só pular de uma para outra, tudo anda aos trancos. A solução é desenhar posições intermediárias, com [Interpolação de entidades](/conceitos/interpolacao-de-entidades-em-jogos).

## Guarde as últimas fotos

O servidor não joga a foto fora depois de enviar. As últimas, um ou dois segundos delas, ficam em uma [fila circular](/conceitos/fila-circular-feita-a-mao-em-cpp) e servem para:

- mandar só o que mudou desde a foto que o jogador confirmou ([replicação](/conceitos/replicacao-de-estado-em-jogos));
- voltar no tempo para conferir um tiro ([compensação de lag](/conceitos/compensacao-de-lag-em-jogos)).

> [!nao] A máquina deu conta?
>
> A 60 ticks por segundo, há 16,6 ms para calcular cada um. Se um tick leva 20 ms, o servidor atrasa e **todos** sentem. Meça a duração de cada tick, guarde o pior valor e trate isso como o [orçamento do quadro](/conceitos/orcamento-de-tempo-por-quadro-em-cpp).

> [!atencao] Aumentar a taxa para curar tranco
>
> Se o movimento dos outros está aos pulos, a causa quase sempre é falta de interpolação. Enviar o triplo esconde o problema na sua rede local e volta a aparecer na primeira conexão com perda.
