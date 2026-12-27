> [!definicao]
>
> Um **embedding** é um item transformado em uma **lista de números**, de um jeito que itens de **sentido parecido** ficam **perto** um do outro. Com palavras, o computador passa a perceber que “boleto” e “fatura” têm a ver, coisa que a [busca por palavras](/conceitos/bag-of-words-tf-idf-e-bm25) não vê.

> [!analogia] As prateleiras do supermercado
>
> Você procura **molho de tomate** e não sabe a palavra na língua do país. Vai até o **macarrão** e olha em volta: está ali do lado. Ninguém escreveu a definição de molho na prateleira. O lugar já conta o que a coisa é: perto do macarrão, longe do sabão em pó. O embedding é o **endereço** da palavra na loja.

```animacao
prateleiras-do-mercado-ml
```

## Word2Vec, GloVe e FastText

Quem decide os endereços? Os **vizinhos**. Palavras que aparecem nas mesmas companhias têm sentido parecido: “comi uma ___ madura” aceita manga e banana, e não aceita ônibus.

O **Word2Vec** transforma isso em um jogo: dada uma palavra, adivinhe se outra é vizinha dela **de verdade** ou se foi **sorteada**. Vamos treinar um em miniatura, com frases montadas por moldes:

```py w2v.py
import random, torch
from torch import nn

moldes = {
    "comi uma {} madura no café": ["manga", "banana", "goiaba", "pera"],
    "comprei {} doce na feira": ["manga", "banana", "goiaba", "pera"],
    "a {} caiu do pé no quintal": ["manga", "banana", "goiaba", "pera"],
    "peguei o {} cheio na avenida": ["ônibus", "metrô", "trem", "bonde"],
    "perdi o {} das sete": ["ônibus", "metrô", "trem", "bonde"],
    "o {} atrasou na estação": ["ônibus", "metrô", "trem", "bonde"],
    "paguei a {} vencida no banco": ["conta", "fatura", "multa", "parcela"],
    "chegou outra {} com juros": ["conta", "fatura", "multa", "parcela"],
}
frases = [m.format(p).split() for m, ps in moldes.items() for p in ps]
vocab = {p: i for i, p in enumerate(sorted({p for f in frases for p in f}))}
pares = [
    (vocab[f[i]], vocab[f[j]])
    for f in frases
    for i in range(len(f))
    for j in range(max(0, i - 2), min(len(f), i + 3))
    if i != j
]

torch.manual_seed(44)
dentro, fora = nn.Embedding(len(vocab), 16), nn.Embedding(len(vocab), 16)
otim = torch.optim.Adam([*dentro.parameters(), *fora.parameters()], lr=0.01)
centro, vizinha = torch.tensor(pares).T
for _ in range(600):
    falsas = torch.randint(0, len(vocab), (len(pares), 5))  # 5 sorteadas para cada vizinha real
    v = dentro(centro)
    real = (v * fora(vizinha)).sum(1)
    falso = (v[:, None] * fora(falsas)).sum(2)
    perda = -(nn.functional.logsigmoid(real).mean() + nn.functional.logsigmoid(-falso).mean())
    otim.zero_grad()
    perda.backward()
    otim.step()

nomes = list(vocab)
E = nn.functional.normalize(dentro.weight.detach(), dim=1)

def parecidas(p, k=3):
    nota = E @ E[vocab[p]]
    nota[vocab[p]] = -1
    return [nomes[i] for i in nota.topk(k).indices]

print(len(frases), "frases |", len(vocab), "palavras |", len(pares), "pares de vizinhas")
for p in ("manga", "metrô", "fatura"):
    print(f"{p}: {parecidas(p)}")
```

```text
32 frases | 42 palavras | 528 pares de vizinhas
manga: ['banana', 'pera', 'pé']
metrô: ['bonde', 'trem', 'ônibus']
fatura: ['conta', 'multa', 'parcela']
```

Ninguém disse o que é fruta. Os grupos saíram da **companhia**. O “pé” entre as frutas também: ele não é parente da manga, e anda com ela. Com 32 frases, companhia e parentesco ainda se misturam.

O Word2Vec tem dois primos famosos:

| | Como aprende | Ponto forte |
| --- | --- | --- |
| **Word2Vec** | Adivinha vizinhas, janela por janela | Direto e rápido |
| **GloVe** | Conta quantas vezes cada par anda junto no texto todo e ajusta vetores para reproduzir essas contagens | Usa a estatística do conjunto inteiro |
| **FastText** | Soma vetores de **pedaços** da palavra (`<ban`, `anan`…) | Dá vetor até para palavra nova ou com erro |

## Embeddings contextuais

Os três têm um limite: **uma palavra, um endereço**. E “banco”? O da praça e o do dinheiro dividem a mesma prateleira.

Um **embedding contextual** ajusta o vetor conforme a frase. A ideia em miniatura: misture a palavra com as companheiras **de hoje**.

```py
v = {
    "banco": [1.0, 1.0],
    "praça": [0.0, 2.0],
    "sentei": [0.2, 1.5],
    "dinheiro": [2.0, 0.0],
    "saquei": [1.6, 0.1],
}
v = {k: torch.tensor(x) for k, x in v.items()}  # eixo 1: finanças, eixo 2: lugar para sentar

def no_contexto(palavra, frase):
    return sum(v[p] for p in frase) / len(frase) * 0.5 + v[palavra] * 0.5

praca = no_contexto("banco", ["sentei", "banco", "praça"])
grana = no_contexto("banco", ["saquei", "dinheiro", "banco"])
print(
    "banco na praça:",
    [round(x, 2) for x in praca.tolist()],
    "| banco do dinheiro:",
    [round(x, 2) for x in grana.tolist()],
)
```

```text
banco na praça: [0.7, 1.25] | banco do dinheiro: [1.27, 0.68]
```

A mesma palavra saiu com dois vetores. Nos modelos de verdade, quem decide **quanto** cada companheira pesa é a [atenção](/conceitos/atencao-em-transformers), em várias camadas.

## Pooling e vetores de sentença

Para comparar **frases**, é preciso um vetor por frase, e o modelo entrega um por token. Juntar vários em um se chama **pooling**:

- **Média**: a soma dos vetores dividida pela quantidade. Muito usada.
- **Token especial**: usa o vetor de um token posto no começo para resumir a frase, o `[CLS]`.
- **Máximo**: o maior valor de cada posição.

A pegadinha é o [enchimento](/conceitos/sequencias-mascaras-e-padding), que não pode entrar na média:

```py
tokens = torch.tensor(
    [[[1.0, 3.0], [3.0, 1.0], [0.0, 0.0], [0.0, 0.0]]]
)  # 2 tokens reais e 2 de enchimento
mascara = torch.tensor([[1, 1, 0, 0]])[..., None]
print("média errada:", tokens.mean(1).tolist())
print("com máscara: ", ((tokens * mascara).sum(1) / mascara.sum(1)).tolist())
```

```text
média errada: [[1.0, 1.0]]
com máscara:  [[2.0, 2.0]]
```

Tirar a média de um modelo de palavras costuma dar um vetor de frase fraco. Os bons modelos de frases são treinados **para isso**, com pares de frases, no [aprendizado contrastivo](/conceitos/aprendizado-contrastivo).

> [!nao] Misturar vetores de modelos diferentes
>
> Cada modelo monta a própria loja. O endereço “corredor 3” de uma não vale na outra, mesmo com vetores do mesmo tamanho. Trocou o modelo? Recalcule **todos** os vetores.

> [!atencao] Perto não quer dizer igual
>
> “Quero cancelar” e “não quero cancelar” andam com as mesmas companhias e podem ficar bem próximos. O mesmo vale para “quente” e “frio”. Embedding mede **assunto** melhor do que mede **concordância**.
