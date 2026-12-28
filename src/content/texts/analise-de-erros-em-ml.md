> [!definicao]
>
> **Análise de erros** é o trabalho de abrir os casos que o modelo errou e descobrir **por quê**. É a parte menos glamourosa e a que mais indica o próximo passo.

> [!analogia] Rever o jogo na segunda-feira
>
> O time perdeu de 3 a 1. O técnico ruim manda “treinar mais”. O bom assiste ao **vídeo**: dois gols saíram de **escanteio**, e um foi impedimento que o **juiz não viu**. Então, na terça treina-se escanteio, e ninguém culpa o goleiro pelo erro do juiz. “3 a 1” não dizia nada disso.

```animacao
rever-o-jogo-ml
```

## Fatias de pior desempenho

Uma **fatia** é um pedaço dos dados: um canal, um plano, um turno. Vamos montar um problema com defeitos plantados e procurá-los:

```py
import numpy as np, pandas as pd
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.model_selection import cross_val_predict

rng = np.random.default_rng(29)
n = 8000
d = pd.DataFrame(
    {
        "canal": rng.choice(["chat", "email", "telefone"], n, p=[0.6, 0.3, 0.1]),
        "noite": rng.integers(0, 2, n),
        "fila": rng.poisson(8, n),
        "tamanho": rng.lognormal(4, 1, n),
    }
)
tel = d["canal"] == "telefone"
nota = 1.0 * (d["fila"] - 8) + 1.5 * d["noite"] - 0.7
nota = nota.where(~tel, 0.15 * (d["fila"] - 8))  # por telefone, quase nada é registrado
d["verdade"] = (rng.random(n) < 1 / (1 + np.exp(-nota))).astype(int)
trocado = rng.random(n) < 0.03  # 3% dos rótulos estão errados
d["rotulo"] = np.where(trocado, 1 - d["verdade"], d["verdade"])

pistas = d[["fila", "noite", "tamanho"]]  # o modelo não recebe o canal
d["p"] = cross_val_predict(
    HistGradientBoostingClassifier(max_iter=60, max_leaf_nodes=8, random_state=0),
    pistas,
    d["rotulo"],
    cv=5,
    method="predict_proba",
)[:, 1]
d["errou"] = ((d["p"] >= 0.5) != d["rotulo"]).astype(int)
print("erro geral:", d["errou"].mean().round(3))
d["fila_faixa"] = pd.cut(d["fila"], [-1, 5, 10, 99], labels=["até 5", "6 a 10", "11 ou mais"])
for c in ("canal", "noite", "fila_faixa"):
    print(
        d.groupby(c, observed=True)["errou"].agg(["size", "mean"]).round(3).T.to_string(), "\n"
    )
```

```text
erro geral: 0.218
canal      chat     email  telefone
size   4812.000  2362.000   826.000
mean      0.183     0.207     0.449 

noite         0         1
size   4091.000  3909.000
mean      0.208     0.227 

fila_faixa     até 5    6 a 10  11 ou mais
size        1535.000  5034.000    1431.000
mean           0.108     0.288       0.085
```

O telefone erra **o dobro** dos outros canais. Já a fila de 6 a 10 também vai mal, por outro motivo: é a zona do meio, em que a resposta é mesmo incerta. Uma fatia ruim é uma pergunta, e não uma sentença.

O `cross_val_predict` dá a cada linha uma previsão feita por um modelo que **não a viu**. Assim, dá para analisar os erros da base inteira, e não só dos 20% da validação.

Atenção ao tamanho: uma fatia com 12 casos pode ter 40% de erro por azar. Mostre sempre quantos são.

## Revisão humana de rótulos

A “resposta certa” foi escrita por alguém, às vezes às 18h de uma sexta. Os erros em que o modelo está **muito confiante** são os primeiros suspeitos:

```py
d["confianca_no_erro"] = np.where(d["rotulo"] == 1, 1 - d["p"], d["p"])
fora_tel = d[~tel]
topo = fora_tel.nlargest(100, "confianca_no_erro")
print(
    f"rótulos trocados: nos 100 mais suspeitos {trocado[topo.index].mean():.0%} | em 100 quaisquer {trocado[fora_tel.index].mean():.0%}"
)
```

```text
rótulos trocados: nos 100 mais suspeitos 67% | em 100 quaisquer 3%
```

Revisar cem casos escolhidos assim rende muito mais que revisar cem ao acaso. Para a revisão ser honesta:

- **Esconda** a nota do modelo e o rótulo antigo de quem revisa. Senão, a pessoa concorda com um deles.
- Duas pessoas, e uma terceira se discordarem.
- Permita “**não dá para saber**”. É uma resposta, e das mais úteis.
- Misture alguns casos em que o modelo **acertou**, para ver se o problema também está ali.

Corrija o conjunto de teste com o mesmo critério, e não só onde o modelo errou. Senão, você conserta a nota a favor dele.

## Erros por falta de dados, ruído e mudança de domínio

| Causa | Como reconhecer | Conserto |
| --- | --- | --- |
| **Falta informação** | Um especialista, vendo as mesmas pistas, também não saberia | Coletar uma pista nova |
| **Faltam exemplos** | A fatia é pequena no treino, e melhora quando cresce | Mais casos daquele tipo |
| **Rótulo errado** | O especialista discorda do rótulo | Corrigir e melhorar o guia de quem rotula |
| **Ruído** | Casos idênticos com respostas diferentes | Aceitar. É o teto do problema |
| **Mudança de domínio** | Os casos novos são de um tipo que não havia no treino | Dados novos, ou não atender aquele tipo |
| **O modelo é limitado** | A informação está lá, e ele não a usa | Outra pista derivada, outro modelo |

Dá para testar algumas dessas suspeitas. Se o telefone é **falta de informação**, treinar só com telefone não vai ajudar:

```py
def erro(t):
    p = cross_val_predict(
        HistGradientBoostingClassifier(max_iter=60, max_leaf_nodes=8, random_state=0),
        t[["fila", "noite", "tamanho"]],
        t["rotulo"],
        cv=5,
    )
    return (p != t["rotulo"]).mean()

print(
    "telefone, com o modelo geral:",
    d.loc[tel, "errou"].mean().round(3),
    "| modelo só dele:",
    erro(d[tel]).round(3),
    "| chutar o mais comum:",
    round(1 - d.loc[tel, "rotulo"].value_counts(normalize=True).max(), 3),
)
```

```text
telefone, com o modelo geral: 0.449 | modelo só dele: 0.467 | chutar o mais comum: 0.487
```

Um modelo dedicado não melhorou nada, e os dois mal ganham do chute. As pistas atuais **não dizem** o que acontece no telefone. O próximo passo não é outro algoritmo: é registrar alguma coisa durante a ligação.

> [!sim] Vá para a mais frequente **que dá para consertar**
>
> Se 60% dos erros são ruído, eles não vão embora. Os 25% de rótulo errado vão.

> [!nao] Criar uma regra para cada erro que você viu
>
> Vinte casos lidos, vinte remendos, e o modelo decora a validação pela sua mão. Procure o **grupo**, conserte o grupo e confirme em casos novos.

> [!atencao] Guarde os casos lidos
>
> Uma planilha com o caso, a causa e quem revisou vira um **conjunto de regressão**: a cada versão nova, confira se aqueles erros continuam corrigidos. É o teste automatizado do modelo.
