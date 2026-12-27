> [!definicao]
>
> Vamos simular o **tráfego de uma API** a cada 5 minutos, **plantar** picos e quedas, e comparar uma régua **sazonal** com o **Isolation Forest**, contando **incidentes**, com a mesma cota de alarmes falsos.

> [!analogia] A cantina no recreio
>
> Às 10h, a cantina tem oitenta crianças gritando, e está tudo bem. É o recreio. Às 10h40, oitenta crianças seriam um incêndio. E uma cantina **vazia** às 10h é ainda mais estranha, embora “vazia” seja o normal de quase o dia todo. A inspetora boa não conta crianças. Ela olha o **relógio** e conta crianças.

```animacao
cantina-no-recreio-ml
```

## O desafio

São seis semanas. Quatro servem para aprender, sem incidentes. Nas duas últimas há 24 incidentes plantados, de 15 a 60 minutos. Cada detector pode dar, no máximo, **dois alarmes falsos por semana**. Quem enxerga mais?

## 1. O tráfego e os incidentes

```py trafego.py
import numpy as np, pandas as pd

rng = np.random.default_rng(33)
t = pd.date_range("2026-03-02", periods=6 * 7 * 288, freq="5min")  # começa numa segunda
hora = (t.hour + t.minute / 60).to_numpy()
fds = t.day_of_week >= 5
base = (
    300 + 1500 * np.exp(-(((hora - 15) / 4.5) ** 2)) + 500 * np.exp(-(((hora - 10) / 1.5) ** 2))
)
req = base * np.where(fds, 0.55, 1.0) * np.exp(rng.normal(0, 0.06, len(t)))
corte = 4 * 7 * 288
treino = np.arange(len(t)) < corte
tipos = {"pico ao dobro": 2.0, "queda à metade": 0.5, "queda de 25%": 0.75, "alta de 25%": 1.25}
inc = []
for k in range(24):
    ini = corte + k * 165 + int(rng.integers(0, 120))
    dur = int(rng.integers(3, 13))
    nome = list(tipos)[k % 4]
    req[ini : ini + dur] *= tipos[nome]
    inc.append((ini, ini + dur, nome))
d = pd.DataFrame({"req": req, "hora": hora, "fds": fds.astype(int)}, index=t)
print(
    d.req.groupby(d.hora.astype(int)).median().iloc[[4, 10, 15, 22]].round().to_dict(),
    "|",
    len(inc),
    "incidentes",
)
```

```text
{4: 294.0, 10: 1253.0, 15: 1721.0, 22: 380.0} | 24 incidentes
```

O normal muda quase seis vezes ao longo do dia, e no fim de semana é outro.

## 2. Dois vigias (e um terceiro)

A régua sazonal guarda a mediana e o MAD de cada faixa de 5 minutos, separando dia útil de fim de semana. Do Isolation Forest, fazemos duas versões: uma com o número cru e a hora, outra com o **desvio** em relação à mediana daquela hora.

```py trafego.py
from sklearn.ensemble import IsolationForest

L = np.log(d.req)
chave = [d.fds, d.hora.round(3)]
g = L[treino].groupby([d.fds[treino], d.hora[treino].round(3)])
med = g.median()
esp = med.reindex(pd.MultiIndex.from_arrays(chave)).to_numpy()
des = (L - esp).to_numpy()
mad = 1.4826 * np.median(np.abs(des[treino]))
cru = np.c_[d.req, d.hora, d.fds]
rel = np.c_[
    des, pd.Series(des).rolling(3, min_periods=1).mean()
]  # desvio agora e média dos últimos 15 min
f = lambda M: -IsolationForest(n_estimators=300, random_state=0).fit(M[treino]).score_samples(M)
notas = {
    "régua sazonal": np.abs(des) / mad,
    "floresta: número e hora": f(cru),
    "floresta: desvio do esperado": f(rel),
}
```

## 3. A mesma cota de alarmes falsos

Primeiro, a função que junta minutos em avisos. Depois, o corte: o menor que respeita a cota, no treino, que não tem incidentes.

```py trafego.py
def avisos(m, junta=3):
    a = np.flatnonzero(m)
    return np.split(a, np.flatnonzero(np.diff(a) > junta) + 1) if len(a) else []

def corte_para(nota, cota=2 * 4):  # quatro semanas de treino
    for c in np.sort(nota[treino])[::-1]:
        if len(avisos(nota[treino] >= c)) > cota:
            return c

linhas = {}
for nome, s in notas.items():
    al = s > corte_para(s)
    al[:corte] = False
    q = avisos(al)
    falso = sum(not any(a[0] < f_ and a[-1] >= i for i, f_, _ in inc) for a in q)
    linha = {"falsos/semana": falso / 2}
    for tp in tipos:
        meus = [(i, f_) for i, f_, n in inc if n == tp]
        linha[tp] = f"{sum(al[i:f_].any() for i, f_ in meus)}/{len(meus)}"
    vistos = [np.flatnonzero(al[i:f_])[0] * 5 for i, f_, _ in inc if al[i:f_].any()]
    linhas[nome] = linha | {"atraso médio (min)": round(float(np.mean(vistos)), 1)}
print(pd.DataFrame(linhas).to_string())
```

```text
                   régua sazonal floresta: número e hora floresta: desvio do esperado
falsos/semana                0.5                     2.0                          2.0
pico ao dobro                6/6                     2/6                          6/6
queda à metade               6/6                     0/6                          6/6
queda de 25%                 6/6                     0/6                          6/6
alta de 25%                  6/6                     1/6                          6/6
atraso médio (min)           1.0                     0.0                          1.9
```

A régua viu os 24, com menos alarmes falsos que a cota. A floresta com o número cru viu **3**. E a mesma floresta, alimentada com o desvio, viu os 24.

## 4. Quem escapou?

```py trafego.py
s = notas["floresta: número e hora"]
al = s > corte_para(s)
for i, f_, nome in inc[:8]:
    print(
        f"{t[i]:%d/%m %H:%M} {nome:14} esperado {np.exp(esp[i]):5.0f}, veio {d.req.iloc[i]:5.0f} | régua {np.abs(des[i]) / mad:4.1f} | floresta crua {'viu' if al[i:f_].any() else 'não viu'}"
    )
print(
    "cortes: régua",
    round(corte_para(notas["régua sazonal"]), 1),
    "| maior pedido normal do treino:",
    round(d.req[treino].max()),
)
```

```text
30/03 00:10 pico ao dobro  esperado   307, veio   599 | régua 12.5 | floresta crua não viu
30/03 15:15 queda à metade esperado  1801, veio   898 | régua 13.1 | floresta crua não viu
31/03 07:10 queda de 25%   esperado   386, veio   289 | régua  5.4 | floresta crua não viu
01/04 02:15 alta de 25%    esperado   304, veio   391 | régua  4.8 | floresta crua não viu
01/04 15:50 pico ao dobro  esperado  1747, veio  3440 | régua 12.7 | floresta crua não viu
01/04 22:20 queda à metade esperado   397, veio   202 | régua 12.7 | floresta crua não viu
02/04 20:20 queda de 25%   esperado   663, veio   526 | régua  4.4 | floresta crua não viu
03/04 08:40 alta de 25%    esperado   742, veio   852 | régua  2.6 | floresta crua não viu
cortes: régua 3.8 | maior pedido normal do treino: 2085
```

Olhe a segunda linha: às 15h15 vieram 898 requisições, metade do esperado. Para a floresta crua, 898 é um número visto **todo dia**, só que em outro horário. Ela recebeu a hora numa coluna, mas os seus cortes ao acaso raramente isolam “898 **e** 15h15” juntos.

## O que concluir

- O ganho veio da **pergunta certa**, “quanto fugiu do esperado para esta hora?”, e não do algoritmo. Com o desvio na mão, os dois empatam.
- Dar a hora como coluna ao Isolation Forest **não** é o mesmo que descontar a hora.
- Com a mesma cota de falsos, a comparação é justa. Sem ela, qualquer vigia parece bom: basta latir mais.
- A régua cabe numa tabela, e cada alerta já sai explicado: “esperado 1801, veio 898”.

## Limitação

Fomos nós que inventamos o tráfego e os incidentes, com um ruído bem-comportado. Tráfego real tem feriado, campanha, robô e tendência de alta. E o treino estava **limpo**, coisa rara. Trate os números como comparação **entre** os vigias, e não como promessa.

## Vá além

1. Exija duas leituras seguidas acima do corte. Quantos falsos somem, e quanto cresce o atraso?
2. Plante um incidente dentro do treino e veja qual vigia sofre mais.
3. Crie uma queda de 10% que dura seis horas. Que conta enxergaria isso?

> [!atencao] O vigia simples ganhou o emprego
>
> Mediana e MAD por horário cabem numa tabela e se explicam numa frase. Use a floresta quando houver **várias** medidas juntas (tráfego, erros, tempo de resposta), que é onde a régua de uma coluna fica cega.
