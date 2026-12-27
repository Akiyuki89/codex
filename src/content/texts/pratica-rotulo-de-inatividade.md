> [!definicao]
>
> Nesta prática, você define o **rótulo de inatividade**: a conta ficou sem usar o sistema nos **14 dias após o corte**? E exclui os exemplos cujo futuro **ainda não terminou**.

> [!analogia] O bolo no forno
>
> A receita pede 40 minutos. Com 10, você abre e decreta: “não cresceu, deu errado”. O bolo não falhou. **Você olhou cedo demais.** Para julgar, espere o tempo inteiro. Se a festa é agora, a resposta honesta é “ainda não sei”.

```animacao
bolo-no-forno-ml
```

## O desafio

Defina inatividade nos 14 dias após o corte. Exclua exemplos cujo período futuro ainda não terminou e conte quantos perdeu.

## 1. Um histórico de uso

São 400 contas. Cada uma usa o sistema no seu ritmo, e parte delas para em algum momento. Os dados terminam em 1º de junho, à meia-noite:

```py rotulo.py
import numpy as np, pandas as pd

rng = np.random.default_rng(17)
INICIO, FIM = pd.Timestamp("2026-01-01"), pd.Timestamp("2026-06-01")  # FIM não entra
dias = (FIM - INICIO).days

linhas = []
for conta in range(400):
    ritmo = rng.uniform(0.1, 0.9)  # chance de usar em cada dia
    parou = rng.integers(20, dias) if rng.random() < 0.35 else dias
    usou = np.flatnonzero(rng.random(parou) < ritmo)
    linhas += [(conta, INICIO + pd.Timedelta(days=int(d))) for d in usou]
uso = pd.DataFrame(linhas, columns=["conta", "dia"])
print(
    len(uso),
    "dias de uso |",
    uso["conta"].nunique(),
    "contas | último dia:",
    uso["dia"].max().date(),
)
```

```text
25816 dias de uso | 400 contas | último dia: 2026-05-31
```

## 2. O rótulo, com três respostas possíveis

O corte é à meia-noite do **começo** do dia. O dia do corte já faz parte do futuro.

```py rotulo.py
HORIZONTE = pd.Timedelta(days=14)

def rotular(corte):
    passado = uso[(uso["dia"] >= corte - pd.Timedelta(days=30)) & (uso["dia"] < corte)]
    futuro = uso[(uso["dia"] >= corte) & (uso["dia"] < corte + HORIZONTE)]
    elegiveis = passado["conta"].unique()              # usou nos 30 dias antes
    t = pd.DataFrame({"conta": elegiveis, "corte": corte})
    t["inativa"] = ~t["conta"].isin(futuro["conta"])
    t["futuro_completo"] = corte + HORIZONTE <= FIM
    return t

cortes = pd.date_range("2026-02-02", FIM - pd.Timedelta(days=1), freq="4D")   # a cada 4 dias
exemplos = pd.concat([rotular(c) for c in cortes], ignore_index=True)
print(len(cortes), "cortes, de", cortes[0].date(), "a", cortes[-1].date())
print(len(exemplos), "exemplos")
```

```text
30 cortes, de 2026-02-02 a 2026-05-29
10686 exemplos
```

A elegibilidade usa só o **passado**. Contas que já estavam paradas há 30 dias não entram.

## 3. Contar o que se perde

```py rotulo.py
contagem = exemplos.groupby("corte").agg(exemplos=("conta", "size"),
                                         taxa=("inativa", "mean"),
                                         completo=("futuro_completo", "first"))
contagem["taxa"] = contagem["taxa"].round(3)
print(contagem.tail(6))

validos = exemplos[exemplos["futuro_completo"]]
perdidos = len(exemplos) - len(validos)
print(f"\nexcluídos: {perdidos} de {len(exemplos)} ({perdidos / len(exemplos):.1%})")
```

```text
            exemplos   taxa  completo
corte                                
2026-05-09       318  0.104      True
2026-05-13       314  0.108      True
2026-05-17       311  0.096      True
2026-05-21       309  0.110     False
2026-05-25       306  0.144     False
2026-05-29       302  0.295     False

excluídos: 917 de 10686 (8.6%)
```

Olhe a coluna `taxa` de cima para baixo. Com o futuro completo, ela fica perto de 10%. Quando o futuro encolhe, ela **dispara**: no último corte, com só 3 dias pela frente, quase triplica. Ninguém parou de repente. Bastou não usar por poucos dias para ser chamado de inativo.

## 4. O estrago, medido

```py rotulo.py
print("taxa só com futuro completo:", round(validos["inativa"].mean(), 3))
print("taxa com todos:             ", round(exemplos["inativa"].mean(), 3))

c = pd.Timestamp("2026-05-04")  # um corte completo
t = rotular(c)
for d in (1, 3, 7, 14):
    curto = uso[(uso["dia"] >= c) & (uso["dia"] < c + pd.Timedelta(days=d))]
    print(
        f"olhando {d:>2} dias depois do corte: {(~t['conta'].isin(curto['conta'])).mean():.0%} parecem inativas"
    )
```

```text
taxa só com futuro completo: 0.092
taxa com todos:              0.099
olhando  1 dias depois do corte: 53% parecem inativas
olhando  3 dias depois do corte: 28% parecem inativas
olhando  7 dias depois do corte: 13% parecem inativas
olhando 14 dias depois do corte: 9% parecem inativas
```

## 5. Testes do limite

```py rotulo.py
def teste(dias_de_uso, corte="2026-03-02"):
    global uso
    guardado, uso = uso, pd.DataFrame({"conta": 1, "dia": pd.to_datetime(dias_de_uso)})
    r = bool(rotular(pd.Timestamp(corte))["inativa"].iloc[0])
    uso = guardado
    return r

assert teste(["2026-02-20", "2026-03-02"]) is False   # usou no dia do corte: é futuro
assert teste(["2026-02-20", "2026-03-15"]) is False   # 14º dia: ainda conta
assert teste(["2026-02-20", "2026-03-16"]) is True    # 15º dia: tarde demais
print("os três limites estão certos")
```

```text
os três limites estão certos
```

## O que concluir

- A definição cabe numa frase: **elegível** é quem usou nos 30 dias antes, e **inativa** é quem não usou em nenhum dos 14 dias a partir do corte.
- Os cortes sem 14 dias de futuro foram excluídos e **contados**. Se a parte perdida fosse grande, valeria encurtar o horizonte ou esperar.
- Sem a exclusão, o modelo aprenderia que as contas do fim de maio são muito mais inativas. É um erro do calendário, e não dos clientes.

## Limitação

Usamos o dia do evento e ignoramos o [atraso da chegada](/conceitos/tempo-do-evento-e-da-ingestao). Com atrasos, o último corte válido precisaria recuar mais alguns dias. Quatorze dias também não servem para todo mundo: uma conta que entra uma vez por mês seria “inativa” quase sempre, sem nunca ter ido embora.

## Vá além

1. Mude o horizonte para 7 e para 28 dias. Quantos exemplos se perdem em cada um?
2. Defina a inatividade pelo ritmo da própria conta, como “três vezes o intervalo normal dela”.
3. Junte com os atributos da [prática anterior](/conceitos/pratica-uma-linha-por-conta-e-corte) e você terá um dataset pronto para treinar.

> [!atencao] Mostre a regra a quem vai agir
>
> Leve dez contas rotuladas à equipe de atendimento e pergunte: “estas pararam mesmo?”. Se ela rir de três, o rótulo está errado, e nenhum algoritmo vai consertar. Dez exemplos e meia hora de conversa valem por semanas de ajuste.
