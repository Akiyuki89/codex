> [!definicao]
>
> **Resíduo** é o real menos o previsto. **Analisar resíduos** é procurar **padrão** neles. Se o modelo aprendeu tudo o que dava, o que sobra parece acaso. Se sobrou padrão, sobrou lição.

> [!analogia] As goteiras no teto
>
> “Entram **3 litros** de água por chuva nesta casa.” E daí? O pedreiro não conserta uma média. Ele sobe com uma caneta e marca **onde** pinga. Todas as marcas perto da chaminé? Já sabe onde mexer. Marcas espalhadas por igual, uma gota em cada canto? Aí é o telhado inteiro, ou a chuva foi demais.

```animacao
goteiras-no-teto-ml
```

## Resíduo por faixa de previsão

Vamos prever minutos de atendimento. O modelo só recebe o tamanho da fila. Ele não sabe que clientes empresariais demoram mais nem que filas longas pesam em curva:

```py
import numpy as np, pandas as pd
from sklearn.linear_model import LinearRegression

rng = np.random.default_rng(26)
n = 6000
d = pd.DataFrame(
    {"fila": rng.uniform(0, 30, n), "empresa": rng.random(n) < 0.2, "novo": rng.random(n) < 0.5}
)
d["minutos"] = (
    5
    + 1.2 * d["fila"]
    + 0.03 * d["fila"] ** 2
    + np.where(d["empresa"], 12, 0)
    + rng.exponential(6, n)
    - 6
)
treino, valid = d[:3000].copy(), d[3000:].copy()
m = LinearRegression().fit(treino[["fila"]], treino["minutos"])
valid["prev"] = m.predict(valid[["fila"]])
valid["res"] = valid["minutos"] - valid["prev"]
print(f"MAE {valid['res'].abs().mean():.1f} | viés {valid['res'].mean():+.1f}")

faixa = pd.qcut(valid["prev"], 5)
print(valid.groupby(faixa, observed=True)["res"].agg(["mean", "median", "std"]).round(1))
```

```text
MAE 6.4 | viés +0.1
                  mean  median  std
prev                               
(3.105, 15.229]    1.8    -0.8  7.7
(15.229, 28.162]  -1.4    -4.1  7.7
(28.162, 40.848]  -1.5    -4.0  8.4
(40.848, 53.104]  -0.8    -3.3  7.9
(53.104, 65.574]   2.3    -0.2  7.9
```

O viés geral é quase zero. Por faixa, a **média** sobe, desce e sobe: positiva nas pontas, negativa no meio. É o **U** da [reta forçada numa curva](/conceitos/regressao-linear).

Agrupe sempre pela **previsão**, e não pelo valor real. Pelo real, mesmo um modelo perfeito parece errar para mais nos valores baixos e para menos nos altos, porque o acaso escolheu quem caiu em cada ponta.

## Erros extremos e assimetria

Na tabela, a mediana é bem **menor** que a média, em todas as faixas. Quer dizer que a maioria dos casos dura um pouco **menos** que o previsto, e alguns duram **muito mais**. Os resíduos são **assimétricos**.

```py
q = valid["res"].quantile([0.05, 0.25, 0.5, 0.75, 0.95]).round(1)
print("quantis do resíduo:", q.to_dict())
piores = valid.reindex(valid["res"].abs().sort_values(ascending=False).index).head(150)
print(
    "nos 150 piores: ",
    f"{piores['empresa'].mean():.0%} são empresas, {(piores['res'] > 0).mean():.0%} passaram do previsto",
)
print("na base inteira:", f"{valid['empresa'].mean():.0%} são empresas")
```

```text
quantis do resíduo: {0.05: -9.2, 0.25: -6.0, 0.5: -2.1, 0.75: 4.6, 0.95: 15.6}
nos 150 piores:  65% são empresas, 100% passaram do previsto
na base inteira: 19% são empresas
```

Duas pistas de ouro. Os piores erros são quase todos para o **mesmo lado**, e as empresas aparecem ali muito além da sua fatia. Leia alguns desses casos à mão: podem ser medição errada, um grupo esquecido ou só a cauda natural do problema.

## Viés por grupo e horizonte

```py
print(
    valid.groupby("empresa")["res"]
    .agg(casos="size", viés="mean", erro_absoluto=lambda s: s.abs().mean())
    .round(1)
)
print(valid.groupby("novo")["res"].agg(casos="size", viés="mean").round(1))
```

```text
         casos  viés  erro_absoluto
empresa                            
False     2432  -2.2            5.5
True       568   9.9            9.9
       casos  viés
novo              
False   1465   0.0
True    1535   0.2
```

Atendimento de empresa dura uns 10 minutos **a mais** que o previsto, e o dos outros, uns 2 **a menos**. No total, os dois se cancelam, e o viés geral dizia que estava tudo bem. Já “cliente novo” não mostra nada: a diferença é do tamanho do acaso.

Agora, dê a pista ao modelo e olhe de novo:

```py
def pistas(t):
    return np.column_stack([t["fila"], t["fila"] ** 2, t["empresa"]])

m2 = LinearRegression().fit(pistas(treino), treino["minutos"])
valid["res2"] = valid["minutos"] - m2.predict(pistas(valid))
print(f"MAE {valid['res'].abs().mean():.1f} → {valid['res2'].abs().mean():.1f}")
print(
    "viés por faixa:",
    valid.groupby(faixa, observed=True)["res2"].mean().round(1).tolist(),
    "| por empresa:",
    valid.groupby("empresa")["res2"].mean().round(1).tolist(),
)
```

```text
MAE 6.4 → 4.5
viés por faixa: [-0.2, -0.0, 0.3, 0.4, 0.3] | por empresa: [0.0, 0.6]
```

O padrão sumiu. O que sobra é acaso, e insistir ali é ensinar o modelo a decorar.

Em previsões no **tempo**, faça a mesma quebra por **horizonte**: erro para daqui a 1 hora, 6 horas, 24 horas. O erro costuma crescer com a distância, e uma média única promete para amanhã a qualidade de daqui a uma hora. Veja em [backtesting](/conceitos/backtesting).

| Padrão no resíduo | Suspeita |
| --- | --- |
| U ou arco | Falta uma curva |
| Leque | O erro cresce com o valor. Tente log ou Poisson |
| Um grupo todo de um lado | Falta uma pista, ou o grupo é pequeno no treino |
| Deriva com a data | O mundo mudou |

> [!sim] Mostre o viés por grupo no relatório
>
> Um viés de +10 num grupo e −2 no resto dá uma média perto de zero e dois problemas de verdade.

> [!nao] Apagar os casos extremos para melhorar a nota
>
> Só remova o que você provou ser **erro de registro**. O cliente que demorou três horas existe, e vai ligar de novo.

> [!atencao] Quebre até um limite
>
> Com cem fatias, alguma vai parecer péssima por sorte. Olhe quantos casos há em cada uma e confirme a suspeita num período novo antes de mexer no modelo.
