> [!definicao]
>
> **Simular rede ruim** é colocar, entre o jogo e a rede, uma camada que atrapalha de propósito: segura pacotes, descarta alguns, entrega outros fora de ordem. Assim os defeitos aparecem na sua mesa, antes de aparecerem na casa dos jogadores.

> [!analogia] A pista esburacada da fábrica
>
> A fábrica de carrinhos tem um corredor liso, e nele tudo anda bem. Seu Tião montou então uma **pista com buracos**, rampa e areia. Todo modelo passa por ela antes de ir para a loja. Os buracos ficam **sempre nos mesmos lugares**: se a roda solta no terceiro, ele conserta e solta o carrinho de novo no mesmo buraco.

```animacao
pista-esburacada-cpp
```

## A camada do meio

Ela não conhece sockets. Recebe algo para enviar, decide o destino e guarda com a hora marcada. Quem recebe pergunta "o que já chegou?":

```cpp rede_ruim.h
#pragma once
#include <queue>
#include <random>
#include <utility>
#include <vector>

struct Perfil {
  int atraso = 0, variacao = 0;                // milissegundos
  double comecaRajada = 0, terminaRajada = 1;  // chance, por pacote, de entrar e sair de uma falha
  double repete = 0;
};

template <class Pacote>
class RedeRuim {
  struct Viagem {
    int chega; long ordem; Pacote p;
    bool operator>(const Viagem& o) const { return std::pair(chega, ordem) > std::pair(o.chega, o.ordem); }
  };
  std::priority_queue<Viagem, std::vector<Viagem>, std::greater<>> aCaminho;   // a mais próxima de chegar na frente
  Perfil perfil;
  std::mt19937 motor;
  long ordem = 0;
  bool falhando = false;
  bool sorte(double chance) { return double(motor()) / 4294967296.0 < chance; }
  void soltar(const Pacote& p, int agora) {
    const int extra = perfil.variacao ? int(motor() % unsigned(perfil.variacao + 1)) : 0;
    aCaminho.push({agora + perfil.atraso + extra, ordem++, p});
  }
 public:
  RedeRuim(Perfil p, unsigned semente) : perfil(p), motor(semente) {}
  void enviar(const Pacote& p, int agora) {
    falhando = falhando ? !sorte(perfil.terminaRajada) : sorte(perfil.comecaRajada);
    if (falhando) return;                                                       // sumiu
    soltar(p, agora);
    if (sorte(perfil.repete)) soltar(p, agora);
  }
  bool receber(Pacote& p, int agora) {
    if (aCaminho.empty() || aCaminho.top().chega > agora) return false;
    p = aCaminho.top().p;
    aCaminho.pop();
    return true;
  }
};
```

As falhas vêm em **rajadas**. Há dois estados, bom e falhando, e a cada pacote uma chance de trocar. Com chance de sair de 0,25, uma falha dura em média quatro pacotes. Sortear cada pacote sozinho daria perdas espalhadas, bem mais fáceis de aguentar do que as de verdade.

## Três perfis

```cpp testar.cpp
#include <algorithm>
#include <print>
#include <set>
#include "rede_ruim.h"

void testar(const char* nome, Perfil perfil) {
  RedeRuim<int> rede(perfil, 2027);
  std::set<int> vistos;
  int repetidos = 0, trocados = 0, maior = -1, p = 0;
  for (int agora = 0; agora < 70'000; ++agora) {
    if (agora % 33 == 0 && agora / 33 < 2000) rede.enviar(agora / 33, agora);     // 30 por segundo
    while (rede.receber(p, agora)) {
      if (!vistos.insert(p).second) { ++repetidos; continue; }
      if (p < maior) ++trocados;
      maior = std::max(maior, p);
    }
  }
  int sumico = 0, seguidos = 0;
  for (int i = 0; i < 2000; ++i) {
    seguidos = vistos.contains(i) ? 0 : seguidos + 1;
    sumico = std::max(sumico, seguidos);
  }
  std::println("{:<15} perda {:>4.1f}%  fora de ordem {:>3}  repetidos {:>2}  maior sumiço: {} seguidos", nome,
               100.0 * double(2000 - vistos.size()) / 2000, trocados, repetidos, sumico);
}

int main() {
  testar("casa boa", {.atraso = 15, .variacao = 5, .comecaRajada = 0.001});
  testar("Wi-Fi longe", {.atraso = 30, .variacao = 50, .comecaRajada = 0.01, .terminaRajada = 0.35, .repete = 0.005});
  testar("celular andando", {.atraso = 60, .variacao = 120, .comecaRajada = 0.015, .terminaRajada = 0.2, .repete = 0.01});
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra testar.cpp -o testar && ./testar
```

```text saída
casa boa        perda  0.1%  fora de ordem   0  repetidos  0  maior sumiço: 1 seguidos
Wi-Fi longe     perda  2.7%  fora de ordem  94  repetidos  3  maior sumiço: 5 seguidos
celular andando perda  9.6%  fora de ordem 531  repetidos 17  maior sumiço: 21 seguidos
```

Os números dos perfis são pontos de partida. Meça algumas conexões reais e ajuste.

Rode outra vez e a saída é a mesma, porque a semente está fixa. Se o jogo quebrou com a semente 2027, você conserta e testa **o mesmo azar**. Depois troque a semente e procure outro.

Veja também o tempo: um minuto inteiro de rede foi simulado em um instante, pois `agora` é um número, e não o relógio. Um teste automático pode cobrir horas de partida.

## Ligar ao jogo

No programa de desenvolvimento, ponha a camada na frente do envio e escolha o perfil por uma tecla ou [variável de console](/conceitos/configuracao-e-variaveis-de-console). Aplique nos **dois** sentidos: quem só atrasa a ida testa metade do problema.

Um bom hábito é deixar o simulador **ligado por padrão** para toda a equipe, com uns 60 ms e 1% de perda. Assim ninguém programa meses em uma rede que não existe.

## Ferramentas para o sistema inteiro

| Sistema | Ferramenta | Observação |
| --- | --- | --- |
| Linux | `tc` com `netem` | Já vem no sistema, pede administrador |
| macOS | Network Link Conditioner | Nas ferramentas extras do Xcode |
| Windows | clumsy | Programa aberto, filtra por porta |

No Linux, estes comandos atrasam **tudo** o que passa por `lo`, a rede interna da máquina. São para rodar na sua, e não foram executados aqui:

```bash
sudo tc qdisc add dev lo root netem delay 50ms 15ms loss 2%
sudo tc qdisc del dev lo root        # desfaz: não esqueça
```

Um detalhe do `lo`: a ida e a volta passam pela mesma regra, então 50 ms viram 100 de ping.

## O que observar

| Com a rede ruim ligada | Deve acontecer |
| --- | --- |
| Andar | O controle responde na hora |
| Olhar os outros | Movimento liso, com um pouco de atraso |
| Pegar um item | Conta uma vez só, mesmo com repetição |
| Cortar tudo por 3 segundos | Aviso na tela, e volta ao normal sozinho |
| Cortar por 1 minuto | Volta ao menu com uma mensagem clara |

> [!nao] Engines trazem isso
>
> Unity, Unreal e a biblioteca GameNetworkingSockets têm simuladores embutidos, com as mesmas opções: atraso, variação e perda. Procure por *network emulation* ou *lag simulation* na documentação da versão que você usa.

> [!atencao] Simulador esquecido na entrega
>
> Se a camada for junto para a loja, todo mundo joga com atraso artificial, e a reclamação chega como "servidor ruim". Deixe a opção só na montagem de desenvolvimento e mostre um aviso grande na tela quando ela estiver ativa.
