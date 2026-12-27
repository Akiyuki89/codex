> [!definicao]
>
> Nesta prática, você treina um modelo, **refaz** o treino em outro ambiente, com outras versões das bibliotecas, e compara as previsões em **50 entradas fixas**, com uma **tolerância** escrita antes.

> [!analogia] A mesma música em dois pianos
>
> A partitura é a mesma. No piano da escola e no do teatro, as notas saem **quase** iguais. O ouvido aceita um tiquinho de diferença, e não aceita um dó no lugar de um ré. Antes de ouvir, combine: quanto pode desafinar? Sem esse combinado, a conversa vira “para mim, está bom”.

```animacao
mesma-musica-dois-pianos-ml
```

## O desafio

Reproduza a execução escolhida em outro ambiente e compare previsões em 50 entradas fixas com tolerância explícita.

## 1. A execução escolhida

Um único programa treina e grava tudo o que importa: as previsões nas 50 entradas, a digital dos dados e as versões.

```py treinar.py
import hashlib, json, sys
import numpy as np, scipy, sklearn
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

rng = np.random.default_rng(67)
X = rng.normal(size=(4000, 6)) * [1, 10, 0.1, 5, 1, 2]
y = (rng.random(4000) < 1 / (1 + np.exp(-(X[:, 0] + 0.1 * X[:, 1] + 8 * X[:, 2] - 1)))).astype(
    int
)
fixas = X[-50:]  # fora do treino, sempre as mesmas

modelos = {
    "logistica": make_pipeline(StandardScaler(), LogisticRegression()),
    "boosting": HistGradientBoostingClassifier(max_iter=100, random_state=67),
}
previsoes = {
    n: m.fit(X[:-50], y[:-50]).predict_proba(fixas)[:, 1].tolist() for n, m in modelos.items()
}
curto = lambda v: v.astype("float32")  # a mesma conta, com menos casas decimais
previsoes["logistica em 32 bits"] = (
    modelos["logistica"].fit(curto(X[:-50]), y[:-50]).predict_proba(curto(fixas))[:, 1].tolist()
)
json.dump(
    {
        "versoes": {
            "python": sys.version.split()[0],
            "numpy": np.__version__,
            "sklearn": sklearn.__version__,
        },
        "dados": hashlib.sha256(X.tobytes() + y.tobytes()).hexdigest()[:12],
        "previsoes": previsoes,
    },
    open(sys.argv[1], "w"),
)
```

```bash
python treinar.py original.json && python -c "
import json; d = json.load(open('original.json')); print(d['versoes']); print('digital dos dados:', d['dados'])"
```

```text
{'python': '3.14.4', 'numpy': '2.5.5', 'sklearn': '1.10.0'}
digital dos dados: 5381b052842a
```

## 2. O outro ambiente

Crie um ambiente separado, com versões **mais antigas** de propósito. É o que acontece quando o servidor não foi atualizado:

```bash
python -m venv outro
outro/bin/python -m pip install "scikit-learn==1.9.0" "numpy<2.5"
```

```bash
outro/bin/python treinar.py copia.json && outro/bin/python -c "
import json; d = json.load(open('copia.json')); print(d['versoes']); print('digital dos dados:', d['dados'])"
```

```text
{'python': '3.14.4', 'numpy': '2.4.6', 'sklearn': '1.9.0'}
digital dos dados: 5381b052842a
```

A digital é a mesma: os dois treinaram com **os mesmos** dados. Se ela fosse diferente, a comparação pararia aqui.

## 3. A tolerância, antes do resultado

```text
Previsões:  nenhuma difere em mais de 0,001 (o painel mostra duas casas)
Decisões:   as 50 iguais, com limiar 0,30
```

A tolerância sai do **uso**. Quem mostra duas casas não enxerga 0,001. Um modelo de preço talvez precise de bem menos.

## 4. A comparação

```py
import json, numpy as np

def comparar(titulo, p, q):
    p, q = np.array(p), np.array(q)
    dif, trocas = np.abs(p - q).max(), ((p >= 0.30) != (q >= 0.30)).sum()
    ok = dif <= 0.001 and trocas == 0
    print(
        f"{titulo:<33} maior diferença {dif:.0e} | trocas {trocas} | {'REPRODUZIU' if ok else 'NÃO reproduziu'}"
    )

a, b = json.load(open("original.json")), json.load(open("copia.json"))
assert a["dados"] == b["dados"], "dados diferentes: pare aqui"
A, B = a["previsoes"], b["previsoes"]
for nome in A:
    comparar(nome, A[nome], B[nome])
comparar("logistica: 64 bits x 32 bits", A["logistica"], A["logistica em 32 bits"])
```

```text
logistica                         maior diferença 0e+00 | trocas 0 | REPRODUZIU
boosting                          maior diferença 0e+00 | trocas 0 | REPRODUZIU
logistica em 32 bits              maior diferença 0e+00 | trocas 0 | REPRODUZIU
logistica: 64 bits x 32 bits      maior diferença 1e-07 | trocas 0 | REPRODUZIU
```

Entre os dois ambientes, a diferença foi **zero**: estas versões fazem as mesmas contas, na mesma ordem. Nem sempre é assim. A última linha mostra o caso comum: só trocar a precisão dos números já muda as últimas casas. Exigir igualdade exata reprovaria um modelo que é, para todo uso, o mesmo.

## 5. O teste sabe reprovar?

Um teste que sempre passa não vale nada. Mude um detalhe de propósito, a semente dos dados, e veja se ele acusa:

```bash
sed 's/default_rng(67)/default_rng(68)/' treinar.py > treinar_outro.py && python treinar_outro.py errado.json
python -c "
import json, numpy as np
a, c = json.load(open('original.json')), json.load(open('errado.json'))
print('mesma digital dos dados?', a['dados'] == c['dados'])
print('maior diferença:', round(float(np.abs(np.subtract(a['previsoes']['logistica'], c['previsoes']['logistica'])).max()), 2))"
```

```text
mesma digital dos dados? False
maior diferença: 0.92
```

## O que concluir

- Treinar de novo, com outras versões do scikit-learn e do NumPy, deu as **mesmas** 50 previsões e as mesmas decisões.
- A tolerância serve para o dia em que a diferença não for zero. Na troca para 32 bits, ela separou ruído de arredondamento de mudança de verdade.
- O teste também sabe reprovar: outros dados mudaram a digital e deslocaram uma previsão em quase tudo o que ela podia mudar.
- Sem a digital, a semente e as versões gravadas junto, nada disso seria possível.

## Limitação

Os dois ambientes rodaram na **mesma** máquina. Outro processador, uma GPU ou outra biblioteca de álgebra podem somar os números em outra ordem e dar diferenças maiores, sobretudo em redes neurais. E 50 entradas não cobrem os casos raros: inclua entre elas os valores extremos, os vazios e as que caem perto do limiar.

## Vá além

1. Refaça a comparação com uma `RandomForestClassifier`. Ela reproduz?
2. Em vez de treinar de novo, salve o modelo no primeiro ambiente e abra no segundo. O que o scikit-learn avisa?
3. Transforme o passo 4 em um teste do pytest, para rodar antes de cada publicação.

> [!atencao] Três perguntas diferentes
>
> “O **arquivo** dá as mesmas respostas em outro lugar?”, “o **treino** refeito dá o mesmo modelo?” e “a **conclusão** se mantém com outros dados?”. Aqui, testamos a segunda. Ao dizer “reproduzi”, diga qual das três.
