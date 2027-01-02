> [!definicao]
>
> Um **profiler** é um programa que observa outro programa e conta onde o tempo foi gasto. Em vez de você cronometrar cada pedaço, ele entrega a lista inteira, da função mais cara para a mais barata.

> [!analogia] O fiscal e o cartão de ponto
>
> Como saber em que os aprendizes gastam o dia? Jeito um: um **fiscal** passa de minuto em minuto e anota o que cada um está fazendo. No fim, quem apareceu lixando 60 vezes em 100 passou uns 60% do tempo lixando. Jeito dois: cada tarefa tem um **cartão de ponto**, batido na entrada e na saída. O fiscal não atrapalha ninguém, mas perde o que é rápido. O cartão pega tudo, mas dá trabalho bater.

```animacao
fiscal-e-cartao-de-ponto-cpp
```

## Os dois tipos

| | Amostragem (o fiscal) | Marcação (o cartão) |
| --- | --- | --- |
| Como funciona | Interrompe o programa muitas vezes por segundo e anota onde ele está | Você escreve marcas no código |
| Precisa mudar o código? | Não | Sim |
| Mostra o quê? | Proporções, no total | A história de cada quadro, em ordem |
| Serve para | Descobrir **qual** função pesa | Descobrir **por que aquele quadro** travou |
| Exemplos | perf, VTune | Tracy, o [marcador feito à mão](/conceitos/um-marcador-de-tempo-feito-a-mao-em-cpp) |

O Tracy e o VTune, na verdade, fazem um pouco dos dois.

## perf, no Linux

Um programa com um culpado escondido:

```cpp oficina.cpp
#include <cmath>
#include <cstdio>

[[gnu::noinline]] double lixar(int n) {
  double s = 0;
  for (int i = 1; i < n; ++i) s += std::sin(i) * std::sqrt(i);
  return s;
}

[[gnu::noinline]] double pintar(int n) {
  double s = 0;
  for (int i = 1; i < n; ++i) s += 1.0 / i;
  return s;
}

int main() {
  double s = 0;
  for (int i = 0; i < 200; ++i) s += lixar(100'000) + pintar(100'000);
  std::printf("%.1f\n", s);
}
```

O `[[gnu::noinline]]` pede ao compilador que mantenha as funções separadas, para elas aparecerem com nome no relatório. Em um programa de verdade não precisa.

```bash
g++ -std=c++23 -O2 -g oficina.cpp -o oficina
perf record ./oficina
perf report --stdio
```

```text saída
59255.7
    73.31%  oficina  libm.so.6      [.] __sin_fma
    17.57%  oficina  oficina        [.] lixar(int)
     6.08%  oficina  oficina        [.] pintar(int)
     3.04%  oficina  oficina        [.] sin@plt
```

As colunas são: porcentagem das amostras, programa, arquivo de onde veio o código e função. A conta do seno aparece com o nome interno dela, na biblioteca matemática (`libm`), e o `sin@plt` é o salto do programa até lá. Quem chama o seno é `lixar`: somando as três linhas, ela ocupa mais de 90% do tempo. Pintar mal aparece.

Instalação: no Ubuntu, o pacote é `linux-perf` (nas versões mais antigas, `linux-tools-generic`). Se o `perf` reclamar de permissão, o aviso dele traz o nome da configuração do sistema, `perf_event_paranoid`.

Com `perf record -g`, ele anota também **quem chamou quem**. E `perf stat ./oficina` conta eventos do processador, como instruções e erros de [predição](/conceitos/predicao-de-desvio-em-cpp). Em máquinas virtuais esses contadores podem não existir.

## Tracy, para jogos

O Tracy mostra uma **linha do tempo**: um quadro ao lado do outro, e dentro de cada um, as caixinhas do que rodou. Você junta o código dele ao projeto e escreve as marcas:

```cpp tracy.cpp
#include <tracy/Tracy.hpp>

void atualizarInimigos() {
  ZoneScoped;                     // marca a entrada e, sozinha, a saída
  // ...
}

int main() {
  while (rodando) {
    atualizarInimigos();
    desenhar();
    FrameMark;                    // aqui termina um quadro
  }
}
```

Compile com `-DTRACY_ENABLE`. Sem isso, as marcas viram nada, e a versão que vai para o público não carrega peso. Depois abra o programa visualizador do Tracy, que se conecta ao jogo rodando. Este trecho veio da documentação oficial, para rodar na sua máquina.

É a ferramenta certa para a pergunta mais comum em jogos: "quase todo quadro é bom, **o que houve neste aqui**?"

## VTune

O VTune é da Intel, gratuito, para Windows e Linux, e voltado aos processadores da marca. Ele começa como o perf, com a lista de funções caras (a análise *Hotspots*), e vai além: diz se o processador ficou esperando a memória, se errou palpites, se as threads ficaram paradas. Nos processadores da AMD, o equivalente é o **AMD uProf**.

## Qual usar primeiro

```ramos
O que você quer saber?
Qual função pesa, no Linux -> perf
Qual função pesa, no Windows -> O profiler do Visual Studio, que já vem nele
Por que um quadro travou -> Tracy
Por que esta função é lenta por dentro -> VTune ou uProf
Estou na Unreal -> O Unreal Insights, da própria engine
```

O último tem [artigo próprio](/conceitos/profiling-com-unreal-insights).

> [!atencao] Não meça a versão de depuração
>
> Sem `-O2`, funções pequenas da biblioteca padrão aparecem no topo do relatório, e no programa final elas nem existem mais. Use `-O2 -g`: o `-g` só acrescenta os nomes, sem deixar o programa mais lento.
