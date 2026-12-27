> [!definicao]
>
> **TF-IDF** e **BM25** dão notas às palavras de um texto. A ideia é uma só: uma palavra importa quando aparece **bastante neste texto** e **pouco nos outros**. São a base da **busca lexical**, a que procura pelas palavras exatas.

> [!analogia] O índice no fim do livro de receitas
>
> Você quer algo com **açafrão**. Ninguém folheia 400 páginas: vai ao **índice** no fim, acha “açafrão: 87, 212” e abre só essas duas. Já “sal” nem está no índice, porque aparece em quase toda receita e não ajuda a escolher nada. Palavra **rara** aponta o caminho.

```animacao
indice-do-livro-ml
```

## Bag of Words e vocabulário

O **vocabulário** é a lista de palavras conhecidas. Cada texto vira uma linha de contagens. A ordem se perde, daí o nome “saco de palavras”:

```py
import numpy as np
from sklearn.feature_extraction.text import CountVectorizer

docs = [
    "o boleto venceu e o boleto sumiu",
    "o app travou no pagamento",
    "erro no boleto do pagamento",
    "o app não abre",
]
bow = CountVectorizer(token_pattern=r"\w+")
M = bow.fit_transform(docs)
print(bow.get_feature_names_out())
print(M.toarray())
print("palavra nova na consulta:", bow.transform(["fatura"]).sum(), "coluna ativada")
```

```text
['abre' 'app' 'boleto' 'do' 'e' 'erro' 'no' 'não' 'o' 'pagamento' 'sumiu'
 'travou' 'venceu']
[[0 0 2 0 1 0 0 0 2 0 1 0 1]
 [0 1 0 0 0 0 1 0 1 1 0 1 0]
 [0 0 1 1 0 1 1 0 0 1 0 0 0]
 [1 1 0 0 0 0 0 1 1 0 0 0 0]]
palavra nova na consulta: 0 coluna ativada
```

“Fatura” não está no vocabulário e some. Para este modelo, ela não tem relação nenhuma com “boleto”.

## TF-IDF e esparsidade

**TF** é quantas vezes a palavra aparece no texto. **IDF** é a raridade: cresce quando poucos documentos a têm.

```text
idf(palavra)          = ln( total de documentos ÷ documentos com a palavra )
tf-idf(palavra, doc)  = tf(palavra, doc) × idf(palavra)
```

```py
def idf(palavra):
    return np.log(len(docs) / sum(palavra in d.split() for d in docs))

for p in ("o", "boleto", "venceu"):
    print(
        f"{p:<7} aparece em {sum(p in d.split() for d in docs)} de {len(docs)} | idf {idf(p):.2f} | tf-idf no doc 0: {docs[0].split().count(p) * idf(p):.2f}"
    )
```

```text
o       aparece em 3 de 4 | idf 0.29 | tf-idf no doc 0: 0.58
boleto  aparece em 2 de 4 | idf 0.69 | tf-idf no doc 0: 1.39
venceu  aparece em 1 de 4 | idf 1.39 | tf-idf no doc 0: 1.39
```

“O” e “boleto” aparecem duas vezes no primeiro texto, e “boleto” vale bem mais. As bibliotecas usam variações da fórmula, com um “+1” para não zerar e uma normalização do tamanho. Por isso o scikit-learn dá números diferentes destes, com a mesma ideia.

Em um conjunto real, o vocabulário tem dezenas de milhares de palavras, e cada texto usa poucas. A tabela é quase toda zero. A **matriz esparsa** guarda só os outros:

```py
rng = np.random.default_rng(43)
muitos = [" ".join(f"p{i}" for i in rng.zipf(1.3, 60) if i < 50000) for _ in range(2000)]
G = CountVectorizer(token_pattern=r"\w+").fit_transform(muitos)
print(G.shape, f"| preenchido: {G.nnz / np.prod(G.shape):.2%}")
print(
    f"cheia: {np.prod(G.shape) * 8 / 1e6:.0f} MB | esparsa: {(G.data.nbytes + G.indices.nbytes + G.indptr.nbytes) / 1e6:.1f} MB"
)
```

```text
(2000, 7294) | preenchido: 0.41%
cheia: 117 MB | esparsa: 0.7 MB
```

## Índice invertido e BM25

O **índice invertido** é o índice do livro: de cada **palavra** para a lista de documentos. Na busca, só se olha quem tem alguma palavra da consulta.

O **BM25** dá a nota. Ele corrige dois exageros:

- **Repetir satura.** A décima vez que “boleto” aparece quase não soma. O botão `k1` controla isso.
- **Texto comprido não ganha de graça.** Um documento enorme tem mais palavras por acaso. O botão `b` desconta o tamanho.

```py bm25.py
from collections import Counter, defaultdict
from math import log

class BM25:
    def __init__(self, docs, k1=1.5, b=0.75):
        self.k1, self.b, self.tam = k1, b, [len(d.split()) for d in docs]
        self.medio, self.n = sum(self.tam) / len(docs), len(docs)
        self.indice = defaultdict(dict)                       # palavra -> {documento: vezes}
        for i, d in enumerate(docs):
            for palavra, vezes in Counter(d.split()).items():
                self.indice[palavra][i] = vezes

    def buscar(self, consulta):
        notas = defaultdict(float)
        for palavra in consulta.split():
            onde = self.indice.get(palavra, {})
            idf = log(1 + (self.n - len(onde) + 0.5) / (len(onde) + 0.5))
            for i, tf in onde.items():
                freio = self.k1 * (1 - self.b + self.b * self.tam[i] / self.medio)
                notas[i] += idf * tf * (self.k1 + 1) / (tf + freio)
        return sorted(notas.items(), key=lambda x: -x[1])

busca = BM25(docs)
print("índice de 'boleto':", busca.indice["boleto"])
for i, nota in busca.buscar("erro no pagamento"):
    print(f"{nota:.2f}  {docs[i]}")
```

```text
índice de 'boleto': {0: 2, 2: 1}
2.65  erro no boleto do pagamento
1.42  o app travou no pagamento
```

Dois documentos nem foram olhados. Veja a repetição perdendo força:

```py
um = BM25(["boleto " * v + "x " * (20 - v) for v in (1, 2, 5, 15)] + ["y"] * 16)
print("boleto 1, 2, 5 e 15 vezes:", [round(n, 2) for _, n in sorted(um.buscar("boleto"))])
```

```text
boleto 1, 2, 5 e 15 vezes: [0.64, 1.09, 1.91, 2.88]
```

Quinze vezes mais repetição não deu nem cinco vezes mais nota.

| | Acerta em | Tropeça em |
| --- | --- | --- |
| Busca lexical (BM25) | Códigos, nomes, siglas, termos exatos | Sinônimos: “fatura” não acha “boleto” |
| [Busca densa](/conceitos/embeddings) | Sentido parecido com outras palavras | Códigos e nomes raros |

> [!sim] Comece pelo BM25
>
> Não precisa de treino, explica por que cada resultado veio e já vem pronto em motores de busca como Elasticsearch e OpenSearch. É o adversário que a busca com embeddings tem de vencer, e as duas juntas costumam ser melhores: é a [busca híbrida](/conceitos/candidatos-da-busca-hibrida).

> [!atencao] A nota do BM25 não é porcentagem
>
> Um 7,2 não quer dizer nada sozinho, e as notas de duas consultas não se comparam. Só a **ordem** dentro da mesma busca interessa. Definir um corte fixo, como “só acima de 5”, quebra assim que o acervo muda.
