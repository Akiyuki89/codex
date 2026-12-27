> [!definicao]
>
> Um **valor ausente** é uma informação que **deveria** existir e não está ali. Antes de preencher ou apagar, pergunte **por que** falta. A resposta muda o que é seguro fazer.

> [!analogia] O questionário manchado
>
> Você recolhe cem questionários. Em alguns, **caiu café**, e uma resposta sumiu: puro azar. Em outros, só os **mais velhos** pularam a pergunta sobre aplicativos: dá para explicar pela idade. E há os que deixaram a **renda** em branco **porque** ela é muito alta ou muito baixa. São três vazios iguais no papel, com três histórias.

```animacao
questionario-manchado-ml
```

## MCAR, MAR e MNAR

As siglas são em inglês. O que importa é a história:

| Sigla | Falta porque… | Exemplo |
| --- | --- | --- |
| **MCAR** | Puro acaso | Um sensor falhou em momentos quaisquer |
| **MAR** | Algo que você **tem** nos dados | O canal telefone não registra a hora |
| **MNAR** | O **próprio valor** que falta | Quem esperou demais desistiu e nunca respondeu |

Vamos medir o efeito. A espera verdadeira é conhecida, e escondemos parte dela de três jeitos:

```py
import numpy as np, pandas as pd

rng = np.random.default_rng(9)
n = 50_000
canal = rng.choice(["chat", "telefone"], n)
espera = rng.normal(np.where(canal == "chat", 10, 30), 5)     # telefone espera mais
print("média verdadeira:", espera.mean().round(1))

falta = {
    "MCAR": rng.random(n) < 0.3,
    "MAR":  rng.random(n) < np.where(canal == "telefone", 0.55, 0.05),
    "MNAR": rng.random(n) < np.where(espera > 30, 0.9, 0.1),
}
for nome, f in falta.items():
    d = pd.DataFrame({"canal": canal, "espera": np.where(f, np.nan, espera)})
    por_canal = d.groupby("canal")["espera"].mean()
    corrigida = d["canal"].map(por_canal).mean()               # respeita a mistura de canais
    print(f"{nome}: ignorando {d['espera'].mean():.1f} | corrigindo pelo canal {corrigida:.1f}")
```

```text
média verdadeira: 20.0
MCAR: ignorando 20.0 | corrigindo pelo canal 20.0
MAR: ignorando 16.5 | corrigindo pelo canal 20.0
MNAR: ignorando 16.1 | corrigindo pelo canal 18.4
```

- **MCAR**: ignorar os vazios não entortou nada. Só se perdeu quantidade.
- **MAR**: ignorar errou feio, e usar o canal consertou. A explicação estava nos dados.
- **MNAR**: errou, e a correção **não bastou**. A informação que falta é justamente a que explicaria.

O problema: olhando só os dados, **não dá para provar** que um caso é MNAR. Quem sabe é quem conhece a coleta. Pergunte.

## Sentinelas, zeros e nulos

Um **sentinela** é um valor falso que alguém usou para dizer “não sei”: 9999, −1, `1900-01-01`, `"N/A"`. O computador não sabe do combinado e faz conta com ele:

```py
horas = pd.Series([4, 6, 9999, 5, -1, 0, 3])
print("média ingênua:", round(horas.mean(), 1))
limpa = horas.replace([9999, -1], np.nan)
print("média limpa:  ", round(limpa.mean(), 1), "| ausentes:", limpa.isna().sum())
```

```text
média ingênua: 1430.9
média limpa:   3.6 | ausentes: 2
```

E o **zero** que sobrou? Pode ser “resolvido na hora” ou “ninguém preencheu”. O número é o mesmo, e só a origem responde.

| Valor | Significa |
| --- | --- |
| `0` | Sei, e é zero |
| `NULL` / `NaN` | Não sei |
| `""` | Depende: vazio de propósito ou não preenchido? |
| Não se aplica | Data de cancelamento de quem não cancelou |

O último merece cuidado. Uma data de cancelamento vazia **não é falha**: é a notícia de que a pessoa continua cliente.

O caminho contrário também acontece: preencher vazio com zero na carga. “0 compras” e “não sei quantas compras” ficam iguais para sempre.

## Padrões de falta por grupo

A taxa geral esconde a história. Quebre por grupo e por mês:

```py
m = 4000
d = pd.DataFrame({"conta": rng.choice(["acme", "beta", "zeta"], m), "mes": rng.integers(1, 5, m)})
d["versao_app"] = "2.1"
d.loc[(d["conta"] == "beta") & (d["mes"] >= 3), "versao_app"] = None
d.loc[rng.random(m) < 0.02, "versao_app"] = None
print("falta no geral:", f"{d['versao_app'].isna().mean():.0%}")
print(d.pivot_table(index="conta", columns="mes", values="versao_app",
                    aggfunc=lambda s: s.isna().mean()).round(2))
```

```text
falta no geral: 19%
mes       1     2     3     4
conta                        
acme   0.02  0.02  0.03  0.02
beta   0.01  0.02  1.00  1.00
zeta   0.04  0.03  0.02  0.04
```

Uma conta só, e só a partir de março. É uma integração quebrada. O conserto é na **fonte**, e não na limpeza.

Falta por grupo também vira **injustiça**: se quase todo vazio está num tipo de cliente, apagar linhas apaga esse cliente do treino.

## O que fazer, em ordem

1. **Descubra a causa** com quem coleta.
2. **Conserte a fonte**, se der.
3. **Transforme sentinela em nulo**.
4. **Crie uma coluna** `faltou_x`. O vazio, muitas vezes, prevê melhor que o valor.
5. **Preencha** com uma regra aprendida só no treino, como mostra [preparar números](/conceitos/preparar-numeros-para-ml), ou use um modelo que aceita nulos.
6. **Apague** linhas só com causa conhecida e pouca perda, contando quantas foram.

> [!nao] dropna() na primeira linha do notebook
>
> Ele apaga a linha inteira por causa de **uma** coluna vazia, talvez uma que você nem usaria. Com 20 colunas, cada uma com 5% de falta ao acaso, sobram só uns 36% das linhas.

> [!atencao] Um vazio novo é um alarme
>
> Uma coluna que nunca teve nulos e amanhece com 8% está contando que algo quebrou **ontem**. Vigie a taxa de falta por coluna e por dia. É um dos alertas mais baratos e mais úteis de um sistema de ML.
