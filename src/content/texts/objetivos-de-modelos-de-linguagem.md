> [!definicao]
>
> Um **modelo de linguagem** dá uma **probabilidade** a cada pedaço de texto. Ele aprende com um de dois exercícios: **prever o próximo token** ou **preencher lacunas**. O gabarito já está no próprio texto, e isso se chama **aprendizado autossupervisionado**.

> [!analogia] Continuar a música
>
> Alguém canta “parabéns pra ___”, e você completa. Só conhece o que veio **antes**. É o treino do repentista. Agora pegue uma letra de música com um borrão no meio: “parabéns ███ você”. Aqui você olha **antes e depois**. É outro exercício e ensina outra coisa. Nos dois, basta ter a letra da música para conferir.

```animacao
continuar-a-musica-ml
```

## Prever o próximo token

Cada posição do texto vira uma questão. Uma frase de 5 tokens dá 4 exercícios de uma vez:

```py
import torch
from torch import nn

frase = "o boleto venceu ontem cedo".split()
for i in range(1, len(frase)):
    print(f"{' '.join(frase[:i]):<24} -> {frase[i]}")
```

```text
o                        -> boleto
o boleto                 -> venceu
o boleto venceu          -> ontem
o boleto venceu ontem    -> cedo
```

A perda é a [entropia cruzada](/conceitos/funcoes-de-perda): a surpresa do modelo com a palavra certa. Deu 90% de chance para ela? Perda pequena. Deu 1%? Perda grande. É o treino dos [decoders](/conceitos/familias-de-transformers), e ele ensina a **gerar**.

## Preencher lacunas

No **masked language modeling** (*MLM*), do BERT, cerca de 15% dos tokens são escolhidos. Deles, 80% viram `[MASK]`, 10% viram uma palavra sorteada e 10% ficam como estão. A perda só conta **nos escolhidos**.

```py
MASCARA, VOCAB = 4, 1000

def esconder(ids, gerador, parte=0.15):
    alvo, entrada = ids.clone(), ids.clone()
    escolhidos = torch.rand(ids.shape, generator=gerador) < parte
    alvo[~escolhidos] = -100  # fora dos escolhidos, a perda ignora
    r = torch.rand(ids.shape, generator=gerador)
    entrada[escolhidos & (r < 0.8)] = MASCARA
    troca = escolhidos & (r >= 0.8) & (r < 0.9)
    entrada[troca] = torch.randint(5, VOCAB, ids.shape, generator=gerador)[troca]
    return entrada, alvo

g = torch.Generator().manual_seed(47)
ids = torch.randint(5, VOCAB, (200, 64), generator=g)
entrada, alvo = esconder(ids, g)
esc = alvo != -100
print(
    f"escolhidos {esc.float().mean():.1%} | viraram máscara {(entrada[esc] == MASCARA).float().mean():.0%} | ficaram iguais {(entrada[esc] == ids[esc]).float().mean():.0%}"
)
```

```text
escolhidos 14.9% | viraram máscara 81% | ficaram iguais 9%
```

Por que não trocar todos por `[MASK]`? Porque no uso real não existe `[MASK]`, e o modelo precisa aprender a olhar com atenção para palavras **normais** também.

| | Próximo token | Lacuna |
| --- | --- | --- |
| Vê | Só o passado | Os dois lados |
| Exercícios por frase | Todas as posições | Cerca de 15% |
| Forma | Quem escreve | Quem entende e classifica |

## Entropia cruzada e perplexidade

A **perplexidade** traduz a perda para uma quantidade que dá para imaginar:

```text
perplexidade = exp( perda média por token )
```

Perplexidade 10 quer dizer: o modelo está tão em dúvida quanto alguém escolhendo entre **10 opções iguais**. Menor é melhor, e 1 seria certeza absoluta sempre certa.

```py
for nome, p in [("certeza", 0.99), ("bom palpite", 0.5), ("dado de 6 lados", 1 / 6)]:
    perda = -torch.log(torch.tensor(p))
    print(f"{nome:<16} perda {perda:.3f} | perplexidade {perda.exp():.2f}")
```

```text
certeza          perda 0.010 | perplexidade 1.01
bom palpite      perda 0.693 | perplexidade 2.00
dado de 6 lados  perda 1.792 | perplexidade 6.00
```

Agora a armadilha. Vamos medir o **mesmo texto** com dois modelos bobos, que só conhecem a frequência de cada pedaço. Um usa letras, o outro, palavras:

```py
from collections import Counter
from math import exp, log

texto = (
    "o cliente pagou o boleto e o cliente pediu a nota . a loja enviou a nota e o cliente agradeceu . "
) * 20

for nome, tokens in [("letras", list(texto)), ("palavras", texto.split())]:
    f = Counter(tokens)
    n = len(tokens)
    perda = -sum(c * log(c / n) for c in f.values()) / n
    bits = perda * n / log(2) / len(texto)  # soma total, dividida pelas letras do texto
    print(
        f"{nome:<9} {n:5} tokens | perplexidade {exp(perda):5.2f} | bits por letra {bits:.2f}"
    )
```

```text
letras     1940 tokens | perplexidade 12.12 | bits por letra 3.60
palavras    440 tokens | perplexidade 10.49 | bits por letra 0.77
```

As perplexidades parecem vizinhas, 12 e 10. Só que a primeira é uma dúvida **por letra**, e a segunda, **por palavra**, e uma palavra carrega várias letras. Na mesma régua, o modelo de palavras gasta 0,77 bit por letra, e o de letras, 3,60.

A régua comum é **bits por caractere**: some a surpresa do texto inteiro e divida pelo número de letras, que é igual para todos.

> [!nao] Comparar perplexidades de artigos diferentes
>
> Outro tokenizador, outro texto de teste, outro tamanho de contexto: qualquer um dos três muda o número. Só compare o que foi medido **no mesmo texto**, com a **mesma conta**.

> [!atencao] Perplexidade baixa não é resposta boa
>
> Ela mede o quanto o modelo acha o texto **previsível**. Não mede se ele diz a verdade, se segue instruções ou se é útil. Use-a para acompanhar o treino, e avalie a tarefa com [medidas da tarefa](/conceitos/rubrica-de-resposta-gerada).
