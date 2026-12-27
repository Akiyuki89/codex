> [!definicao]
>
> **Vazamento** (*data leakage*) é quando o modelo aprende com uma informação que **não terá** na hora de prever. O sintoma é uma nota ótima no laboratório e uma decepção em produção.

> [!analogia] O gabarito contra a luz
>
> O professor deixou o gabarito dentro de um envelope fino, em cima da mesa. Um aluno percebe que, **contra a luz**, dá para ler. Tira 10. Ele nem acha que colou: “estava ali”. No vestibular, não há envelope. Um modelo faz isso sem maldade. Se a resposta aparecer em algum canto, ele a encontra.

```animacao
gabarito-contra-a-luz-ml
```

## Atributo posterior ao desfecho

O modelo prevê, **na chegada** do chamado, se ele será urgente. Na tabela histórica há uma coluna `escalado_para_chefe`. Ela é preenchida **depois** que alguém percebeu a urgência:

```py
import numpy as np, pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split

rng = np.random.default_rng(2)
n = 4000
d = pd.DataFrame({"parou": rng.random(n) < 0.15, "plano_grande": rng.random(n) < 0.2})
d["urgente"] = rng.random(n) < 0.05 + 0.4 * d["parou"] + 0.1 * d["plano_grande"]
d["escalado_para_chefe"] = np.where(d["urgente"], rng.random(n) < 0.9, rng.random(n) < 0.02)

treino, teste = train_test_split(d, random_state=0, stratify=d["urgente"])

def achados(colunas, teste=teste):
    m = RandomForestClassifier(100, random_state=0).fit(treino[colunas], treino["urgente"])
    p = m.predict_proba(teste[colunas])[:, 1]
    top = teste["urgente"].to_numpy()[np.argsort(-p, kind="stable")[:100]]
    return top.mean()

honestas = ["parou", "plano_grande"]
print(f"100 primeiros da fila, honesto:       {achados(honestas):.0%} urgentes")
print(
    f"100 primeiros da fila, com vazamento: {achados(honestas + ['escalado_para_chefe']):.0%} urgentes"
)
em_producao = teste.assign(escalado_para_chefe=False)  # na chegada, ninguém escalou ainda
print(
    f"o mesmo modelo, em produção:          {achados(honestas + ['escalado_para_chefe'], em_producao):.0%} urgentes"
)
```

```text
100 primeiros da fila, honesto:       54% urgentes
100 primeiros da fila, com vazamento: 96% urgentes
o mesmo modelo, em produção:          54% urgentes
```

O laboratório prometeu 96, e a produção entregou o mesmo que o modelo honesto. Na chegada, a coluna está sempre vazia. Aqui, só a promessa se perdeu, porque os outros atributos seguraram a fila. Quando o modelo se apoia **só** no que vazou, não sobra nada.

Os disfarces mais comuns:

| Atributo | Por que vaza |
| --- | --- |
| `data_de_cancelamento` ao prever cancelamento | Só existe para quem cancelou |
| `total_de_mensagens` do chamado | Cresce até o fim do atendimento |
| `status` atual da conta | Reflete o presente, e não o dia do corte |
| Número do `id` | Pode ter sido dado em ordem, com um tipo antes do outro |

A pergunta para **cada** coluna: “no instante da previsão, este valor já estava escrito?”.

## Duplicatas entre partições

Se o mesmo exemplo, ou um quase igual, está no treino **e** no teste, a prova repete o exercício da lista.

```py
from sklearn.neighbors import KNeighborsClassifier

X = rng.normal(size=(1000, 10))
y = rng.integers(0, 2, 1000)                         # sorteado: não há o que aprender
X2, y2 = np.vstack([X, X]), np.r_[y, y]              # a carga rodou duas vezes

for nome, (a, b) in {"sem cópias": (X, y), "com cópias": (X2, y2)}.items():
    Xa, Xb, ya, yb = train_test_split(a, b, random_state=0)
    print(f"{nome}: {KNeighborsClassifier(1).fit(Xa, ya).score(Xb, yb):.0%}")
```

```text
sem cópias: 48%
com cópias: 86%
```

As respostas foram **sorteadas**. Qualquer nota acima de 50% é ilusão.

Remova as cópias **antes** de separar. Para as quase iguais, como o mesmo texto com outra data ou fotos do mesmo vídeo, [separe por grupo](/conceitos/treino-validacao-e-teste).

## Estatísticas calculadas com o conjunto inteiro

Todo passo que **aprende** algo dos dados precisa aprender só do treino: a média para preencher vazios, a escala, a escolha de atributos.

Alguns desses vazamentos são pequenos. Outros são enormes. Veja a **seleção de atributos** feita antes de separar, com dados que são puro ruído:

```py
from sklearn.feature_selection import SelectKBest, f_classif
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline

X = rng.normal(size=(100, 5000))                     # 5 mil colunas de ruído
y = rng.integers(0, 2, 100)                          # respostas sorteadas

escolhidas = SelectKBest(f_classif, k=20).fit_transform(X, y)          # viu tudo
errado = cross_val_score(LogisticRegression(), escolhidas, y, cv=5).mean()
certo = cross_val_score(make_pipeline(SelectKBest(f_classif, k=20), LogisticRegression()),
                        X, y, cv=5).mean()
print(f"seleção antes de separar:   {errado:.0%}")
print(f"seleção dentro de cada dobra: {certo:.0%}")
```

```text
seleção antes de separar:   85%
seleção dentro de cada dobra: 53%
```

Entre 5 mil colunas de ruído, algumas combinam com a resposta **por sorte**. Escolhê-las olhando o teste é ler o gabarito. A forma segura é o [pipeline](/conceitos/pipeline-do-scikit-learn), que repete a escolha dentro de cada separação.

## Como desconfiar

- [ ] A nota é boa demais para um problema que gente experiente acha difícil
- [ ] Um atributo sozinho explica quase tudo
- [ ] A nota cai muito quando se separa por tempo ou por cliente
- [ ] Ninguém sabe dizer **quando** uma coluna é preenchida

> [!sim] Teste coluna por coluna
>
> Treine um modelo com **um** atributo por vez. Se um deles, sozinho, quase resolve o problema, vá conversar com quem o preenche.

> [!atencao] O vazamento pode estar no rótulo
>
> Se a urgência foi marcada **por uma regra** que olha a palavra “parou”, um modelo com essa palavra acerta tudo. Ele não previu urgência: redescobriu a regra. A nota é verdadeira e inútil. Pergunte sempre como o rótulo nasceu.
