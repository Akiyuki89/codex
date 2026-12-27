> [!definicao]
>
> A equipe revisa **20 casos por dia**. O modelo dá uma nota de risco a cada um. Nesta prática, você compara duas políticas: revisar sempre os **20 de maior nota** ou todos **acima de um corte**, em dias calmos e em dias cheios.

> [!analogia] A van de vinte lugares
>
> A van leva 20 pessoas para o hospital da cidade vizinha. Regra um: “vão os 20 **mais graves**”. Em dia calmo, leva gente com dor de dedo. Regra dois: “vai todo mundo **com febre acima de 39**”. Em dia de surto, aparecem 60, e 40 ficam na calçada. O motorista esperto usa as **duas**.

```animacao
van-de-vinte-lugares-ml
```

## O desafio

Escolha quem revisar quando cabem 20 casos por dia. Compare top 20 e limiar fixo em dias de volumes diferentes.

## 1. Sessenta dias de casos

O volume varia de 40 a 600 casos por dia, e em alguns dias há **mais fraude** que o normal. Notas honestas, para simplificar:

```py vinte.py
import numpy as np, pandas as pd

rng = np.random.default_rng(25)
VAGAS = 20
linhas = []
for dia in range(120):
    volume = int(rng.choice([40, 150, 600], p=[0.3, 0.5, 0.2]))
    ruim = rng.random() < 0.15  # dia de ataque
    p = 1 / (1 + np.exp(-rng.normal(-1.9 if ruim else -3.2, 1.3, volume)))
    linhas.append(
        pd.DataFrame(
            {
                "dia": dia,
                "volume": volume,
                "nota": p,
                "fraude": (rng.random(volume) < p).astype(int),
            }
        )
    )
d = pd.concat(linhas, ignore_index=True)
valid, teste = d[d["dia"] < 60], d[d["dia"] >= 60]  # escolher em 60 dias, medir nos outros 60
print("casos:", len(d), "| fraudes:", d["fraude"].mean().round(3))
print(
    teste.groupby("volume")
    .agg(
        dias=("dia", "nunique"),
        fraudes_por_dia=("fraude", lambda s: s.sum() / teste.loc[s.index, "dia"].nunique()),
    )
    .round(1)
)
```

```text
casos: 23720 | fraudes: 0.099
        dias  fraudes_por_dia
volume                       
40        19              2.8
150       26             12.9
600       15             66.8
```

## 2. As políticas

Para ser justo, o corte é escolhido na validação de modo a dar, **em média**, 20 casos por dia:

```py vinte.py
corte = valid["nota"].nlargest(VAGAS * 60).min()
print("corte que dá 20 por dia, em média:", corte.round(3))

def top(x, k=VAGAS):
    return x["nota"].rank(ascending=False, method="first") <= k

politicas = {
    "top 20": lambda x: top(x),
    "limiar": lambda x: x["nota"] >= corte,
    "limiar + teto": lambda x: top(x) & (x["nota"] >= corte),
}

def simular(politica, dados):
    r = []
    for dia, x in dados.groupby("dia"):
        marcado = politica(x)
        feito = marcado & top(
            x.assign(nota=rng.random(len(x)) * marcado)
        )  # passou de 20? atende 20 quaisquer dos marcados
        r.append(
            {
                "volume": x["volume"].iloc[0],
                "marcados": marcado.sum(),
                "revisados": feito.sum(),
                "achadas": (feito & (x["fraude"] == 1)).sum(),
                "fraudes": x["fraude"].sum(),
            }
        )
    return pd.DataFrame(r)
```

```text
corte que dá 20 por dia, em média: 0.205
```

Repare numa regra realista: quando o limiar marca 60, a equipe atende **20 por ordem de chegada**. Um corte sozinho não diz quem vem primeiro.

## 3. Dia calmo, dia cheio

```py vinte.py
for nome, f in politicas.items():
    r = simular(f, teste)
    g = r.groupby("volume").sum()
    g["precisão"] = (g["achadas"] / g["revisados"]).round(2)
    g["recall"] = (g["achadas"] / g["fraudes"]).round(2)
    g["marcados por dia"] = r.groupby("volume")["marcados"].mean().round(1)
    print(
        f"\n{nome}: revisou {r['revisados'].sum()}, achou {r['achadas'].sum()} de {r['fraudes'].sum()}"
    )
    print(g[["marcados por dia", "revisados", "achadas", "precisão", "recall"]].to_string())
```

```text

top 20: revisou 1200, achou 372 de 1391
        marcados por dia  revisados  achadas  precisão  recall
volume                                                        
40                  20.0        380       44      0.12    0.83
150                 20.0        520      161      0.31    0.48
600                 20.0        300      167      0.56    0.17

limiar: revisou 737, achou 260 de 1391
        marcados por dia  revisados  achadas  precisão  recall
volume                                                        
40                   4.2         79       25      0.32    0.47
150                 17.1        358      120      0.34    0.36
600                 97.4        300      115      0.38    0.11

limiar + teto: revisou 737, achou 323 de 1391
        marcados por dia  revisados  achadas  precisão  recall
volume                                                        
40                   4.2         79       25      0.32    0.47
150                 13.8        358      131      0.37    0.39
600                 20.0        300      167      0.56    0.17
```

Compare os extremos:

- **Dia de 40 casos:** o top 20 revisa **metade** do movimento, e 88% das revisões são à toa. O limiar só chama 4 pessoas.
- **Dia de 600 casos:** o limiar marca **97** para 20 vagas. Atendendo por ordem de chegada, acha 115. O top 20, que olha a nota, acha 167 com o mesmo trabalho.
- **Limiar + teto** tem o melhor de cada dia em precisão. E achou **menos** que o top 20 no total, porque nos dias calmos deixou vagas vazias.

## 4. Quanto vale o tempo que sobra?

Em dia calmo, o top 20 manda revisar casos de risco baixo. Vale a pena? Depende do preço. Suponha R$ 15 por revisão e R$ 200 por fraude achada:

```py vinte.py
for nome, f in politicas.items():
    r = simular(f, teste)
    print(
        f"{nome:14} saldo em 60 dias: R$ {200 * r['achadas'].sum() - 15 * r['revisados'].sum():,.0f}"
    )
politicas["teto + corte do preço"] = lambda x: top(x) & (x["nota"] >= 15 / 200)
r = simular(politicas["teto + corte do preço"], teste)
print(
    f"\nvale revisar a partir de nota {15 / 200}: revisou {r['revisados'].sum()}, saldo R$ {200 * r['achadas'].sum() - 15 * r['revisados'].sum():,.0f}"
)
```

```text
top 20         saldo em 60 dias: R$ 56,400
limiar         saldo em 60 dias: R$ 41,945
limiar + teto  saldo em 60 dias: R$ 53,545

vale revisar a partir de nota 0.075: revisou 1068, saldo R$ 57,780
```

O corte de 0,205 foi escolhido para **encher a agenda** em média, e não pelo dinheiro. Uma revisão se paga quando a chance de fraude passa de 15 ÷ 200 = 0,075. Com esse corte e o teto de 20, a equipe revisa menos que no top 20 e fica com o maior saldo.

## O que concluir

- Quando a equipe é pequena e o dia é cheio, **a ordem importa mais que o corte**. O limiar sozinho desperdiçou a nota.
- Quando o dia é calmo, o top 20 gasta trabalho com casos quase sem risco.
- A melhor política junta os dois: **ordene, corte pelo preço e pare no teto**.
- Nos dias de 600 casos, nem a melhor política achou mais que 17% das fraudes. Nenhum modelo resolve isso: faltam pessoas. É um número para levar a quem decide a contratação.

## Limitação

As notas são perfeitas: um 0,3 é mesmo 30% de chance. Com um modelo descalibrado, o corte em reais fica torto, e o top 20 não. Também supusemos que caso não revisado hoje **se perde**. Se ele puder esperar até amanhã, a fila dos dias cheios escoa nos dias calmos, e a conta muda. E são só 60 dias de teste, poucos deles de volume 600.

## Vá além

1. Deixe os casos não revisados voltarem no dia seguinte. Qual política ganha?
2. Troque 20 vagas por 40. A partir de quantas a equipe extra deixa de se pagar?
3. Reserve 2 das 20 vagas para casos **sorteados**. Para que isso serviria daqui a um mês?

> [!atencao] As vagas sorteadas ensinam o modelo
>
> Se você só revisa quem o modelo aponta, só aprende sobre quem ele aponta. A fraude de um tipo novo recebe nota baixa, ninguém olha, e ela nunca vira exemplo. Uma ou duas vagas ao acaso mantêm a janela aberta. O assunto continua em [rotulagem de dados](/conceitos/rotulagem-de-dados).
