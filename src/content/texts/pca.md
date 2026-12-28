> [!definicao]
>
> **Reduzir dimensões** é trocar muitas colunas por poucas, perdendo o mínimo. O **PCA** (análise de componentes principais) cria **colunas novas**. Cada uma é uma mistura das antigas, começando pela que guarda **mais espalhamento**.

> [!analogia] O saco a vácuo
>
> Você precisa levar o edredom na mala. Ele ocupa muito espaço, e quase tudo ali é **ar**. O saco a vácuo tira o ar e deixa o pano. Dez colunas que sobem e descem juntas também têm muito ar: a informação de verdade cabe em duas ou três. Só não aperte até **rasgar**: um lençol fino já não tem ar para tirar.

```animacao
saco-a-vacuo-ml
```

## PCA, centralização e variância explicada

Cinco medidas de uso de um sistema. Quatro vêm de uma mesma causa, o tamanho da empresa:

```py
import numpy as np, pandas as pd
from sklearn.decomposition import PCA
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

rng = np.random.default_rng(32)
n = 500
tamanho, urgencia = rng.normal(size=n), rng.normal(size=n)
X = pd.DataFrame(
    {
        "usuarios": 50 + 20 * tamanho + rng.normal(0, 4, n),
        "logins": 900 + 350 * tamanho + rng.normal(0, 90, n),
        "arquivos": 300 + 90 * tamanho + rng.normal(0, 30, n),
        "gasto": 5000 + 2000 * tamanho + rng.normal(0, 500, n),
        "chamados": 10 + 1.0 * tamanho + 3 * urgencia + rng.normal(0, 0.6, n),
    }
)
p = make_pipeline(StandardScaler(), PCA()).fit(X)
c = p[-1]
print(
    "fatia de cada componente:",
    c.explained_variance_ratio_.round(2),
    "| somando:",
    c.explained_variance_ratio_.cumsum().round(2),
)
print(
    pd.DataFrame(c.components_[:2], columns=X.columns, index=["comp. 1", "comp. 2"])
    .round(2)
    .to_string()
)
```

```text
fatia de cada componente: [0.8  0.16 0.02 0.01 0.01] | somando: [0.8  0.96 0.98 0.99 1.  ]
         usuarios  logins  arquivos  gasto  chamados
comp. 1      0.49    0.49      0.48   0.49      0.25
comp. 2     -0.11   -0.12     -0.15  -0.12      0.97
```

Duas colunas novas guardam 96% do espalhamento de cinco. E dá para dar nome a elas pela receita: a primeira mistura as quatro medidas de tamanho em partes parecidas (“porte da empresa”). A segunda é quase só chamados (“quanto reclama”).

A **variância explicada** é essa fatia. Quantas ficar? Um costume é parar em 90% ou 95%: `PCA(n_components=0.95)` escolhe sozinho.

**Centralizar** é tirar a média de cada coluna. O PCA do scikit-learn faz isso sempre. Já a **escala** é por sua conta, e muda tudo:

```py
cru = PCA(1).fit(X)
print(
    "sem padronizar, a 1ª componente é:",
    dict(zip(X.columns, np.abs(cru.components_[0]).round(3).tolist())),
    "e guarda",
    cru.explained_variance_ratio_[0].round(3),
)
```

```text
sem padronizar, a 1ª componente é: {'usuarios': 0.009, 'logins': 0.165, 'arquivos': 0.042, 'gasto': 0.985, 'chamados': 0.001} e guarda 0.996
```

A primeira componente virou o **gasto**, só porque ele é medido em milhares. “99,6% da variância” parece ótimo e quer dizer “copiei a coluna com os maiores números”. **Padronize** quando as unidades são diferentes.

O PCA só enxerga misturas em **linha reta**. E ele olha o **espalhamento**, sem saber qual é a sua pergunta: uma pista de pouca variação pode ser justamente a que decide. Por baixo, a conta é a [SVD](/conceitos/svd-e-minimos-quadrados).

## TruncatedSVD em dados esparsos

Uma matriz de texto tem milhares de colunas, quase todas **zero**. Guardam-se só os valores diferentes de zero: é uma matriz **esparsa**. Centralizar estragaria isso, porque todo zero viraria um número. O `TruncatedSVD` pula esse passo:

```py
from sklearn.decomposition import NMF, TruncatedSVD
from sklearn.feature_extraction.text import TfidfVectorizer

temas = {
    "cobrança": "boleto fatura cartão valor estorno".split(),
    "acesso": "senha login bloqueado código entrar".split(),
    "lentidão": "lento travou demora carregar tela".split(),
}
nomes = list(temas)
certo = rng.integers(0, 3, 900)
textos = [
    " ".join(rng.choice(temas[nomes[t]], 4))
    + " "
    + " ".join(rng.choice(["ajuda", "sistema", "hoje", "preciso", "cliente"], 3))
    for t in certo
]
vet = TfidfVectorizer()
T = vet.fit_transform(textos)
pal = vet.get_feature_names_out()
s = TruncatedSVD(3, random_state=0).fit(T)
print(f"{T.shape[1]} colunas viram 3 | zeros na matriz: {1 - T.nnz / np.prod(T.shape):.0%}")
for i, comp in enumerate(s.components_):
    print(
        f"componente {i + 1}:",
        ", ".join(f"{pal[j]} {comp[j]:+.2f}" for j in np.argsort(-comp)[[0, 1, 2, -3, -2, -1]]),
    )
```

```text
20 colunas viram 3 | zeros na matriz: 73%
componente 1: cliente +0.30, ajuda +0.30, hoje +0.29, estorno +0.18, fatura +0.18, travou +0.17
componente 2: senha +0.36, entrar +0.35, login +0.35, carregar -0.23, lento -0.24, demora -0.24
componente 3: valor +0.35, boleto +0.35, cartão +0.34, carregar -0.30, lento -0.31, demora -0.31
```

Com textos, essa conta tem nome próprio: **LSA**, análise semântica latente. Palavras que aparecem nos mesmos textos acabam na mesma componente. A primeira pegou só as palavras comuns a todos. Nas outras, repare nos **sinais**: a mesma componente soma um tema e **subtrai** outro. Ajuda a comprimir e é ruim de ler.

## Fatoração não negativa

A **NMF** proíbe números negativos. Cada texto vira uma **soma** de ingredientes: “80% cobrança, 20% lentidão”. Sem subtrair, as partes ficam legíveis:

```py
m = NMF(3, init="nndsvda", random_state=0, max_iter=500)
W = m.fit_transform(T)
for i, comp in enumerate(m.components_):
    print(f"parte {i + 1}:", ", ".join(pal[np.argsort(-comp)[:5]]))
mistura = m.transform(vet.transform(["boleto cartão fatura tela travou"]))[0]
print("um texto misturado:", (mistura / mistura.sum()).round(2))
```

```text
parte 1: demora, lento, carregar, tela, travou
parte 2: senha, entrar, login, código, bloqueado
parte 3: valor, boleto, cartão, estorno, fatura
um texto misturado: [0.12 0.   0.88]
```

Cada parte é um tema, sem ninguém ter dado os rótulos. O texto misturado tinha três palavras de cobrança e duas de lentidão, e saiu quase todo como cobrança: as proporções servem de pista, e não de medida exata.

| | PCA | TruncatedSVD | NMF |
| --- | --- | --- | --- |
| Centraliza | Sim | Não | Não |
| Bom com esparsos | Não é o foco | Sim | Sim |
| Aceita negativos | Sim | Sim | Não |
| Fácil de dar nome | Às vezes | Raramente | Quase sempre |

> [!sim] Ajuste no treino, aplique no resto
>
> O PCA **aprende** a mistura. Dentro da [pipeline](/conceitos/pipeline-do-scikit-learn), ele é refeito em cada dobra, sem espiar a validação.

> [!nao] Usar PCA para escolher pistas
>
> Cada componente usa **todas** as colunas antigas. Você continua tendo de coletar as cinco. Para largar colunas, faça [seleção](/conceitos/selecao-de-atributos).

> [!atencao] O sinal pode virar
>
> A componente 1 pode sair com todos os pesos trocados de sinal em outra versão ou outro computador. A direção é a mesma, só a ponta da seta mudou. Não escreva regras como “componente 1 maior que zero” sem fixar o modelo salvo.
