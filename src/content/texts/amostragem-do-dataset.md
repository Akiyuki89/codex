> [!definicao]
>
> **Amostrar** é escolher quais exemplos entram. Seu modelo só conhece o mundo que você mostrou. Se faltar um pedaço, ele não avisa: responde com a mesma segurança, e errado.

> [!analogia] Quem ficou até o fim da festa
>
> Às três da manhã, você pergunta aos convidados: “gostaram?”. **Todos** amaram. Claro: quem não gostou foi embora às onze. A pergunta foi honesta, as respostas também. O erro foi **a quem** você perguntou.

```animacao
fim-da-festa-ml
```

## Seleção aleatória e estratificada

Na **aleatória**, cada exemplo tem a mesma chance. É a escolha padrão, porque não carrega a sua opinião. O defeito aparece com grupos raros: eles podem quase sumir.

Na **estratificada**, você separa em grupos (*estratos*) e sorteia **dentro** de cada um.

```py
import numpy as np, pandas as pd

rng = np.random.default_rng(3)
todos = pd.DataFrame(
    {"plano": rng.choice(["grátis", "pro", "gigante"], 20_000, p=[0.80, 0.19, 0.01])}
)

ao_acaso = [
    (todos.sample(200, random_state=s)["plano"] == "gigante").sum() for s in range(1000)
]
print("gigantes em 200 sorteados: de", min(ao_acaso), "a", max(ao_acaso))

por_grupo = todos.groupby("plano").sample(60, random_state=0)
print(por_grupo["plano"].value_counts().to_dict())
```

```text
gigantes em 200 sorteados: de 0 a 8
{'gigante': 60, 'grátis': 60, 'pro': 60}
```

Com 60 de cada, dá para estudar todos os grupos. Só que a mistura **deixou de ser a real**. Para voltar a falar do todo, dê a cada linha um **peso**: quantas ela representa.

```py
tamanho = todos["plano"].value_counts()
peso = por_grupo["plano"].map(tamanho / 60)
eh_pago = por_grupo["plano"] != "grátis"
print("pagantes, sem peso:", round(eh_pago.mean(), 2))
print(
    "pagantes, com peso:",
    round(np.average(eh_pago, weights=peso), 2),
    "| real:",
    round((todos["plano"] != "grátis").mean(), 2),
)
```

```text
pagantes, sem peso: 0.67
pagantes, com peso: 0.2 | real: 0.2
```

## Viés de sobrevivência e exposição

**Sobrevivência**: só se vê quem chegou até aqui. Você analisa os clientes ativos e conclui que “todo cliente usa o relatório”. Os que não usavam **saíram** e não estão na tabela.

```py
usa = rng.random(10_000) < 0.4                          # 40% usam o relatório
ficou = rng.random(10_000) < np.where(usa, 0.9, 0.3)    # quem usa fica mais
print("usam o relatório, entre todos:     ", round(usa.mean(), 2))
print("usam o relatório, entre os ativos: ", round(usa[ficou].mean(), 2))
```

```text
usam o relatório, entre todos:      0.4
usam o relatório, entre os ativos:  0.66
```

O conserto é montar a tabela com quem existia **na data de corte**, inclusive quem saiu depois.

**Exposição**: só há resposta para o que foi **mostrado**. Uma loja que sempre põe o mesmo produto na vitrine aprende que ele é o mais clicado. Os outros nunca tiveram chance. O modelo novo aprende com as escolhas do antigo, e o círculo se fecha. Duas defesas: registrar **o que foi mostrado**, e não só o clique, e reservar uma fatia pequena para mostrar itens ao acaso.

A aprovação de crédito tem o mesmo problema: só se sabe se pagou quem **recebeu** o empréstimo.

## Seleção ativa de casos para revisão

Você tem 50 mil chamados e tempo para rotular 200. Quais? O **aprendizado ativo** (*active learning*) treina com os poucos que tem, acha os casos em que o modelo está **em dúvida**, com chance perto de 0,5, e manda esses para a pessoa.

```py
from sklearn.datasets import make_classification
from sklearn.linear_model import LogisticRegression

def comparar(semente):
    X, y = make_classification(
        6000, n_features=20, n_informative=6, class_sep=0.8, random_state=semente
    )
    X, y, Xt, yt = X[:4000], y[:4000], X[4000:], y[4000:]
    notas = {}
    for jeito in ("acaso", "dúvida"):
        r = np.random.default_rng(semente)
        tenho = list(r.permutation(4000)[:40])
        for rodada in range(8):  # 8 rodadas de 20
            m = LogisticRegression(max_iter=1000).fit(X[tenho], y[tenho])
            resto = np.setdiff1d(np.arange(4000), tenho)
            if jeito == "dúvida":
                incerteza = np.abs(m.predict_proba(X[resto])[:, 1] - 0.5)
                tenho += list(resto[np.argsort(incerteza)[:20]])
            else:
                tenho += list(r.choice(resto, 20, replace=False))
        notas[jeito] = LogisticRegression(max_iter=1000).fit(X[tenho], y[tenho]).score(Xt, yt)
    return notas

r = pd.DataFrame([comparar(s) for s in range(20)])
print("acerto médio com 200 rótulos:", r.mean().round(3).to_dict())
print("a dúvida venceu em", int((r["dúvida"] > r["acaso"]).sum()), "de 20 repetições")
```

```text
acerto médio com 200 rótulos: {'acaso': 0.751, 'dúvida': 0.761}
a dúvida venceu em 15 de 20 repetições
```

O ganho é real e **pequeno** neste caso, e não acontece em todas as repetições. Costuma render mais quando uma das classes é rara.

Há um risco: olhar só a dúvida deixa de fora o que o modelo erra **com certeza**. Misture uma parte ao acaso.

| Conjunto | Como escolher |
| --- | --- |
| Treino | Pode ser estratificado, ativo ou reforçado |
| Teste | Ao acaso, com a mistura **real** |

> [!nao] Avaliar no que foi escolhido a dedo
>
> Um teste feito só de casos duvidosos dá uma nota péssima e injusta. Um feito só de casos fáceis dá uma nota ótima e falsa. Teste é sorteio.

> [!atencao] Escreva quem ficou de fora
>
> Toda amostra tem ausentes: quem não tem internet, quem fala outra língua, quem cancelou. Uma linha no relatório dizendo **quem não está ali** avisa onde o modelo não foi testado. É honesto e evita usá-lo no lugar errado.
