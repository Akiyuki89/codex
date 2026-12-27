> [!definicao]
>
> A **atenção** deixa cada token de uma sequência **olhar para os outros** e puxar deles o que precisa. Em “o banco da praça quebrou”, a palavra “banco” dá muito peso a “praça” e sai com um vetor que quer dizer **assento**.

> [!analogia] O mural de classificados
>
> Você chega ao mural procurando “bicicleta para criança”. Isso é a **pergunta**. Cada papel tem um **título**: “bike aro 16”, “sofá”, “triciclo”. Você compara a pergunta com os títulos e dá mais atenção aos parecidos. Então lê o **conteúdo** deles. No fim, leva na cabeça uma mistura: quase tudo da bike, um pouco do triciclo, nada do sofá.

```animacao
mural-de-classificados-ml
```

## Consultas Q, chaves K e valores V

De cada token, o modelo tira três vetores, com três matrizes aprendidas:

- **Q** (*query*, consulta): o que eu procuro.
- **K** (*key*, chave): o título com que eu apareço para os outros.
- **V** (*value*, valor): o que eu entrego a quem se interessar.

Vamos fazer à mão, com números pequenos. A pergunta é a de “banco”:

```py
import torch

palavras = ["banco", "praça", "o"]
q = torch.tensor([1.0, 2.0])  # "banco" procura: lugar? dinheiro?
K = torch.tensor([[1.0, 0.0], [0.5, 2.0], [0.0, 0.1]])  # títulos
V = torch.tensor([[5.0, 5.0], [0.0, 10.0], [1.0, 1.0]])  # conteúdos

notas = K @ q  # 1. comparar
pesos = torch.softmax(notas / 2**0.5, dim=0)  # 2. virar porcentagem
for p, n, w in zip(palavras, notas, pesos):
    print(f"{p:<6} nota {n:.1f} -> peso {w:.0%}")
print(
    "banco, depois de olhar em volta:", [round(x, 2) for x in (pesos @ V).tolist()]
)  # 3. misturar
```

```text
banco  nota 1.0 -> peso 7%
praça  nota 4.5 -> peso 88%
o      nota 0.2 -> peso 4%
banco, depois de olhar em volta: [0.41, 9.25]
```

O vetor novo de “banco” ficou perto do conteúdo de “praça”. Em uma frase com “dinheiro”, a mistura seria outra. Todos os tokens fazem isso **ao mesmo tempo**, e em matriz fica assim:

```text
atenção(Q, K, V) = softmax( Q @ Kᵀ ÷ √d_k ) @ V          d_k = tamanho dos vetores Q e K
```

Quando Q, K e V saem da **mesma** sequência, chama-se **autoatenção** (*self-attention*).

## Por que dividir pela raiz de d_k

Somar muitos produtos dá números grandes. Com notas grandes, a softmax fica **teimosa**: dá quase 100% para um só, e o [gradiente quase some](/conceitos/depurar-o-treino-de-redes).

```py
torch.manual_seed(46)
for d in (4, 64, 1024):
    q, K = torch.randn(1000, 1, d), torch.randn(1000, 8, d)
    notas = (q @ K.transpose(1, 2))[:, 0]
    maior = lambda n: torch.softmax(n, 1).max(1).values.mean().item()
    print(
        f"d_k {d:4}: desvio das notas {notas.std():5.1f} | maior peso sem dividir {maior(notas):.0%} | dividindo {maior(notas / d ** 0.5):.0%}"
    )
```

```text
d_k    4: desvio das notas   2.0 | maior peso sem dividir 52% | dividindo 34%
d_k   64: desvio das notas   8.0 | maior peso sem dividir 87% | dividindo 36%
d_k 1024: desvio das notas  31.8 | maior peso sem dividir 97% | dividindo 36%
```

O desvio cresce como a **raiz** do tamanho: 2, 8, 32. Dividir por ela deixa as notas na mesma escala, com qualquer d_k.

## Softmax, máscara causal e várias cabeças

Um modelo que **escreve** não pode espiar a palavra seguinte. A **máscara causal** põe −∞ nas notas do futuro, e a softmax devolve zero ali:

```py atencao.py
def atencao(Q, K, V, mascara=None):
    notas = Q @ K.transpose(-2, -1) / K.shape[-1] ** 0.5
    if mascara is not None:
        notas = notas.masked_fill(~mascara, float("-inf"))    # False = não pode olhar
    pesos = notas.softmax(-1)
    return pesos @ V, pesos

x = torch.randn(4, 8)                                          # 4 tokens
causal = torch.ones(4, 4, dtype=torch.bool).tril()
saida, pesos = atencao(x, x, x, causal)
print(pesos.round(decimals=2))
```

```text
tensor([[1.0000, 0.0000, 0.0000, 0.0000],
        [0.0300, 0.9700, 0.0000, 0.0000],
        [0.0200, 0.0000, 0.9800, 0.0000],
        [0.1400, 0.1900, 0.1400, 0.5400]])
```

Leia por linha. O primeiro token só vê a si mesmo, com peso 1. O último vê todos. Cada linha soma 1.

Uma pergunta só é pouco: “banco” quer saber o assunto **e** o verbo da frase. As **várias cabeças** (*multi-head*) cortam o vetor em fatias, e cada fatia faz a sua pergunta:

```py atencao.py
from torch import nn

class VariasCabecas(nn.Module):
    def __init__(self, n, cabecas):
        super().__init__()
        self.cabecas, self.qkv, self.saida = cabecas, nn.Linear(n, 3 * n), nn.Linear(n, n)

    def forward(self, x, mascara=None):
        lote, tempo, n = x.shape
        q, k, v = (
            t.view(lote, tempo, self.cabecas, -1).transpose(1, 2)
            for t in self.qkv(x).chunk(3, -1)
        )  # (lote, cabeças, tempo, fatia)
        y, _ = atencao(q, k, v, mascara)
        return self.saida(y.transpose(1, 2).reshape(lote, tempo, n))  # cola as fatias e mistura

mha = VariasCabecas(32, 4)
x = torch.randn(2, 10, 32)
print("entra e sai igual:", tuple(mha(x).shape), "| cada cabeça usa", 32 // 4, "números")

q = torch.randn(2, 4, 10, 8)
m = torch.ones(10, 10, dtype=torch.bool).tril()
print(
    "igual à do PyTorch?",
    torch.allclose(
        atencao(q, q, q, m)[0],
        nn.functional.scaled_dot_product_attention(q, q, q, attn_mask=m),
        atol=1e-6,
    ),
)
```

```text
entra e sai igual: (2, 10, 32) | cada cabeça usa 8 números
igual à do PyTorch? True
```

Em um projeto, use a `scaled_dot_product_attention`. Ela faz a mesma conta com versões otimizadas.

> [!nao] Ler os pesos como explicação
>
> Peso alto diz para onde a informação foi puxada **naquela** cabeça e naquela camada. Não prova que foi esse o motivo da resposta. Há dezenas de cabeças e atalhos por fora.

> [!atencao] A conta cresce ao quadrado
>
> Cada token olha para todos: com 1.000 tokens, 1 milhão de notas por cabeça; com 10.000, 100 milhões. É por isso que textos longos custam caro, e tanta pesquisa tenta encurtar esse passo.
