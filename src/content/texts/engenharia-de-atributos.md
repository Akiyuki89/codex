> [!definicao]
>
> Um **atributo** é uma pista em forma de número. **Engenharia de atributos** é transformar o registro cru, uma lista de eventos, nas pistas que **ajudam a decidir**.

> [!analogia] O padeiro que conhece os fregueses
>
> Ele não tem planilha. Sabe que a dona Lúcia **veio na sexta**, que vem **a cada três dias** e que leva **seis pães**. Quando ela passa uma semana sem aparecer, ele estranha. Quando o rapaz que vem uma vez por mês some por uma semana, não estranha nada. O padeiro compara cada um **consigo mesmo**.

```animacao
padeiro-e-fregueses-ml
```

## Recência, frequência e intensidade

Três perguntas resumem um histórico:

| Pista | Pergunta | Exemplo |
| --- | --- | --- |
| **Recência** | Há quanto tempo foi a última vez? | 3 dias |
| **Frequência** | Quantas vezes, num período? | 12 dias de uso em 30 |
| **Intensidade** | Quanto, a cada vez? | 40 minutos por dia |

```py
import numpy as np, pandas as pd

corte = pd.Timestamp("2026-04-01")
uso = pd.DataFrame(
    {
        "conta": ["lucia"] * 6 + ["rapaz"] * 2,
        "dia": pd.to_datetime(
            [
                "2026-03-05",
                "2026-03-08",
                "2026-03-11",
                "2026-03-14",
                "2026-03-17",
                "2026-03-20",
                "2026-02-10",
                "2026-03-20",
            ]
        ),
        "minutos": [30, 35, 30, 40, 30, 33, 5, 6],
    }
)
visto = uso[uso["dia"] < corte]  # nada do futuro
g = visto.sort_values("dia").groupby("conta")
a = g.agg(
    recencia=("dia", lambda s: (corte - s.max()).days),
    dias_de_uso=("dia", "nunique"),
    minutos_medios=("minutos", "mean"),
)
print(a.round(1))
```

```text
       recencia  dias_de_uso  minutos_medios
conta                                       
lucia        12            6            33.0
rapaz        12            2             5.5
```

A recência é **igual** nos dois: 12 dias. A frequência conta outra história. Falta juntar as duas.

## Lags, razões e interações

Um **lag** é o valor de um período anterior: o uso da semana passada, o da retrasada. A **razão** compara. Aqui, a recência dividida pelo intervalo **normal** daquela conta:

```py
a["intervalo_normal"] = g["dia"].agg(lambda s: s.diff().dt.days.mean())
a["atraso_relativo"] = a["recencia"] / a["intervalo_normal"]
print(a[["recencia", "intervalo_normal", "atraso_relativo"]].round(1))
```

```text
       recencia  intervalo_normal  atraso_relativo
conta                                             
lucia        12               3.0              4.0
rapaz        12              38.0              0.3
```

A Lúcia vem a cada 3 dias e está há 12 sumida: **quatro vezes** o normal. O rapaz está no ritmo dele. É a conta do padeiro.

Cuidados com razões: divisão por **zero** (conta nova, sem histórico) e denominadores pequenos, que criam números enormes. Decida o que fazer e escreva.

Com muitas contas por semana, o lag sai com `shift`, **dentro** de cada grupo:

```py
s = pd.DataFrame(
    {"conta": ["a", "a", "a", "b", "b"], "semana": [1, 2, 3, 1, 2], "usos": [10, 8, 2, 5, 5]}
)
s["usos_antes"] = s.groupby("conta")["usos"].shift(1)
s["mudanca"] = s["usos"] / s["usos_antes"]
print(s)
```

```text
  conta  semana  usos  usos_antes  mudanca
0     a       1    10         NaN      NaN
1     a       2     8        10.0     0.80
2     a       3     2         8.0     0.25
3     b       1     5         NaN      NaN
4     b       2     5         5.0     1.00
```

Uma **interação** aparece quando o efeito de uma pista **depende** de outra. Muitos chamados podem ser bom sinal num cliente novo, que está explorando, e mau sinal num antigo. Modelos lineares não veem isso sozinhos. Multiplique as colunas e entregue o produto. Árvores descobrem interações por conta própria, com dados suficientes.

## Calendário e codificação cíclica

Da data saem pistas úteis: dia da semana, fim de mês, feriado, dias até o vencimento.

O problema é que o calendário **dá a volta**. Para um modelo, 23h e 0h estão a 23 de distância. No relógio, são vizinhas. A saída é pôr a hora num **círculo**, com duas colunas:

```text
seno = sen(2π × hora ÷ 24)        cosseno = cos(2π × hora ÷ 24)
```

```py
hora = np.array([0, 6, 12, 23])
ang = 2 * np.pi * hora / 24
ponto = np.column_stack([np.sin(ang), np.cos(ang)])
dist = lambda i, j: round(float(np.linalg.norm(ponto[i] - ponto[j])), 2)
print("0h e 23h:", dist(0, 3), "| 0h e 6h:", dist(0, 1), "| 0h e 12h:", dist(0, 2))
```

```text
0h e 23h: 0.26 | 0h e 6h: 1.41 | 0h e 12h: 2.0
```

Agora, 23h é a mais próxima da meia-noite, e o meio-dia é o ponto oposto. São precisas **as duas** colunas: só com o seno, 0h e 12h ficariam iguais.

| Modelo | O que costuma funcionar |
| --- | --- |
| Linear, vizinhos, rede neural | Seno e cosseno, ou one-hot da hora |
| Árvores e boosting | O número da hora já serve |

> [!sim] Comece com a pergunta do especialista
>
> “O que faz você achar que esta conta vai embora?” A resposta de quem atende o cliente vira três ou quatro atributos melhores que cem combinações automáticas.

> [!nao] Usar a janela que inclui o dia do rótulo
>
> “Usos nos últimos 7 dias”, calculado **hoje** para um corte de março, é o futuro. Todo atributo recebe a data de corte como entrada.

> [!atencao] Dê nome com a unidade e a janela
>
> `usos_7d`, `dias_desde_ultimo_login`, `gasto_30d_reais`. Seis meses depois, `feat_12` não diz nada, e alguém somará dias com minutos.
