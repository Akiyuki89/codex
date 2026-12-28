> [!definicao]
>
> Um **intervalo de previsão** é uma faixa em que o próximo valor deve cair com uma **chance combinada**, como 90%. Ele tem duas notas: a **cobertura** (quantas vezes acertou) e a **largura** (quanto é útil).

> [!analogia] A entrega entre 14h e 16h
>
> A loja que diz “chega às **14h37**” vai errar. A que diz “chega **entre hoje e sexta**” vai acertar, e não ajuda em nada. A boa diz “entre **14h e 16h**”, e cumpre 9 em cada 10. Ela não inventou a faixa: olhou as entregas passadas e mediu **quanto costumava errar**.

```animacao
entrega-entre-14-e-16-ml
```

## Confiança da média e previsão individual

São duas perguntas parecidas, com respostas muito diferentes:

- “Quanto demora, **em média**, uma entrega de 10 km?” → intervalo de **confiança**. Com muitos dados, ele fica fininho.
- “Quanto vai demorar **a sua**?” → intervalo de **previsão**. A sua pode pegar chuva. Ter mais dados quase não o estreita.

```py
import numpy as np
import statsmodels.api as sm

rng = np.random.default_rng(26)

def entregas(n):
    km = rng.uniform(1, 20, n)
    return km, 10 + 3 * km + rng.normal(0, 8, n)

for n in (50, 5000):
    km, t = entregas(n)
    r = (
        sm.OLS(t, sm.add_constant(km))
        .fit()
        .get_prediction([[1, 10]])
        .summary_frame(alpha=0.10)
        .iloc[0]
    )
    print(
        f"{n:4} entregas: a média fica entre {r['mean_ci_lower']:.1f} e {r['mean_ci_upper']:.1f} | a sua, entre {r['obs_ci_lower']:.1f} e {r['obs_ci_upper']:.1f}"
    )
```

```text
  50 entregas: a média fica entre 39.7 e 43.1 | a sua, entre 29.3 e 53.4
5000 entregas: a média fica entre 39.8 e 40.2 | a sua, entre 27.0 e 53.1
```

Com cem vezes mais dados, a faixa da média quase sumiu, e a da **sua** entrega continua com uns 26 minutos. Confundir as duas é o erro clássico: prometer ao cliente a faixa da média.

Essa conta pronta supõe erros em forma de sino e do mesmo tamanho em toda parte. Muitas vezes, não é assim.

## Quantis e cobertura empírica

Outra saída: preveja o **percentil 5** e o **percentil 95**. Entre os dois, devem cair 90% dos casos. **Cobertura empírica** é conferir quantos caíram:

```py
from sklearn.ensemble import HistGradientBoostingRegressor

def reais(n):  # quanto mais longe, mais variado
    km = rng.uniform(1, 20, n)
    return km[:, None], 10 + 3 * km + rng.exponential(0.5 + 0.8 * km)

(Xa, ya), (Xc, yc), (Xt, yt) = reais(600), reais(600), reais(20000)

q = {
    a: HistGradientBoostingRegressor(
        loss="quantile", quantile=a, max_iter=200, random_state=0
    ).fit(Xa, ya)
    for a in (0.05, 0.95)
}

def relato(nome, lo, hi, y):
    print(
        f"{nome:28} cobertura {((y >= lo) & (y <= hi)).mean():.1%} | largura média {(hi - lo).mean():.1f} min"
    )

relato("quantis, no treino", q[0.05].predict(Xa), q[0.95].predict(Xa), ya)
relato("quantis, em casos novos", q[0.05].predict(Xt), q[0.95].predict(Xt), yt)
```

```text
quantis, no treino           cobertura 86.3% | largura média 21.8 min
quantis, em casos novos      cobertura 77.9% | largura média 21.6 min
```

A promessa era 90%. Em casos novos, deu **78%**. O modelo decorou um pouco, e as bordas saíram apertadas. A cobertura medida no próprio treino parecia melhor do que era. O intervalo tem a forma certa, mais largo onde o caminho é longo, e falta **garantia**.

## Predição conformal, permutabilidade e largura

A **predição conformal** faz o que a loja faz: olha quanto errou em entregas **recentes**, que o modelo não viu no treino, e usa isso como folga.

A receita mais simples, com qualquer modelo:

1. Treine o modelo num conjunto.
2. Em outro, a **calibração**, calcule os erros sem sinal: 2, 5, 1, 9…
3. Ordene e pegue o erro que **90%** não ultrapassam. É a folga.
4. Daqui em diante, responda previsão ± folga.

```py
m = HistGradientBoostingRegressor(max_iter=80, random_state=0).fit(Xa, ya)
erros = np.sort(np.abs(yc - m.predict(Xc)))
k = int(np.ceil((len(erros) + 1) * 0.90))  # o +1 conta o caso novo na fila
folga = erros[k - 1]
print(f"folga: ± {folga:.1f} min (o {k}º de {len(erros)} erros)")
p = m.predict(Xt)
relato("conformal", p - folga, p + folga, yt)
```

```text
folga: ± 14.6 min (o 541º de 600 erros)
conformal                    cobertura 89.1% | largura média 29.2 min
```

Por que funciona? Se o caso novo é **do mesmo tipo** que os da calibração, o erro dele pode cair em qualquer lugar da fila com a mesma chance. Então, tem 90% de chance de cair até a posição 90%. A condição se chama **permutabilidade**: embaralhar os casos, o novo inclusive, não mudaria nada. Se o mundo mudou desde a calibração, ela quebra.

E repare no que a garantia **não** diz. Ela é uma **média** sobre todos os casos:

```py
for nome, f in {"perto (até 5 km)": Xt[:, 0] < 5, "longe (mais de 15 km)": Xt[:, 0] > 15}.items():
    relato(nome, p[f] - folga, p[f] + folga, yt[f])
```

```text
perto (até 5 km)             cobertura 99.7% | largura média 29.2 min
longe (mais de 15 km)        cobertura 77.9% | largura média 29.2 min
```

A mesma folga para todos sobra perto e falta longe. O conserto junta as duas ideias: use os quantis, que já se alargam onde é preciso, e ajuste os dois com a folga conformal. É o **CQR**, *conformalized quantile regression*:

```py
sobra = np.sort(
    np.maximum(q[0.05].predict(Xc) - yc, yc - q[0.95].predict(Xc))
)  # quanto passou da borda
f = sobra[k - 1]
lo, hi = q[0.05].predict(Xt) - f, q[0.95].predict(Xt) + f
relato("CQR, geral", lo, hi, yt)
for nome, s in {"  perto": Xt[:, 0] < 5, "  longe": Xt[:, 0] > 15}.items():
    relato(nome, lo[s], hi[s], yt[s])
```

```text
CQR, geral                   cobertura 89.7% | largura média 24.6 min
  perto                      cobertura 93.6% | largura média 10.2 min
  longe                      cobertura 87.9% | largura média 37.6 min
```

> [!sim] Informe cobertura e largura juntas
>
> “92% de cobertura” com faixa de zero a infinito é fácil. Entre dois métodos com a mesma cobertura, ganha o mais **estreito**.

> [!nao] Calibrar com os dados do treino
>
> Ali os erros são pequenos demais, e a folga também. É o defeito que vimos nos quantis. A calibração precisa de casos que o modelo nunca viu.

> [!atencao] Confira toda semana
>
> No ar, a cobertura é um ótimo alarme. Prometeu 90% e a última semana deu 78%? Alguma coisa mudou, e você descobriu antes de olhar qualquer gráfico de [drift](/conceitos/drift-e-observabilidade-de-modelos).
