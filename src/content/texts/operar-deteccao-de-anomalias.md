> [!definicao]
>
> **Operar** é escolher **com que dados** o detector aprende o normal, **a partir de que nota** ele avisa, e **como** saber se os avisos prestam. O modelo costuma ser a parte fácil.

> [!analogia] O cachorro que late
>
> Um late para tudo: folha, moto, vizinho, nada. No segundo mês, a família dorme com o latido, inclusive na noite do ladrão. O outro só late com o portão mexendo. Quando ele late, todos levantam. O segundo nem ouve melhor. Ele só **gasta o latido** com cuidado.

```animacao
cachorro-que-late-ml
```

## Treino com dados contaminados ou normais

Há dois jeitos de treinar. No **limpo**, o histórico só tem dias normais, e o modelo procura **novidade**. No **contaminado**, há problemas no meio, sem marca, e ele procura **raridade**. O segundo é o comum, e tem uma armadilha:

```py
import numpy as np
from sklearn.neighbors import LocalOutlierFactor

rng = np.random.default_rng(33)
normal = rng.normal(0, 1, (2000, 4))
golpe = lambda n: rng.normal(4, 0.3, (n, 4))  # o mesmo golpe, repetido
novos = np.vstack([rng.normal(0, 1, (1000, 4)), golpe(20)])
for k in (0, 5, 40, 100):
    treino = np.vstack([normal, golpe(k)])
    m = LocalOutlierFactor(20, novelty=True).fit(treino)
    nota = -m.score_samples(novos)
    corte = np.sort(nota[:1000])[-10]  # deixa 1% de alarme falso
    print(
        f"{k:3} golpes no treino: pega {int((nota[-20:] > corte).sum()):2} de 20 golpes novos"
    )
```

```text
  0 golpes no treino: pega 20 de 20 golpes novos
  5 golpes no treino: pega 20 de 20 golpes novos
 40 golpes no treino: pega  0 de 20 golpes novos
100 golpes no treino: pega  1 de 20 golpes novos
```

Com 5 repetições no treino, nada muda. Com 40, o golpe já tem **vizinhos**: formou o seu próprio rebanho, e o detector passou a achá-lo normal. É assim que um problema que dura meses some do radar.

Limpe o que você já sabe: tire do treino os períodos com incidente registrado. Para o que não sabe, prefira medidas **robustas** (mediana, MAD) e revise os casos mais estranhos do próprio treino antes de aceitar o modelo.

## Limiar e orçamento de alertas

A nota não vem com um corte. Em vez de procurar o número mágico, pergunte à equipe: **quantos avisos por dia vocês conseguem olhar?** Esse é o **orçamento**. Depois, ache o corte que cabe nele, num período **comum**:

```py
dias, por_dia = 30, 1440  # uma leitura por minuto
calmo = np.abs(
    rng.standard_t(5, dias * por_dia)
)  # notas de um mês sem incidentes (cauda pesada)
print("com o corte de livro, |z| > 3:", round((calmo > 3).sum() / dias), "alertas por dia")
for orc in (20, 5, 1):
    corte = np.quantile(calmo, 1 - orc / por_dia)
    print(f"orçamento de {orc:2} por dia -> corte {corte:.1f}")
```

```text
com o corte de livro, |z| > 3: 41 alertas por dia
orçamento de 20 por dia -> corte 3.6
orçamento de  5 por dia -> corte 5.1
orçamento de  1 por dia -> corte 7.1
```

O “3” dos livros daria 41 avisos por dia, porque estas notas têm mais extremos do que um sino. Com um orçamento de 5, o corte sobe para 5,1. O número saiu da **rotina da equipe**, e não de um livro.

Separe também por **gravidade**. Uma queda total acorda alguém. Um desvio pequeno vira uma linha no relatório da manhã.

## Precisão dos alertas e tempo até detecção

Contar por minuto engana. Uma queda de 30 minutos pega em 1 minuto **foi pega**, e gera um aviso, não trinta. Junte os minutos vizinhos em **incidentes** e responda a três perguntas: quantos avisos prestavam, quantos incidentes foram vistos, e **quanto demorou**.

```py
n = 14 * por_dia
z = rng.standard_t(5, n)
inicio = np.arange(20) * 1000 + 300
dur = 30  # vinte incidentes de meia hora
for i, forca in zip(inicio, rng.uniform(2, 8, 20)):
    z[i : i + dur] += forca  # uns fortes, outros fracos

def medir(alerta):
    a = np.flatnonzero(alerta)
    grupos = np.split(a, np.flatnonzero(np.diff(a) > 10) + 1)  # junta avisos a menos de 10 min
    certo = [any(i <= g[-1] and g[0] < i + dur for i in inicio) for g in grupos]
    atraso = [
        a[(a >= i) & (a < i + dur)][0] - i for i in inicio if ((a >= i) & (a < i + dur)).any()
    ]
    return len(grupos), np.mean(certo), len(atraso), np.median(atraso), np.max(atraso)

seguidas = (
    lambda m, k: np.convolve(m, np.ones(k), "full")[:n] >= k
)  # k leituras seguidas acima do corte
for nome, al in (
    ("corte 3", z > 3),
    ("corte 6", z > 6),
    ("corte 3, duas seguidas", seguidas(z > 3, 2)),
    ("corte 3, três seguidas", seguidas(z > 3, 3)),
):
    q, p, v, med, mx = medir(al)
    print(
        f"{nome:22} avisos {q:3} | úteis {p:4.0%} | vistos {v:2}/20 | atraso mediano {med:.0f} min, pior {mx:.0f}"
    )
```

```text
corte 3                avisos 286 | úteis   8% | vistos 20/20 | atraso mediano 0 min, pior 7
corte 6                avisos  37 | úteis  51% | vistos 16/20 | atraso mediano 2 min, pior 29
corte 3, duas seguidas avisos  24 | úteis  83% | vistos 18/20 | atraso mediano 1 min, pior 16
corte 3, três seguidas avisos  16 | úteis 100% | vistos 16/20 | atraso mediano 2 min, pior 28
```

O corte 3 vê tudo e late para tudo: só 8% dos avisos prestam. **Subir o corte** para 6 perde quatro incidentes, e metade dos avisos continua à toa. **Pedir duas leituras seguidas** corta de 286 para 24 avisos, perde só dois incidentes e custa cerca de um minuto. Ruído raramente se repete no minuto seguinte. Problema, sim.

Guarde a resposta de quem atendeu: “útil” ou “não era nada”. É o único jeito de saber a precisão de verdade, e com o tempo vira **rótulo** para um [modelo supervisionado](/conceitos/laboratorio-de-classificacao).

> [!sim] Faça uma faxina por mês
>
> Liste os alertas que ninguém abriu. Cada um deve ser consertado, virar relatório ou ser **apagado**. Alerta ignorado ensina a ignorar os outros.

> [!nao] Medir com acurácia
>
> Se 99,9% dos minutos são normais, um detector desligado acerta 99,9%. Conte avisos úteis e incidentes vistos, como em [precision e recall](/conceitos/matriz-de-confusao-precisao-e-recall).

> [!atencao] O silêncio também é uma medida
>
> Um detector que não avisa há três semanas está ótimo ou está quebrado? Injete uma anomalia de mentira por semana, num horário combinado. Se ninguém for avisado, você descobriu a pane antes do ladrão.
