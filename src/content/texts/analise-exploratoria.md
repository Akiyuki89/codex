> [!definicao]
>
> A **análise exploratória** (*EDA*) é o passeio pelos dados **antes** de treinar. Você procura três coisas: como é o **alvo**, que valores são **estranhos** e onde **falta** dado.

> [!analogia] Visitar o apartamento
>
> No anúncio, tudo é lindo. Na visita, você abre a **torneira**, acende a **luz**, bate na parede, olha **atrás do armário**. Leva vinte minutos. Quem aluga pela foto descobre a infiltração em julho, com a mudança feita.

```animacao
visitar-o-apartamento-ml
```

## Os dados do exemplo

São chamados de um sistema, gerados com três problemas escondidos. Tente achá-los antes do texto.

```py explorar.py
import numpy as np, pandas as pd

rng = np.random.default_rng(6)
n = 6000
mes = rng.choice([1, 2, 3, 4, 5, 6], n, p=[.20, .20, .20, .02, .19, .19])
df = pd.DataFrame({
    "id": np.arange(n),
    "mes": mes,
    "conta": "c" + pd.Series((rng.pareto(1.2, n) * 5).astype(int) % 900).astype(str),
    "canal": rng.choice(["chat", "email", "Email"], n, p=[.5, .4, .1]),
    "horas": rng.lognormal(1.5, 0.8, n).round(1),
})
df.loc[rng.choice(n, 12, replace=False), "horas"] = 9999
df["urgente"] = rng.random(n) < np.where(df["mes"] >= 5, 0.16, 0.06)
print(df.head(4))
```

```text
   id  mes conta  canal  horas  urgente
0   0    3   c65   chat    4.2    False
1   1    2   c12  email    3.1    False
2   2    2    c0   chat    4.3    False
3   3    2    c1   chat   15.1    False
```

## Distribuição do alvo e prevalência

**Prevalência** é a fatia de casos positivos. É o primeiro número a olhar, porque define o baseline: com 10% de urgentes, dizer sempre “normal” acerta 90%.

```py explorar.py
print("prevalência geral:", round(df["urgente"].mean(), 3), "| positivos:", df["urgente"].sum())
print(df.groupby("mes")["urgente"].mean().round(3).to_dict())
```

```text
prevalência geral: 0.099 | positivos: 596
{1: 0.065, 2: 0.061, 3: 0.066, 4: 0.113, 5: 0.153, 6: 0.154}
```

A média esconde uma **mudança**: a partir de maio, a fatia de urgentes mais que dobrou. Houve uma pane? Trocaram a **definição** de urgente? Pergunte a alguém da operação antes de treinar. Se a regra mudou, os meses antigos ensinam outra coisa.

Se o alvo é um número, faça o [histograma](/conceitos/graficos-para-ml) dele.

## Cardinalidade, caudas e valores extremos

**Cardinalidade** é quantos valores **diferentes** existem numa coluna.

```py explorar.py
for c in ("id", "conta", "canal"):
    print(f"{c:<6} {df[c].nunique():>5} valores diferentes")
print(df["canal"].value_counts().to_dict())
```

```text
id      6000 valores diferentes
conta    210 valores diferentes
canal      3 valores diferentes
{'chat': 3026, 'email': 2384, 'Email': 590}
```

| O que se vê | O que quer dizer |
| --- | --- |
| Um valor por linha, como `id` | É um identificador. Não serve de atributo |
| Poucos valores, como `canal` | Categoria comum |
| Centenas, como `conta` | Categoria cheia: exige [outro tratamento](/conceitos/preparar-categorias-para-ml) |
| Um valor só | Coluna inútil |

E `Email` com maiúscula? É o mesmo canal, escrito de outro jeito.

**Cauda** é a parte dos valores raros. Numa cauda longa, poucos concentram quase tudo:

```py explorar.py
por_conta = df["conta"].value_counts()
print("10 maiores contas têm", f"{por_conta.head(10).sum() / n:.0%}", "dos chamados")
print("contas com um chamado só:", (por_conta == 1).sum(), "de", len(por_conta))
print(df["horas"].quantile([0.5, 0.95, 0.99, 1]).round(1).to_dict())
```

```text
10 maiores contas têm 73% dos chamados
contas com um chamado só: 93 de 210
{0.5: 4.5, 0.95: 17.1, 0.99: 31.0, 1.0: 9999.0}
```

Dois avisos. O modelo vai aprender, principalmente, o jeito das **dez maiores contas**. E o máximo de `horas` é 9999, um número redondo demais: alguém usou para dizer “não sei”.

> [!sim] Investigue antes de apagar
>
> Um valor extremo pode ser erro de digitação, um [código para ausente](/conceitos/valores-ausentes) ou o cliente mais importante. Só o primeiro se apaga.

## Cobertura por período e segmento

**Cobertura** pergunta: há dados suficientes em **cada pedaço** que o modelo vai atender?

```py explorar.py
print(pd.crosstab(df["mes"], df["canal"].str.lower(), margins=True, margins_name="total"))
```

```text
canal  chat  email  total
mes                      
1       579    613   1192
2       625    564   1189
3       609    598   1207
4        68     73    141
5       569    566   1135
6       576    560   1136
total  3026   2974   6000
```

Abril quase sumiu. Feriado não explica uma queda de quase 90%. Costuma ser uma falha de coleta. Se o modelo for avaliado em abril, a nota sairá de uma centena de casos.

Cruze o alvo com os segmentos também. Uma casa da tabela com 3 positivos não permite conclusão nenhuma sobre aquele grupo.

## Um roteiro de vinte minutos

- [ ] Quantas linhas, e qual é o [grão](/conceitos/grao-da-observacao)?
- [ ] Prevalência do alvo, no total e por mês
- [ ] Valores diferentes por coluna, e grafias repetidas
- [ ] Mínimo, mediana, p99 e máximo de cada número
- [ ] Ausentes por coluna e por grupo
- [ ] Linhas por mês e por segmento
- [ ] Dez linhas sorteadas, lidas uma a uma, por inteiro

A última é a que mais ensina e a mais pulada.

> [!nao] Explorar o conjunto de teste
>
> Se você olha o teste para ter ideias de atributos, ele deixa de ser surpresa. Separe primeiro e explore só o treino. Conferir contagens e tipos de tudo é aceitável.

> [!atencao] Anote as perguntas, não só os gráficos
>
> O produto da exploração é uma lista de **dúvidas para alguém responder**: “o que houve em abril?”, “quem mudou a urgência em maio?”. Essas respostas não estão nos dados. Estão nas pessoas que trabalham com eles.
