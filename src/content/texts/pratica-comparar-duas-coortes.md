> [!definicao]
>
> Uma **coorte** é um grupo de pessoas que **começaram juntas**, como “quem entrou em março”. Nesta prática, você estima um **intervalo** para a diferença de taxa de retorno entre duas coortes, sorteando **por usuário**.

> [!analogia] Sortear famílias, e não pessoas
>
> Você quer saber o que a cidade acha da comida apimentada. Entrevistar 5 pessoas de **uma mesma casa** não dá 5 opiniões: todas cresceram com o mesmo tempero. Para saber o quanto a pesquisa pode variar, sorteie **casas** e leve a família inteira de cada uma.

```animacao
sortear-familias-ml
```

## O desafio

Estime um intervalo para a diferença de taxas de retorno entre duas coortes. Reamostre por usuário, preservando seus eventos.

Cada **evento** é uma visita. A pergunta é se a pessoa **voltou no dia seguinte**. A taxa é visitas com retorno ÷ total de visitas.

## 1. Os dados

Cada usuário tem o seu próprio jeito: uns voltam quase sempre, outros quase nunca. E alguns têm muito mais visitas:

```py coortes.py
import numpy as np, pandas as pd

rng = np.random.default_rng(21)

def coorte(nome, usuarios, media):
    jeito = rng.beta(media * 2, (1 - media) * 2, usuarios)   # a chance de cada pessoa
    visitas = rng.geometric(1 / 15, usuarios)                # de 1 a muitas
    linhas = [(nome, f"{nome}-{u}", int(rng.random() < jeito[u]))
              for u in range(usuarios) for _ in range(visitas[u])]
    return pd.DataFrame(linhas, columns=["coorte", "usuario", "voltou"])

eventos = pd.concat([coorte("mar", 150, 0.40), coorte("abr", 150, 0.45)])
print(eventos.groupby("coorte").agg(usuarios=("usuario", "nunique"),
                                    visitas=("voltou", "size"),
                                    taxa=("voltou", "mean")).round(3))
```

```text
        usuarios  visitas   taxa
coorte                          
abr          150     2479  0.449
mar          150     2292  0.385
```

A verdade, que normalmente ninguém sabe, é que a chance média subiu de 0,40 para 0,45.

## 2. O jeito errado, por evento

```py coortes.py
def taxa_dif(ret_a, tot_a, ret_m, tot_m):
    return ret_a / tot_a - ret_m / tot_m

ev = {c: g["voltou"].to_numpy() for c, g in eventos.groupby("coorte")}
observada = ev["abr"].mean() - ev["mar"].mean()

por_evento = [rng.choice(ev["abr"], len(ev["abr"])).mean()
              - rng.choice(ev["mar"], len(ev["mar"])).mean() for _ in range(4000)]
faixa = lambda d: np.quantile(d, [0.025, 0.975]).round(3)
print("diferença observada:", round(observada, 3))
print("por evento: ", faixa(por_evento))
```

```text
diferença observada: 0.064
por evento:  [0.037 0.091]
```

## 3. O jeito certo, por usuário

Para cada usuário, guardamos quantas visitas e quantos retornos. Sortear o usuário leva os dois números juntos:

```py coortes.py
pessoas = {c: g.groupby("usuario")["voltou"].agg(["sum", "size"]).to_numpy()
           for c, g in eventos.groupby("coorte")}

def sorteia(p):
    escolhidos = p[rng.integers(0, len(p), len(p))]        # usuários, com repetição
    retornos, visitas = escolhidos.sum(axis=0)
    return retornos, visitas

por_usuario = [taxa_dif(*sorteia(pessoas["abr"]), *sorteia(pessoas["mar"]))
               for _ in range(4000)]
print("por usuário:", faixa(por_usuario))
largura = lambda d: np.ptp(np.quantile(d, [0.025, 0.975]))
print("quantas vezes mais largo:", round(largura(por_usuario) / largura(por_evento), 1))
```

```text
por usuário: [-0.022  0.15 ]
quantas vezes mais largo: 3.2
```

## 4. Qual dos dois fala a verdade?

Como os dados são inventados, dá para conferir. Vamos criar 200 pares de coortes **sem nenhuma diferença** e contar quantas vezes cada método jura que há uma:

```py coortes.py
def resumo(usuarios=150, media=0.4):  # (retornos, visitas) por pessoa
    jeito = rng.beta(media * 2, (1 - media) * 2, usuarios)
    v = rng.geometric(1 / 15, usuarios)
    return np.column_stack([rng.binomial(v, jeito), v])

def acusa(a, m, por, vezes=400):
    if por == "usuario":
        sa = a[rng.integers(0, len(a), (vezes, len(a)))].sum(axis=1)
        sm = m[rng.integers(0, len(m), (vezes, len(m)))].sum(axis=1)
        d = sa[:, 0] / sa[:, 1] - sm[:, 0] / sm[:, 1]
    else:  # sortear eventos é uma binomial
        (ra, na), (rm, nm) = a.sum(axis=0), m.sum(axis=0)
        d = rng.binomial(na, ra / na, vezes) / na - rng.binomial(nm, rm / nm, vezes) / nm
    baixo, alto = np.quantile(d, [0.025, 0.975])
    return baixo > 0 or alto < 0  # o zero ficou de fora

pares = [(resumo(), resumo()) for _ in range(200)]
for por in ("evento", "usuario"):
    print(
        f"por {por:<8} alarme falso em {np.mean([acusa(a, m, por) for a, m in pares]):.0%} (o prometido é 5%)"
    )
```

```text
por evento   alarme falso em 56% (o prometido é 5%)
por usuario  alarme falso em 6% (o prometido é 5%)
```

## O que concluir

- Os dois métodos usam os mesmos dados e a mesma diferença observada. Só o **tamanho da dúvida** muda.
- O sorteio por evento acusa diferenças que não existem muito mais do que promete. O por usuário fica perto do combinado.
- A informação está no número de **pessoas**. Ter muitas visitas de cada uma ajuda pouco.
- O intervalo por usuário inclui o zero. Com 150 pessoas por coorte, estes dados **não bastam** para afirmar que houve mudança, embora ela exista.

## Limitação

A taxa por visita dá mais voz a quem visita muito. Se a pergunta for sobre a **pessoa típica**, calcule a taxa de cada uma e tire a média delas. Além disso, coortes de meses diferentes vivem épocas diferentes: um feriado pode explicar a diferença sem que o produto tenha mudado. O intervalo mede o acaso, e não essas causas.

## Vá além

1. Refaça com 1.500 usuários por coorte. O zero sai do intervalo?
2. Calcule a taxa média **por pessoa** e compare com a taxa por visita.
3. Em vez de usuário, sorteie por **empresa**, se os usuários da mesma empresa se influenciam.

> [!atencao] A unidade do sorteio é a unidade da decisão
>
> Pergunte: “o que é independente aqui?”. Se dois registros têm algo em comum, como a mesma pessoa, a mesma empresa ou o mesmo dia, eles vão juntos no sorteio. A mesma regra vale ao [separar treino e teste](/conceitos/treino-validacao-e-teste).
