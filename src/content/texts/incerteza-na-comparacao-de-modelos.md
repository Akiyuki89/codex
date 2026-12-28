> [!definicao]
>
> Dois modelos deram 0,812 e 0,819. O segundo é **melhor**? Só dá para dizer comparando a diferença com o **balanço natural** da nota: o que muda quando se troca a semente, a dobra ou os casos.

> [!analogia] A corrida na chuva
>
> O Pedro correu 100 metros em 13,1 s no **sol**. O Luís, em 13,4 s na **chuva**. Quem é mais rápido? Não dá para saber. Ponha os dois **na mesma pista, no mesmo dia**, e repita **dez dias**. Se o Luís chega na frente em nove, está respondido, mesmo que os tempos de um dia para outro variem muito mais que a distância entre eles.

```animacao
corrida-na-chuva-ml
```

## Variação por semente e dobra

Quanto a nota balança **sem mudar nada** de importante?

```py
import numpy as np
from sklearn.datasets import make_classification
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import StratifiedKFold, cross_val_score

X, y = make_classification(1000, n_features=20, n_informative=6, flip_y=0.15, random_state=28)
def floresta(k, s): return RandomForestClassifier(100, min_samples_leaf=k, n_jobs=4, random_state=s)
cv = lambda s: StratifiedKFold(5, shuffle=True, random_state=s)
sem = [cross_val_score(floresta(3, s), X, y, cv=cv(0), scoring="roc_auc").mean() for s in range(8)]
dob = [cross_val_score(floresta(3, 0), X, y, cv=cv(s), scoring="roc_auc").mean() for s in range(8)]
uma = cross_val_score(floresta(3, 0), X, y, cv=cv(0), scoring="roc_auc")
print(f"só a semente do modelo: {min(sem):.3f} a {max(sem):.3f}")
print(f"só o sorteio das dobras: {min(dob):.3f} a {max(dob):.3f}")
print("entre as cinco dobras de uma rodada:", uma.round(3))
```

```text
só a semente do modelo: 0.924 a 0.928
só o sorteio das dobras: 0.921 a 0.927
entre as cinco dobras de uma rodada: [0.948 0.904 0.891 0.932 0.943]
```

O mesmo modelo, com os mesmos dados. Um ganho menor que esse balanço não é notícia. E as cinco dobras variam muito mais que as médias: umas são mais fáceis que outras.

## Comparação pareada e bootstrap por unidade

Se uma dobra é difícil, ela é difícil para os **dois**. Então, não compare as médias soltas. Compare **dobra a dobra**, como os corredores no mesmo dia:

```py
A = np.concatenate(
    [cross_val_score(floresta(3, 0), X, y, cv=cv(s), scoring="roc_auc") for s in range(4)]
)
B = np.concatenate(
    [cross_val_score(floresta(15, 0), X, y, cv=cv(s), scoring="roc_auc") for s in range(4)]
)
print(
    f"A: {A.mean():.3f} (de {A.min():.3f} a {A.max():.3f}) | B: {B.mean():.3f} (de {B.min():.3f} a {B.max():.3f})"
)
print(
    f"diferença por dobra: média {(A - B).mean():+.3f} | A ganhou em {(A > B).sum()} de {len(A)}"
)
```

```text
A: 0.925 (de 0.891 a 0.955) | B: 0.906 (de 0.875 a 0.940)
diferença por dobra: média +0.019 | A ganhou em 20 de 20
```

As faixas de A e de B se sobrepõem bastante. Par a par, a resposta aparece.

(As dobras compartilham dados de treino, então não são vinte provas independentes. Leia “20 de 20” como um bom sinal, e não como uma probabilidade exata.)

Com um conjunto de teste só, o par é **cada caso**, e o [bootstrap](/conceitos/amostragem-e-bootstrap) dá a margem da diferença. O cuidado é com **quem** se sorteia. Se a mesma conta tem vinte linhas, as vinte contam quase a mesma história. Sorteie **contas inteiras**:

```py
rng = np.random.default_rng(28)
conta = np.repeat(np.arange(60), 20)
jeito = rng.normal(0, 1, 60)[conta]  # cada conta tem seu jeito
yt = (rng.random(1200) < 1 / (1 + np.exp(-1.5 * jeito))).astype(int)
pa = jeito + rng.normal(0, 1.0, 1200)
pb = jeito + 0.9 * rng.normal(0, 1, 60)[conta]
linhas_de = [np.flatnonzero(conta == c) for c in range(60)]

def margem(sortear):
    d = []
    for _ in range(600):
        i = sortear()
        d.append(roc_auc_score(yt[i], pa[i]) - roc_auc_score(yt[i], pb[i]))
    return np.percentile(d, [2.5, 97.5]).round(3)

print("diferença medida:", round(roc_auc_score(yt, pa) - roc_auc_score(yt, pb), 3))
print("margem sorteando linhas:", margem(lambda: rng.integers(0, 1200, 1200)))
print(
    "margem sorteando contas:",
    margem(lambda: np.concatenate([linhas_de[c] for c in rng.integers(0, 60, 60)])),
)
```

```text
diferença medida: 0.026
margem sorteando linhas: [-0.006  0.056]
margem sorteando contas: [-0.023  0.084]
```

A margem honesta é quase **o dobro** da outra. São 1.200 linhas e só **60 contas** independentes. E, nas duas, o zero está dentro: estes dados não bastam para dizer quem é melhor.

## Viés de selecionar entre muitas tentativas

Peça a mil pessoas que joguem uma moeda dez vezes. Alguém tira dez caras, e não é por talento. Com modelos, é igual. Todas as tentativas abaixo são **sorteio puro**, com AUC verdadeira de 0,50:

```py
yv = rng.integers(0, 2, 300)
for tentativas in (1, 10, 100, 1000):
    melhores = [
        max(roc_auc_score(yv, rng.random(300)) for _ in range(tentativas))
        for _ in range(max(2, 200 // tentativas))
    ]
    print(
        f"melhor de {tentativas:4} tentativas inúteis: AUC {np.mean(melhores):.3f} na validação"
    )
```

```text
melhor de    1 tentativas inúteis: AUC 0.500 na validação
melhor de   10 tentativas inúteis: AUC 0.549 na validação
melhor de  100 tentativas inúteis: AUC 0.581 na validação
melhor de 1000 tentativas inúteis: AUC 0.600 na validação
```

Quanto mais se procura, mais bonito é o vencedor, e ele não vale nada em dados novos. Três defesas:

1. **Conte e anote** todas as tentativas, e não só a vencedora.
2. Guarde um **teste** que não participa da escolha.
3. Entre dois quase empatados, prefira o mais **simples**.

> [!sim] Relate a diferença com a margem
>
> “B ganhou 0,007, com margem de −0,004 a +0,018” é honesto: pode ser zero.

> [!nao] Repetir com sementes até o seu ganhar
>
> A semente não é um botão de ajuste. Rode com cinco, mostre as cinco e fique com a média.

> [!atencao] Significativo não é importante
>
> Com um milhão de casos, uma diferença de 0,0003 pode ter margem longe do zero. Existe, e ninguém vai sentir. Pergunte as duas coisas: “é **real**?” e “é **grande o bastante** para eu trocar?”.
