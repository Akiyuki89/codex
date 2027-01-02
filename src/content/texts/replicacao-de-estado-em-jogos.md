> [!definicao]
>
> **Replicar** é manter, na máquina de cada jogador, uma **cópia** dos objetos que vivem no servidor. Em vez de mandar o mundo inteiro a cada foto, manda-se a **diferença** (em inglês, *delta*): quem nasceu, quem mudou e quem sumiu.

> [!analogia] Duas maquetes, duas cidades
>
> Seu Tião e o irmão montam a mesma maquete de bairro, um em cada cidade. Por telefone, ninguém descreve o bairro todo a cada ligação. Dizem só: "pus uma **casa nova**, a 14; a 3 **foi para a esquina**; tirei a 9". Funciona porque as casas têm **números iguais** nos dois lados e porque os dois sabem de qual ligação estão partindo.

```animacao
duas-maquetes-cpp
```

## O número de cada objeto

Um ponteiro do servidor não quer dizer nada na máquina do jogador. Cada objeto replicado recebe um **número de rede** quando nasce, e todos usam esse número. Ele não é reaproveitado logo, para uma notícia atrasada da casa 9 não cair em uma casa 9 nova.

## A diferença contra o quê?

Aqui mora o erro clássico. Mandar a diferença em relação à **última foto enviada** não serve: se ela se perdeu, o jogador fica com um buraco para sempre.

A diferença deve ser calculada contra a última foto **confirmada**, aquela que o recibo diz que chegou. Por isso o servidor guarda as fotos recentes.

```cpp replica.h
#pragma once
#include <map>
#include <vector>

struct Estado {
  int tipo = 0, x = 0, y = 0;
  bool operator==(const Estado&) const = default;
};
using Mundo = std::map<int, Estado>;                 // número de rede -> estado

struct Diferenca {
  int base = 0, tick = 0;                            // "parta da foto base para chegar à foto tick"
  std::vector<std::pair<int, Estado>> novosOuMudados;
  std::vector<int> sumiram;
  // número: 2 bytes; estado: 5; cabeçalho com os dois ticks e as quantidades: 10
  std::size_t bytes() const { return 10 + novosOuMudados.size() * 7 + sumiram.size() * 2; }
};

inline Diferenca comparar(int base, const Mundo& antes, int tick, const Mundo& agora) {
  Diferenca d{base, tick, {}, {}};
  for (const auto& [id, e] : agora)
    if (auto velho = antes.find(id); velho == antes.end() || velho->second != e) d.novosOuMudados.push_back({id, e});
  for (const auto& [id, e] : antes)
    if (!agora.contains(id)) d.sumiram.push_back(id);
  return d;
}

inline Mundo aplicar(Mundo m, const Diferenca& d) {
  for (const auto& [id, e] : d.novosOuMudados) m[id] = e;
  for (int id : d.sumiram) m.erase(id);
  return m;
}
```

O mundo tem 50 objetos, quase todos parados. A foto 2 e a 4 se perdem no caminho:

```cpp replicar.cpp
#include <print>
#include <set>
#include "replica.h"

int main() {
  Mundo servidor;
  for (int id = 1; id <= 50; ++id) servidor[id] = {1, id * 10, 0};

  std::map<int, Mundo> fotosDoServidor{{0, {}}}, fotosDoCliente{{0, {}}};
  int confirmada = 0;                                // ainda nada: a primeira vai completa

  for (int tick = 1; tick <= 6; ++tick) {
    servidor[1].x += 5;                              // o Faísca anda
    servidor[2].y += 3;                              // um aspirador também
    if (tick == 2) servidor[51] = {2, 70, 7};        // nasce uma bateria
    if (tick == 4) servidor.erase(9);                // uma caixa quebra
    fotosDoServidor[tick] = servidor;

    Diferenca d = comparar(confirmada, fotosDoServidor[confirmada], tick, servidor);
    std::print("foto {} (base {}): {:>2} mudaram, {} sumiu, {:>3} bytes", tick, d.base,
               d.novosOuMudados.size(), d.sumiram.size(), d.bytes());

    if (std::set{2, 4}.contains(tick)) { std::println("  PERDIDA"); continue; }
    fotosDoCliente[tick] = aplicar(fotosDoCliente.at(d.base), d);
    confirmada = tick;                               // o recibo voltou
    std::println("  cópia igual? {}", fotosDoCliente[tick] == servidor ? "sim" : "não");
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra replicar.cpp -o replicar && ./replicar
```

```text saída
foto 1 (base 0): 50 mudaram, 0 sumiu, 360 bytes  cópia igual? sim
foto 2 (base 1):  3 mudaram, 0 sumiu,  31 bytes  PERDIDA
foto 3 (base 1):  3 mudaram, 0 sumiu,  31 bytes  cópia igual? sim
foto 4 (base 3):  2 mudaram, 1 sumiu,  26 bytes  PERDIDA
foto 5 (base 3):  2 mudaram, 1 sumiu,  26 bytes  cópia igual? sim
foto 6 (base 5):  2 mudaram, 0 sumiu,  24 bytes  cópia igual? sim
```

A bateria nasceu na foto 2, que se perdeu. Ninguém reenviou nada. A foto 3 foi calculada a partir da 1, então a bateria **entrou de novo** na conta. O mesmo aconteceu com a caixa quebrada, da foto 4 para a 5.

Depois da primeira foto, com 360 bytes, as outras ficaram abaixo de 35.

## Diferença dentro do objeto

Dá para ir além. Se só a posição mudou, não mande a cor e o tipo. Um byte de sinais, com um bit por campo, diz quais vieram:

```cpp
enum Campo : std::uint8_t { Posicao = 1, Vida = 2, Animacao = 4, Equipe = 8 };
// Mudaram posição e animação: o byte vale 1 + 4 = 5, e só esses dois campos vêm depois.
```

As engines fazem isso por você. Na Unreal, você marca a variável como replicada, e ela cuida da comparação: veja [Replicação na Unreal](/conceitos/replicacao-na-unreal).

## Estado ou acontecimento?

Nem tudo cabe em uma cópia do mundo. "Explodiu uma caixa em (3, 4)" é algo que aconteceu, e não um estado que dura.

| | Estado | Acontecimento |
| --- | --- | --- |
| Exemplo | A vida é 60 | Explosão, grito, gol |
| Se perder um | O próximo corrige | Precisa de [confirmação](/conceitos/confiabilidade-sobre-udp-em-jogos), ou aceitar a perda |
| Quem entra no meio da partida | Recebe tudo na primeira foto | Não fica sabendo do que já passou |

Sempre que puder, transforme acontecimento em estado. "A porta está aberta" funciona para quem acabou de chegar. "A porta abriu" não.

> [!atencao] Replicar o que o jogador não deveria saber
>
> Tudo o que chega à máquina do jogador pode ser lido ali. Se as cartas do adversário vão na foto, elas não são segredo, mesmo que a tela não as mostre. Mande a cada um apenas o que ele pode ver.
