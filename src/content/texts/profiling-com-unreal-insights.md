> [!definicao]
>
> O **Unreal Insights** é o programa da Unreal que **grava** o que o jogo fez, milésimo por milésimo, e mostra depois em uma linha do tempo. Com ele você troca "está lento" por "a função tal levou 9 ms no quadro 812".

> [!analogia] A gravação da cozinha
>
> O restaurante atrasa às oito da noite. Cada um tem um culpado favorito. O dono **grava a cozinha** por dez minutos e assiste com calma, quadro a quadro. O fogão estava livre. A fila era na **tábua de corte**, porque duas pessoas dividiam uma faca. Comprar outro fogão não teria mudado nada.

```animacao
gravacao-da-cozinha-cpp
```

## Primeiro: de quem é o atraso?

Com o jogo aberto, digite no console `stat unit`. Aparece uma lista de tempos, em milésimos de segundo. As linhas principais são quatro:

| Linha | É | Se for a maior |
| --- | --- | --- |
| Frame | O quadro inteiro | É o total, compare com as outras |
| Game | O seu código, física, animação, IA | Procure no Insights, na GameThread |
| Draw | Preparar o que será desenhado | Objetos demais, materiais demais |
| GPU | A placa de vídeo | `stat gpu`, resolução, sombras, transparência |

As três trabalham ao mesmo tempo, e **a mais lenta dita o ritmo**. Otimizar a Game Thread quando a GPU é a maior não muda um quadro sequer. Para 60 quadros por segundo, o [orçamento](/conceitos/orcamento-de-tempo-por-quadro-em-cpp) é de 16,6 ms.

Um teste rápido: diminua muito a resolução, com `r.ScreenPercentage 30`. Se melhorou, o limite era a placa.

## Gravar

**Da suspeita ao culpado**

```fluxo
Abra o jogo fora do editor | O editor também gasta tempo e confunde a medida
Comece a gravação | No console, Trace.File. Ou na abertura: -trace=cpu,gpu,frame,bookmark -tracefile
Jogue o trecho ruim | De dez a trinta segundos, para o padrão se repetir
Pare | Trace.Stop
Abra o .utrace | Com o UnrealInsights, em Engine/Binaries; o arquivo fica em Saved/Profiling
```

No editor, há um atalho: o botão **Trace**, na barra de baixo, grava e abre o último arquivo. Serve para uma primeira olhada.

## Ler a tela

A janela **Timing Insights** tem três partes:

- **Frames**, no alto: uma barra por quadro. Procure as que passam da linha e clique em uma.
- **Timing**, no meio: uma faixa por thread. Cada retângulo é uma função, e o de baixo foi chamado pelo de cima. Largura é tempo.
- **Timers**, ao lado: a tabela com quantas chamadas e quanto tempo. Ordene por *Excl*, o tempo da função **sem** contar as que ela chama.

Dois desenhos aparecem sempre:

| O que se vê | O que costuma ser |
| --- | --- |
| Um retângulo largo | Uma conta pesada, ou um carregamento que travou |
| Uma cerca de centenas de tracinhos iguais | Muitos objetos com `Tick`, cada um barato |

O segundo engana: nenhum tracinho parece culpado. A tabela mostra: 3.000 chamadas.

## Dar nome aos seus trechos

```cpp Aspirador.cpp trecho
#include "ProfilingDebugging/CpuProfilerTrace.h"

void AAspirador::ProcurarRobo() {
  TRACE_CPUPROFILER_EVENT_SCOPE(AAspirador::ProcurarRobo);
  {
    TRACE_CPUPROFILER_EVENT_SCOPE(Aspirador_Visao);
    OlharEmVolta();
  }
  EscolherCaminho();
}
```

O nome vale até a chave fechar. É a mesma ideia do [marcador de tempo feito à mão](/conceitos/um-marcador-de-tempo-feito-a-mao-em-cpp): o construtor marca o início, e o destrutor, o fim. Marque funções que você suspeita, e não cada linha: cada marca também custa um pouco. O trecho é para o seu projeto, e os números que você vir serão os da sua máquina.

Para o que aparece de vez em quando, `TRACE_BOOKMARK(TEXT("Onda %d"), Numero)` põe um risco vertical na linha do tempo. Assim a engasgada ganha contexto: "sempre quando nasce uma onda".

## O que procurar, por sintoma

| Sintoma | Suspeitos de costume |
| --- | --- |
| Lento o tempo todo, Game alto | `Tick` demais, laço pesado em Blueprint, animação de quem está longe |
| Engasga a cada minuto | Coleta de lixo |
| Engasga ao virar uma esquina | Arquivo carregado na hora, com `LoadSynchronous` |
| Engasga na primeira vez que um efeito aparece | Shader preparado com o jogo andando |
| Memória subindo | Grave com `-trace=default,memory` e abra o **Memory Insights** |

Para rede existe ainda o **Networking Insights**, que mostra o tamanho de cada pacote e qual variável o encheu.

## Um ciclo honesto

1. Escolha uma cena e um caminho, sempre os mesmos.
2. Grave e anote a média e também o **pior** quadro: é a engasgada que o jogador sente.
3. Mude **uma** coisa.
4. Grave de novo e compare. Se não melhorou, desfaça.

Guarde os `.utrace` com a data. Daqui a três meses, eles dizem quando o jogo ficou lento.

> [!atencao] Medir o lugar errado
>
> No editor, com a montagem *Debug* e o Output Log cheio, o jogo pode parecer várias vezes mais lento do que é. Decida com uma montagem empacotada, na máquina mais fraca que você quer atender: **Development**, ou **Test**, que pede a engine compilada a partir do código do GitHub. A *Shipping* retira as ferramentas de medida, e por isso não serve para investigar.
