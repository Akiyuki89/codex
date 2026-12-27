> [!definicao]
>
> Uma **métrica de busca** transforma uma lista de resultados num número. O **@K** quer dizer “olhando só os K primeiros”.

> [!analogia] Os três filhos no parquinho
>
> Hora de ir embora. A mãe chama, e cinco crianças vêm correndo. **Veio algum filho meu?** (hit). **Das cinco, quantas são minhas?** (precisão). **Dos meus três, quantos vieram?** (recall). **O primeiro meu chegou em que lugar?** (MRR). A cena é a mesma, e cada pergunta tem uma resposta diferente.

```animacao
tres-filhos-no-parquinho-ml
```

## A lista do exemplo

A busca devolveu cinco trechos, nesta ordem: `x`, `A`, `y`, `B`, `z`. Os relevantes são **três**: `A`, `B` e `C`. O `C` não veio. As notas de relevância são A=1, B=2 e C=2.

| Lugar | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- |
| Trecho | x | **A** | y | **B** | z |
| Relevância | 0 | 1 | 0 | 2 | 0 |

## Hit, precisão e recall

```text
Hit@5       = veio algum relevante?          sim, então 1
Precision@5 = relevantes que vieram / 5      2 / 5 = 0,40
Recall@5    = relevantes que vieram / todos  2 / 3 = 0,67
```

O Hit serve quando **um** trecho já responde. O recall serve quando você precisa de **todos**, como em “liste as exceções”. A precisão diz quanto lixo vai para o contexto.

A precisão tem uma armadilha: se a pergunta só tem um trecho relevante, o máximo possível em 5 é 1/5. Uma média de 0,20 pode ser **perfeita**.

## MRR: o primeiro acerto

O **MRR** (*Mean Reciprocal Rank*) usa 1 dividido pelo lugar do primeiro acerto. Aqui, `A` está em 2º: 1/2 = 0,50. O “M” é a média entre as perguntas.

Cair do 1º para o 2º custa metade. Cair do 9º para o 10º quase não custa. Combina com uma pessoa que lê de cima para baixo e para no primeiro que serve. Ele ignora tudo o que vem depois.

## DCG e NDCG: relevância e lugar

O **DCG** soma as relevâncias, e cada lugar vale um pouco menos que o anterior:

```text
DCG = Σ  relevância do lugar i / log2(i + 1)
```

O `log2` faz o desconto crescer devagar: divide por 1 no 1º lugar, por 1,58 no 2º, por 2 no 3º, por 2,32 no 4º.

- **DCG** da nossa lista: 1/1,58 + 2/2,32 = 0,63 + 0,86 = **1,49**
- **Ideal**, com a ordem B, C, A: 2/1 + 2/1,58 + 1/2 = 2 + 1,26 + 0,5 = **3,76**
- **NDCG** = 1,49 / 3,76 = **0,40**

O “N” é de normalizado: dividir pelo ideal deixa tudo entre 0 e 1. Existe outra versão, que usa `2^relevância − 1` em cima da fração e pesa mais as notas altas. Diga qual você usa.

## O mesmo, em Python

```py metricas.py
import math

def hit(lista, rel, k): return float(any(i in rel for i in lista[:k]))
def precisao(lista, rel, k): return sum(i in rel for i in lista[:k]) / k
def recall(lista, rel, k): return sum(i in rel for i in lista[:k]) / len(rel)

def rr(lista, rel):                                   # a média disto é o MRR
    return next((1 / n for n, i in enumerate(lista, 1) if i in rel), 0.0)

def ndcg(lista, rel, k):                              # rel: {id: relevância}
    dcg = lambda notas: sum(r / math.log2(n + 1) for n, r in enumerate(notas, 1))
    ideal = dcg(sorted(rel.values(), reverse=True)[:k])
    return dcg([rel.get(i, 0) for i in lista[:k]]) / ideal
```

```py medir.py
from metricas import hit, precisao, recall, rr, ndcg

lista, rel = ["x", "A", "y", "B", "z"], {"A": 1, "B": 2, "C": 2}
print(
    f"Hit@5 {hit(lista, rel, 5):.0f} | P@5 {precisao(lista, rel, 5):.2f} | R@5 {recall(lista, rel, 5):.2f}"
    f" | RR {rr(lista, rel):.2f} | NDCG@5 {ndcg(lista, rel, 5):.2f}"
)

from sklearn.metrics import ndcg_score  # conferir com uma biblioteca

todos = lista + ["C"]
print(
    "scikit-learn:",
    round(ndcg_score([[rel.get(i, 0) for i in todos]], [[6, 5, 4, 3, 2, 1]], k=5), 2),
)
```

```text
Hit@5 1 | P@5 0.40 | R@5 0.67 | RR 0.50 | NDCG@5 0.40
scikit-learn: 0.4
```

## Qual olhar

| Situação | Métrica principal |
| --- | --- |
| Um trecho responde, e o modelo lê os 5 | Hit@5 ou Recall@5 |
| A pessoa vê a lista e clica | MRR ou NDCG |
| Pergunta que precisa de todas as partes | Recall@K |
| Contexto caro ou pequeno | Precision@K |

Escolha **uma** principal antes de comparar. As outras ajudam a entender.

> [!nao] Tirar as perguntas sem resposta da vista
>
> Elas não entram nessas contas, porque não têm relevantes: `recall` dividiria por zero. Meça à parte, em [abstenção](/conceitos/medir-abstencao). Não as esconda.

> [!atencao] Diga o K que o sistema usa
>
> Um Recall@50 lindo não ajuda se só 5 trechos vão para o contexto. Meça no K dos **candidatos** e no K do **corte final**. A diferença entre os dois mostra se o problema é achar ou ordenar.
