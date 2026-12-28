> [!definicao]
>
> **Reproduzir** uma pesquisa é seguir o que o artigo descreve e ver se chega a um resultado **parecido**. Para isso, é preciso ler com atenção ao **método**: contra o que se comparou, quantas vezes se repetiu e o que ficou de fora.

> [!analogia] O truque de mágica do vídeo
>
> Você viu um truque incrível e quer repetir em casa. O vídeo não mostra que o baralho era **marcado**, que houve **trinta tentativas** antes da que foi ao ar e que a mesa tinha um **fundo falso**. Tentando com o seu baralho, você descobre o que faz o truque funcionar. Às vezes é a mão do mágico. Às vezes é a mesa.

```animacao
truque-de-magica-ml
```

## Ler com perguntas

Leia nesta ordem: resumo, **tabela principal**, seção de experimentos e, só depois, o método. Com um papel do lado:

| Pergunta | Sinal de alerta |
| --- | --- |
| Contra o que comparou? | Baseline antigo, ou com os ajustes de fábrica |
| O baseline teve o mesmo **orçamento de ajuste**? | 100 tentativas para a novidade, 1 para o outro |
| Quantas sementes? | Uma, ou “a melhor de cinco” |
| O ganho é maior que o vaivém? | +0,3 ponto com desvio de 0,5 |
| Onde escolheu os hiperparâmetros? | No teste |
| Custou mais? | Modelo três vezes maior, sem dizer |

O segundo item engana mais do que parece. Aqui, a “novidade” e o “baseline” são **o mesmo método**, com a mesma qualidade. Só muda o número de tentativas:

```py
import numpy as np

rng = np.random.default_rng(783)

def melhor_de(k, rodadas=20_000):
    return rng.normal(80, 1.0, (rodadas, k)).max(1)  # nota média 80, vaivém 1

baseline = melhor_de(1)
for k in (1, 5, 20, 100):
    nova = melhor_de(k)
    print(
        f"novidade com {k:>3} tentativas: ganho médio {nova.mean() - 80:+.1f} ponto | 'vence' em {(nova > baseline).mean():.0%} dos artigos"
    )
```

```text
novidade com   1 tentativas: ganho médio +0.0 ponto | 'vence' em 51% dos artigos
novidade com   5 tentativas: ganho médio +1.2 ponto | 'vence' em 84% dos artigos
novidade com  20 tentativas: ganho médio +1.9 ponto | 'vence' em 95% dos artigos
novidade com 100 tentativas: ganho médio +2.5 ponto | 'vence' em 99% dos artigos
```

Com cem tentativas contra uma, o método ganha dois pontos e meio **de si mesmo**. Com um baseline igualmente ajustado, o ganho seria zero.

## Reproduzir em escala menor

Você não tem as 64 GPUs do artigo. Encolha, e **declare os desvios**:

- **O que encolher:** dados, tamanho do modelo, passos. Mantenha o método e o baseline.
- **O que conferir:** a **ordem** (quem ganha de quem) e o **tamanho aproximado** da diferença. O número absoluto vai mudar.
- **O que registrar:** versões, sementes, cada desvio e o motivo.

Encolher tem um risco: há ideias que só ajudam em modelos **grandes** e outras que só ajudam nos pequenos. Teste em dois ou três tamanhos e veja para onde vai a diferença. Se ela some conforme cresce, desconfie.

A **ablação** responde “qual peça faz o trabalho?”. Retire **uma** por vez, com o mesmo ajuste e as mesmas sementes. Há um exemplo em [curvas de aprendizado e ablação](/conceitos/curvas-de-aprendizado-e-ablacao), e a [prática](/conceitos/pratica-reproduzir-uma-tabela) deste módulo repete a tabela de ablação de um artigo de verdade.

## Por que oito GPUs não rendem oito

A **eficiência de escala** compara o ganho real com o ideal:

```text
eficiência = (velocidade com N GPUs ÷ velocidade com 1) ÷ N
```

O gargalo é a **conversa**. Em cada passo, os gradientes precisam ser somados entre todos. No algoritmo em anel, cada GPU envia no máximo **duas vezes** o tamanho dos gradientes, por mais GPUs que existam. A conta cabe em poucas linhas, com números de exemplo:

```py escala.py
def passo(gpus, calculo_s, gradientes_gb, rede_gb_s, resto_s=0.01):
    conversa = 0 if gpus == 1 else 2 * (gpus - 1) / gpus * gradientes_gb / rede_gb_s
    return calculo_s + conversa + resto_s  # resto: leitura de dados, registro, espera

for nome, rede in (("rede lenta, 1 GB/s", 1), ("rede rápida, 50 GB/s", 50)):
    linhas = []
    for n in (2, 8, 32):
        t = passo(
            n, calculo_s=0.5, gradientes_gb=0.4, rede_gb_s=rede
        )  # 100 milhões de parâmetros em 32 bits
        eficiencia = passo(1, 0.5, 0.4, rede) / t
        linhas.append(f"{n} GPU: {n * eficiencia:.1f}x ({eficiencia:.0%})")
    print(f"{nome:<21}", " | ".join(linhas))
```

```text
rede lenta, 1 GB/s    2 GPU: 1.1x (56%) | 8 GPU: 3.4x (42%) | 32 GPU: 12.7x (40%)
rede rápida, 50 GB/s  2 GPU: 2.0x (98%) | 8 GPU: 7.8x (97%) | 32 GPU: 31.1x (97%)
```

É um modelo de papel: supõe que cálculo e conversa não acontecem ao mesmo tempo, e o DDP consegue sobrepor uma parte. Ele serve para dizer **onde mexer**:

- cálculo muito curto por passo → aumente o lote por GPU;
- gradientes grandes numa rede lenta → acumule gradientes, para conversar menos vezes;
- GPU ociosa esperando dados → o problema é o disco, e mais GPUs pioram.

Aqui, **cada GPU recebe o próprio lote cheio**, e o lote total cresce (*weak scaling*). Se o lote total é **fixo** e se divide entre elas (*strong scaling*), o cálculo encolhe, a conversa não, e a eficiência cai mais depressa. Diga qual das duas mediu.

> [!sim] Comece pelo código dos autores
>
> Rode como veio, antes de mudar qualquer coisa. Se nem assim o número aparece, você já aprendeu algo importante.

> [!nao] Conclua que o artigo está errado na primeira tentativa
>
> Quase sempre falta um detalhe: a normalização, a inicialização, a ordem dos dados. Procure as *issues* do repositório.

> [!atencao] Escreva o critério antes de rodar
>
> “Considero reproduzido se a ordem dos quatro métodos se mantém e a diferença principal fica acima de 10 pontos.” Sem essa frase, qualquer resultado vira sucesso ou fracasso, conforme a vontade do dia.
