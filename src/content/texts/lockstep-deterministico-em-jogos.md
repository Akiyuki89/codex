> [!definicao]
>
> No **lockstep** ("passo travado"), todas as máquinas avançam a partida **turno por turno, juntas**. Ninguém manda posições. Cada um manda as próprias **ordens**, espera as dos outros, e todos aplicam a mesma lista sobre o mesmo mundo. **Determinístico** quer dizer que a mesma entrada dá sempre o mesmo resultado.

> [!analogia] A mesma receita em duas cozinhas
>
> Duas irmãs, em cidades diferentes, fazem o **mesmo bolo** pelo telefone. Uma diz: "agora dois ovos". As duas põem. "Pronta? Próximo passo." Ninguém manda fatias pelo correio, só as **instruções**, e no fim há dois bolos iguais. Mas se uma delas usar uma xícara um pouco maior, sem avisar, os bolos saem diferentes, e ninguém percebe até provar.

```animacao
duas-cozinhas-cpp
```

## Por que os jogos de estratégia gostam disso

Uma batalha tem 2.000 unidades. Mandar a posição de cada uma, com 8 bytes, dez vezes por segundo, são 160 KB por segundo para **cada** jogador. Já as ordens são poucas: "estes 50 vão para lá" cabe em algumas dezenas de bytes, duas ou três vezes por segundo. E custa o mesmo com 20 ou com 20.000 unidades.

Há dois bônus. Um replay é apenas a lista de ordens. E um cliente que tente dar vida extra às próprias unidades só muda a cópia **dele**: o resumo deixa de bater e a partida acusa.

## Duas máquinas, as mesmas ordens

Este exemplo simula duas máquinas. Cada turno aplica as ordens, move as unidades e calcula um **resumo**: um número feito a partir de todo o estado. Se uma unidade estiver um centímetro fora, o resumo muda.

A máquina B tem um defeito real e comum. Ela está com as partículas ligadas, e alguém usou o sorteador **da regra** para decidir a cor delas:

```cpp lockstep.cpp
#include <cstdint>
#include <map>
#include <print>
#include <random>
#include <vector>

struct Ordem { int unidade, destino; };

class Maquina {
  struct Unidade { int x = 0, destino = 0, vida = 100; };
  std::vector<Unidade> unidades{std::vector<Unidade>(4)};
  std::mt19937 sorteio{2027};                               // mesma semente em todas
  bool particulas;
 public:
  explicit Maquina(bool p) : particulas(p) {}

  std::uint32_t turno(int numero, const std::vector<Ordem>& ordens) {
    for (Ordem o : ordens) unidades[std::size_t(o.unidade)].destino = o.destino;
    for (Unidade& u : unidades) {
      if (u.x < u.destino) ++u.x;
      if (u.x > u.destino) --u.x;
      if (u.x >= 3) u.vida -= int(sorteio() % 5);           // zona de perigo: dano sorteado
    }
    if (particulas && numero == 5) sorteio();               // o defeito: enfeite gastando o sorteio da regra
    return resumo();
  }
  std::uint32_t resumo() const {                            // FNV-1a: mistura cada número do estado
    std::uint32_t h = 2166136261u;
    for (const Unidade& u : unidades)
      for (int v : {u.x, u.destino, u.vida}) h = (h ^ std::uint32_t(v)) * 16777619u;
    return h;
  }
};

int main() {
  const int adiante = 2;                                    // ordem dada no turno t vale no t + 2
  std::map<int, std::vector<Ordem>> agenda;
  agenda[1 + adiante] = {{0, 9}, {2, 5}};                   // jogador A mandou no turno 1
  agenda[2 + adiante].push_back({1, 7});                    // jogador B, no turno 2

  Maquina a(false), b(true);
  for (int t = 1; t <= 8; ++t) {
    std::uint32_t ra = a.turno(t, agenda[t]), rb = b.turno(t, agenda[t]);
    std::println("turno {}: {:08x} {:08x} {}", t, ra, rb, ra == rb ? "iguais" : "DIFERENTES");
    if (ra != rb) { std::println("partida interrompida: grave o estado das duas"); break; }
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra lockstep.cpp -o lockstep && ./lockstep
```

```text saída
turno 1: 49543e85 49543e85 iguais
turno 2: 49543e85 49543e85 iguais
turno 3: 2132523d 2132523d iguais
turno 4: afd3d269 afd3d269 iguais
turno 5: ddc75acd ddc75acd iguais
turno 6: c504ef36 3f3aae0f DIFERENTES
partida interrompida: grave o estado das duas
```

O defeito aconteceu no turno 5, e o resumo só denunciou no **6**, quando o próximo dano foi sorteado. Sem a conferência, a diferença cresceria calada: minutos depois, um jogador veria a vitória e o outro a derrota.

Isso se chama **dessincronia** (em inglês, *desync*). O conserto do defeito é dar às partículas um sorteador só delas.

## A espera, disfarçada

O turno só anda com as ordens de **todos**. Se cada um esperasse a resposta, o jogo travaria a cada passo. Por isso uma ordem dada agora vale **dois turnos depois**. Enquanto o atraso da rede couber nesses dois turnos, ninguém espera.

O jogador sente a demora, e os jogos a escondem: a unidade responde "sim, senhor!" na hora, e a marca aparece no chão. Ela só anda 200 ms depois, e parece natural.

Se alguém tem conexão ruim, **todos** esperam. É o "aguardando jogador" desses jogos.

## As regras para não sair do passo

| Cuidado | Troque | Por |
| --- | --- | --- |
| Contas com vírgula | `float` entre máquinas diferentes | [Ponto fixo](/conceitos/ponto-fixo-e-contas-repetiveis) |
| Sorteio | Um sorteador para tudo | Um da regra e outro do enfeite |
| Tempo | `GetFrameTime()` | Turnos contados |
| Ordem | Percorrer um `unordered_map` | `vector`, ou `map` com chave fixa |
| Ponteiros | Ordenar por endereço | Ordenar por número da unidade |
| Memória | Variável sem valor inicial | `= 0`, e os [sanitizers](/conceitos/sanitizers-endereco-thread-e-comportamento-indefinido) ligados |

Quando der diferença, não tente adivinhar. Grave as ordens, rode as duas máquinas de novo e compare o estado campo por campo no primeiro turno em que o resumo mudou.

> [!atencao] Entrar no meio
>
> Quem chega atrasado não tem como receber "o estado atual" por ordens. Ou recebe uma cópia completa do mundo, e todos pausam um instante, ou simula a partida inteira desde o começo, acelerada. Decida isso cedo, porque muda o formato do [save](/conceitos/o-que-e-serializacao).
