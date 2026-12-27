> [!definicao]
>
> Uma rede trabalha com **tabelas retangulares**, e textos têm tamanhos diferentes. **Montar a sequência** é encaixar todos no mesmo tamanho e dizer ao modelo **o que é texto e o que é enchimento**.

> [!analogia] Caixas de sapato com papel amassado
>
> A loja despacha tudo em caixas iguais. Sapato pequeno vai com **papel amassado** para não sacudir, e a etiqueta avisa: “papel, **não é produto**”. Três pares de meia? Vão juntos em **uma caixa só**, com divisória. Bota de cano alto que não cabe? Alguém decide o que fica de fora.

```animacao
caixas-de-sapato-ml
```

## IDs, máscaras e posições

```py
import torch

frases = [[12, 7, 45, 9], [33, 8], [5, 21, 60, 2, 14, 71]]
PAD, FIM = 0, 1
maior = max(map(len, frases))
ids = torch.tensor([f + [PAD] * (maior - len(f)) for f in frases])
mascara = (ids != PAD).long()
posicoes = (mascara.cumsum(1) - 1).clamp(min=0)
print("ids:\n", ids, "\nmáscara:\n", mascara, "\nposições:\n", posicoes, sep="")
```

```text
ids:
tensor([[12,  7, 45,  9,  0,  0],
        [33,  8,  0,  0,  0,  0],
        [ 5, 21, 60,  2, 14, 71]])
máscara:
tensor([[1, 1, 1, 1, 0, 0],
        [1, 1, 0, 0, 0, 0],
        [1, 1, 1, 1, 1, 1]])
posições:
tensor([[0, 1, 2, 3, 3, 3],
        [0, 1, 1, 1, 1, 1],
        [0, 1, 2, 3, 4, 5]])
```

- **IDs**: os números do [tokenizador](/conceitos/tokenizacao-de-texto).
- **Máscara** (*attention mask*): 1 para texto, 0 para enchimento. Sem ela, a frase curta seria lida com quatro zeros no fim.
- **Posições**: em que lugar da frase o token está. A atenção não sabe a ordem sozinha.

Dá para completar à **direita** ou à **esquerda**. Para **gerar** texto em lote, use a esquerda: o próximo token vem depois do último, e o último precisa ser texto, e não enchimento.

## Padding, truncamento e packing

Quanto se perde com enchimento? Junte textos de tamanhos parecidos e compare:

```py
torch.manual_seed(45)
tam = (
    (torch.randn(1024).mul(0.8).add(4).exp()).clamp(4, 512).long()
)  # textos curtos e alguns longos

def desperdicio(tamanhos, lote=16):
    grupos = tamanhos.split(lote)
    return 1 - tamanhos.sum().item() / sum(len(g) * g.max().item() for g in grupos)

print(f"lotes sorteados:           {desperdicio(tam):.0%} é enchimento")
print(f"agrupados por tamanho:     {desperdicio(tam.sort().values):.0%}")
print(f"todos completados até 512: {1 - tam.sum().item() / (512 * len(tam)):.0%}")
```

```text
lotes sorteados:           69% é enchimento
agrupados por tamanho:     5%
todos completados até 512: 86%
```

**Truncar** é cortar no limite. O corte padrão joga fora o **fim**, e o fim de um chamado pode ser justamente “então quero cancelar”. Alternativas: cortar o meio, guardar começo e fim ou dividir em [pedaços](/conceitos/chunking).

**Packing** enche a caixa com vários textos curtos. É comum no treino de modelos de linguagem:

```py
def empacotar(frases, tamanho):
    fila = [t for f in frases for t in f + [FIM]]  # FIM separa os documentos
    return torch.tensor(fila[: len(fila) // tamanho * tamanho]).view(-1, tamanho)

print(empacotar(frases, 5))
```

```text
tensor([[12,  7, 45,  9,  1],
        [33,  8,  1,  5, 21],
        [60,  2, 14, 71,  1]])
```

Nenhum enchimento. Quinze tokens viraram três linhas cheias.

## Separação de documentos e alvos deslocados

Para aprender a **prever o próximo token**, o alvo é a própria entrada, uma casa à frente:

```py
linha = torch.tensor([12, 7, 45, 9, FIM])
entrada, alvo = linha[:-1], linha[1:]
for e, a in zip(entrada.tolist(), alvo.tolist()):
    print(f"depois de {e:2} vem {a}")
```

```text
depois de 12 vem 7
depois de  7 vem 45
depois de 45 vem 9
depois de  9 vem 1
```

O enchimento não pode virar lição. O PyTorch ignora o alvo **−100**:

```py
from torch import nn

torch.manual_seed(0)
alvos = torch.where(mascara[:, 1:] == 1, ids[:, 1:], -100)
logits = torch.randn(3, maior - 1, 80)
print(alvos)
print(
    "com o enchimento valendo: ",
    round(nn.functional.cross_entropy(logits.flatten(0, 1), ids[:, 1:].flatten()).item(), 3),
)
print(
    "ignorando o enchimento:   ",
    round(
        nn.functional.cross_entropy(
            logits.flatten(0, 1), alvos.flatten(), ignore_index=-100
        ).item(),
        3,
    ),
)
```

```text
tensor([[   7,   45,    9, -100, -100],
        [   8, -100, -100, -100, -100],
        [  21,   60,    2,   14,   71]])
com o enchimento valendo:  5.125
ignorando o enchimento:    5.106
```

No packing há outra decisão. O texto B está na mesma caixa que o A: B pode **olhar** para A? Com uma máscara em blocos, cada documento só enxerga a si mesmo:

```py
doc = torch.tensor([0, 0, 0, 1, 1, 2])  # a que documento cada token pertence
pode = (doc[:, None] == doc[None]) & torch.ones(
    6, 6, dtype=torch.bool
).tril()  # mesmo documento e só para trás
print(pode.int())
```

```text
tensor([[1, 0, 0, 0, 0, 0],
        [1, 1, 0, 0, 0, 0],
        [1, 1, 1, 0, 0, 0],
        [0, 0, 0, 1, 0, 0],
        [0, 0, 0, 1, 1, 0],
        [0, 0, 0, 0, 0, 1]], dtype=torch.int32)
```

Sem essa máscara, o modelo aprende a ligar textos que caíram juntos por acaso. Muitos treinos aceitam isso e contam com o token de fim para avisar que o assunto mudou. O que não pode faltar é o **separador**.

> [!sim] Desenhe um lote e volte ao texto
>
> Imprima uma linha de IDs, decodifique e confira: há separador? O alvo está uma casa à frente? A máscara cobre só o texto? Cinco minutos aqui evitam um treino inteiro aprendendo a escrever enchimento.

> [!atencao] Deslocar duas vezes
>
> Muitas bibliotecas já deslocam os alvos **por dentro**: você passa os mesmos IDs como entrada e como rótulo. Se deslocar também, o modelo aprende a prever **dois** passos à frente. A perda cai normalmente, e o texto gerado sai estranho.
