> [!definicao]
>
> **Streaming** é carregar o mundo **enquanto** se joga. O mapa é cortado em quadrados iguais, os **pedaços** (em inglês, *chunks*). Só os que estão em volta do jogador ficam na memória. Conforme ele anda, os da frente entram e os de trás saem.

> [!analogia] Os trilhos do trenzinho
>
> A criança tem um trenzinho e só **doze pedaços de trilho**. Dá para atravessar a casa inteira assim mesmo: enquanto o trem anda, ela tira o trilho **de trás** e põe **na frente**. O trem nunca percebe que a linha não existe inteira. Só há problema se ele for mais rápido do que a mão dela.

```animacao
trilhos-na-frente-cpp
```

## Por que não carregar tudo

Um mundo de 8 por 8 quilômetros, com um número de altura a cada meio metro, tem 256 milhões de números. Só o chão ocupa 1 GB, sem contar árvores, casas e texturas. E o jogador enxerga bem algumas centenas de metros.

Com pedaços de 128 metros, ele precisa de uns 25 de cada vez, não importa o tamanho do mundo.

## Duas distâncias e um limite por quadro

O programa guarda quais pedaços estão prontos. A cada quadro ele descarta os distantes, lista os que faltam e carrega **no máximo dois**, começando pelo mais próximo:

```cpp pedacos.cpp
#include <algorithm>
#include <cstdlib>
#include <print>
#include <set>
#include <string>
#include <vector>

struct Pedaco { int x, y; auto operator<=>(const Pedaco&) const = default; };

int distancia(Pedaco a, Pedaco b) { return std::max(std::abs(a.x - b.x), std::abs(a.y - b.y)); }

class Mundo {
  static constexpr int carrega = 2, descarta = 3, porQuadro = 2;
  std::set<Pedaco> prontos;
 public:
  int carregados = 0, descartados = 0;
  std::size_t quantos() const { return prontos.size(); }

  void atualizar(Pedaco eu) {
    descartados += int(std::erase_if(prontos, [&](Pedaco p) { return distancia(p, eu) > descarta; }));
    std::vector<Pedaco> faltam;
    for (int y = eu.y - carrega; y <= eu.y + carrega; ++y)
      for (int x = eu.x - carrega; x <= eu.x + carrega; ++x)
        if (!prontos.contains({x, y})) faltam.push_back({x, y});
    std::ranges::stable_sort(faltam, {}, [&](Pedaco p) { return distancia(p, eu); });
    for (std::size_t i = 0; i < std::min<std::size_t>(porQuadro, faltam.size()); ++i) {
      prontos.insert(faltam[i]);                       // no jogo: pedir à thread de carga
      ++carregados;
    }
  }
  std::string linha(int y, Pedaco eu) const {
    std::string s;
    for (int x = -3; x <= 9; ++x) s += Pedaco{x, y} == eu ? '@' : prontos.contains({x, y}) ? '#' : '.';
    return s;
  }
};

int main() {
  Mundo m;
  Pedaco eu{0, 0};
  std::vector<std::string> fotos(7);
  for (int q = 1; q <= 40; ++q) {
    if (q > 15 && q % 4 == 0 && eu.x < 6) ++eu.x;      // parado, depois anda para a direita
    m.atualizar(eu);
    if (q == 3 || q == 15 || q == 40)
      for (int i = 0; i < 7; ++i) fotos[std::size_t(i)] += m.linha(i - 3, eu) + "   ";
  }
  std::println("quadro 3        quadro 15       quadro 40");
  for (const auto& f : fotos) std::println("{}", f);
  std::println("na memória: {}; carregados ao todo: {}; descartados: {}", m.quantos(), m.carregados, m.descartados);
}
```

```bash
g++ -std=c++23 -Wall -Wextra pedacos.cpp -o pedacos && ./pedacos
```

```text saída
quadro 3        quadro 15       quadro 40
.............   .............   .............   
.............   .#####.......   ......######.   
..###........   .#####.......   ......######.   
..#@#........   .##@##.......   ......###@##.   
.............   .#####.......   ......######.   
.............   .#####.......   ......######.   
.............   .............   .............   
na memória: 30; carregados ao todo: 55; descartados: 25
```

O `@` é o jogador e cada `#` é um pedaço pronto. No quadro 3 só existem os mais próximos. No 15 a vizinhança está completa. No 40, ele andou seis pedaços, e o começo do caminho sumiu da memória.

## Por que descartar mais longe

Se carregar e descartar fosse na mesma distância, alguém andando de lá para cá na divisa faria o mesmo pedaço entrar e sair sem parar. Com a folga de um pedaço, isso acaba. É a mesma ideia da [área de interesse](/conceitos/area-de-interesse-em-jogos) na rede.

## Sem travar o quadro

Ler do disco leva muito mais que os 16 ms de um quadro. A leitura vai para [outra thread](/conceitos/carregar-em-segundo-plano-sem-travar-em-cpp), e cada pedaço passa por estados:

**A vida de um pedaço**

```fluxo
Pedido | Entrou na fila, com prioridade pela distância
Lendo | Disco ou geração, em outra thread
Preparado | Dados prontos na memória comum
Na placa de vídeo | Enviado aos poucos, com limite por quadro
Visível | Aparece, de preferência surgindo de leve
Descartando | Grava as mudanças e libera
```

Se o jogador voltar antes de a leitura terminar, cancele ou reaproveite o pedido. E cuidado com a física: quem chega a um pedaço ainda sem chão **cai do mundo**. Segure o personagem, ou deixe uma cópia grosseira do terreno sempre carregada.

## De que tamanho é o pedaço?

| | Pedaço pequeno (16 a 32 m) | Pedaço grande (128 a 256 m) |
| --- | --- | --- |
| Entradas e saídas | Muitas | Poucas |
| Cada carga | Rápida | Pode engasgar |
| Chamadas de desenho | Muitas | Poucas |
| Memória gasta à toa na borda | Pouca | Bastante |

Mundos de blocos editáveis usam pedaços pequenos, porque são refeitos a toda hora. Terrenos parados usam grandes.

## O que o jogador mudou

Um mundo gerado por [semente](/conceitos/sementes-e-resultados-repetiveis) pode ser recriado a qualquer momento. Então não grave o pedaço inteiro: grave só as **diferenças**, como "a árvore 12 foi cortada". Ao recarregar, gere de novo e aplique a lista.

> [!atencao] Ponteiro para um pedaço descartado
>
> Um inimigo guarda um ponteiro para uma porta, o pedaço da porta sai da memória, e o jogo cai. Objetos de pedaços diferentes se referem por [identificadores](/conceitos/identificadores-handles-guid-e-hash-de-nome), que podem responder "não está carregado".
