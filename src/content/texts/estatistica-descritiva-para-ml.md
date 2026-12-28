> [!definicao]
>
> **Descrever** é trocar milhares de valores por poucos números que contem a história. Dois são obrigatórios: onde fica o **centro** e o quanto os valores **se espalham**.

> [!analogia] O milionário no elevador
>
> Cinco pessoas sobem, e cada uma ganha perto de 3 mil por mês. Entra um milionário. A **média** de salário do elevador dispara, e parece que todos ficaram ricos. A **mediana**, quem está no meio da fila, continua em 3 mil. Ninguém mudou de vida.

```animacao
milionario-no-elevador-ml
```

## Média, mediana, moda e quantis

```py
import numpy as np
from collections import Counter

salarios = [2800, 3000, 3000, 3200, 3500]
com_ele = salarios + [1_000_000]
for nome, s in (("antes", salarios), ("depois", com_ele)):
    print(f"{nome:<7} média {np.mean(s):>9.0f} | mediana {np.median(s):.0f}")
print("moda:", Counter(salarios).most_common(1))
```

```text
antes   média      3100 | mediana 3000
depois  média    169250 | mediana 3100
moda: [(3000, 2)]
```

- **Média**: some e divida. Usa todos os valores e sofre com os extremos.
- **Mediana**: ordene e pegue o do **meio**.
- **Moda**: o que mais se repete. É a única que serve para categorias, como “o canal mais usado”.

Um **quantil** generaliza a mediana. O quantil 0,9 é o valor que deixa 90% dos casos **para baixo**. Em porcentagem, chama-se [percentil](/conceitos/percentis-de-latencia).

| Pergunta | Use |
| --- | --- |
| Quanto vou gastar no total? | Média, porque média × quantidade = total |
| Como é um caso típico? | Mediana |
| Como é a vida de quem espera mais? | Percentil 95 ou 99 |

## Amplitude interquartil e desvio padrão

Dois times têm a mesma média de gols. Um faz 2 em todo jogo. O outro faz 0, 0, 6. O **espalhamento** conta a diferença.

- **Desvio padrão**: a distância típica até a média, na mesma unidade do dado.
- **Amplitude interquartil** (IQR): o quantil 0,75 menos o 0,25. É a largura da metade central e ignora as pontas.

```py
rng = np.random.default_rng(0)
espera = rng.normal(100, 10, 1000)
suja = np.append(espera, [50_000, 60_000])        # duas medidas absurdas
for nome, v in (("limpa", espera), ("suja", suja)):
    q1, q3 = np.quantile(v, [0.25, 0.75])
    print(f"{nome}: desvio {v.std():>7.1f} | IQR {q3 - q1:.1f}")
```

```text
limpa: desvio     9.8 | IQR 13.1
suja: desvio  2460.5 | IQR 13.1
```

Duas medidas em mil destruíram o desvio padrão. O IQR nem piscou. Quando há sujeira, prefira o par **mediana e IQR**.

Uma regra comum chama de **valor extremo** o que passa de uma vez e meia o IQR além da caixa. Trate como convite para olhar, e não como ordem para apagar.

## Pearson, Spearman e relações não lineares

A **correlação** vai de −1 a 1 e diz o quanto duas colunas andam juntas.

- **Pearson**: o quanto os pontos ficam perto de uma **linha reta**.
- **Spearman**: troca os valores pela **posição** na fila (1º, 2º, 3º…) e mede de novo. Enxerga qualquer relação que só sobe ou só desce, mesmo curva.

```py
from scipy.stats import pearsonr, spearmanr

x = np.linspace(-3, 3, 61)
casos = {
    "reta":             2 * x + 1,
    "curva que só sobe": np.exp(2 * x),
    "parábola":         x ** 2,
}
for nome, y in casos.items():
    print(f"{nome:<19} Pearson {pearsonr(x, y)[0]:5.2f} | Spearman {spearmanr(x, y)[0]:5.2f}")
```

```text
reta                Pearson  1.00 | Spearman  1.00
curva que só sobe   Pearson  0.64 | Spearman  1.00
parábola            Pearson  0.00 | Spearman  0.02
```

Na parábola, y é **totalmente** determinado por x, e as duas correlações ficam em zero ou coladas nele. O lado que desce cancela o que sobe. Nenhum número substitui o gráfico.

Um ponto só também engana:

```py
x = rng.normal(size=200)
y = rng.normal(size=200)  # sem relação nenhuma
print("sem relação:     ", round(pearsonr(x, y)[0], 2))
x2, y2 = np.append(x, 20), np.append(y, 20)
print(
    "com 1 ponto longe:",
    round(pearsonr(x2, y2)[0], 2),
    "| Spearman:",
    round(spearmanr(x2, y2)[0], 2),
)
```

```text
sem relação:      0.13
com 1 ponto longe: 0.7 | Spearman: 0.16
```

> [!sim] Mostre o trio
>
> Centro, espalhamento e **quantidade** de casos. “Mediana de 148 ms, IQR de 100, em 4.960 pedidos” diz muito mais que “média de 170”.

> [!nao] Ler correlação como causa
>
> A venda de sorvete e a de ventilador sobem juntas. Nenhuma causa a outra: é o verão. O assunto tem um módulo inteiro em [inferência causal](/conceitos/inferencia-causal).

> [!atencao] O total pode inverter a história
>
> Um atendente pode ser melhor que outro nos casos fáceis **e** nos difíceis, e parecer pior no total. Basta que ele pegue mais casos difíceis. Isso se chama *paradoxo de Simpson*. Antes de comparar médias, veja se os grupos têm a mesma mistura.
