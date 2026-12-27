> [!definicao]
>
> **Tokenizar** para um modelo de linguagem é trocar o texto por uma **lista de números**, um para cada pedaço de um **vocabulário** fixo. O pedaço é o **token**: pode ser uma palavra, um trecho dela, um sinal ou um byte.

> [!analogia] Notas e moedas
>
> Com notas de 100, 50 e 10 e moedas de 1, você paga **qualquer** valor. Valores comuns saem em **poucas notas**; os esquisitos, em um punhado de moedas. Não existe nota de 137, e ninguém fica sem pagar 137. Palavra comum é uma nota só. Palavra rara sai em moedas.

```animacao
notas-e-moedas-ml
```

## Bytes, caracteres, palavras e subpalavras

```py
texto = "Reagendamento não autorizado 😕"
print("palavras:  ", len(texto.split()), texto.split())
print("caracteres:", len(texto))
print("bytes:     ", len(texto.encode()), list("ã".encode()), list("😕".encode()))
```

```text
palavras:   4 ['Reagendamento', 'não', 'autorizado', '😕']
caracteres: 30
bytes:      34 [195, 163] [240, 159, 152, 149]
```

| Pedaço | Vocabulário | Problema |
| --- | --- | --- |
| Palavra | Centenas de milhares | “Reagendamento” pode não estar nele |
| Caractere | Milhares, com todas as escritas | Fila longa |
| Byte | 256, cobre qualquer texto | Fila mais longa ainda; “ã” são 2 bytes, e o emoji, 4 |
| **Subpalavra** | Dezenas a centenas de milhares | O meio-termo que quase todos usam |

## BPE, WordPiece e Unigram

O **BPE** (*byte pair encoding*) começa com pedaços mínimos e repete: ache o **par de vizinhos** mais frequente e **junte**. Cada junção vira uma nota nova. Vamos treinar um:

```py bpe.py
from collections import Counter

def junta(pedacos, par):
    saida, i = [], 0
    while i < len(pedacos):
        if tuple(pedacos[i : i + 2]) == par:
            saida.append(pedacos[i] + pedacos[i + 1])
            i += 2
        else:
            saida.append(pedacos[i])
            i += 1
    return saida

def treinar_bpe(texto, juncoes):
    palavras = Counter(" " + p for p in texto.split())  # o espaço vai junto da palavra
    cortes, regras = {p: list(p) for p in palavras}, []
    for _ in range(juncoes):
        pares = Counter()
        for p, vezes in palavras.items():
            for par in zip(cortes[p], cortes[p][1:]):
                pares[par] += vezes
        melhor = max(pares, key=lambda par: (pares[par], par))
        regras.append(melhor)
        cortes = {p: junta(c, melhor) for p, c in cortes.items()}
    return regras

def cortar(texto, regras):
    saida = []
    for p in texto.split():
        c = list(" " + p)
        for r in regras:  # aplica na ordem em que aprendeu
            c = junta(c, r)
        saida += c
    return saida

corpus = (
    "cancelar pagamento cancelamento agendamento pagar agendar cancelar agendamento pagamento não autorizado autorizar "
    * 5
)
regras = treinar_bpe(corpus, 25)
print("primeiras junções:", ["+".join(r) for r in regras[:6]])
for t in ("cancelar pagamento", "reagendamento", "xpto"):
    print(t, "->", cortar(t, regras))
```

```text
primeiras junções: ['e+n', 't+o', 'a+g', 'm+en', 'men+to', 'a+r']
cancelar pagamento -> [' cancelar', ' pagamento']
reagendamento -> [' ', 'r', 'e', 'agend', 'amento']
xpto -> [' ', 'x', 'p', 'to']
```

“Reagendamento” nunca apareceu no treino e saiu em poucos pedaços conhecidos. “Xpto” saiu quase todo em moedas.

Os outros dois também usam subpalavras:

| Receita | Como escolhe os pedaços | Como corta |
| --- | --- | --- |
| **BPE** | Junta o par **mais frequente** | Repete as junções, na ordem |
| **WordPiece** | Junta o par que aparece junto **mais do que o acaso** explicaria | Pega o maior pedaço que cabe, da esquerda para a direita |
| **Unigram** | Começa com muitos pedaços e **tira** os menos úteis | Testa os cortes possíveis e fica com o mais provável |

O corte do WordPiece cabe em poucas linhas. O `##` quer dizer “continua a palavra”:

```py
def wordpiece(palavra, vocab):
    saida, i = [], 0
    while i < len(palavra):
        for fim in range(len(palavra), i, -1):  # do maior para o menor
            pedaco = ("##" if i else "") + palavra[i:fim]
            if pedaco in vocab:
                saida.append(pedaco)
                i = fim
                break
        else:
            return ["[UNK]"]  # não coube: desconhecida
    return saida

vocab = {"cancel", "##ar", "##amento", "agenda", "##mento", "re", "##agenda", "##s"}
print(
    wordpiece("cancelamentos", vocab),
    wordpiece("reagendamento", vocab),
    wordpiece("xpto", vocab),
)
```

```text
['cancel', '##amento', '##s'] ['re', '##agenda', '##mento'] ['[UNK]']
```

E o Unigram compara cortes pela probabilidade, que é o produto das chances dos pedaços:

```py
from math import log

chance = {
    "cancela": 0.02,
    "mento": 0.03,
    "cancel": 0.01,
    "amento": 0.02,
    "cance": 0.001,
    "lamento": 0.004,
}
cortes = [["cancela", "mento"], ["cancel", "amento"], ["cance", "lamento"]]
for c in sorted(cortes, key=lambda c: -sum(log(chance[p]) for p in c)):
    print(c, round(sum(log(chance[p]) for p in c), 2))
```

```text
['cancela', 'mento'] -7.42
['cancel', 'amento'] -8.52
['cance', 'lamento'] -12.43
```

**SentencePiece** é um nome que você vai encontrar junto destes. É uma **ferramenta**, que treina BPE ou Unigram direto no texto cru, tratando o espaço como um caractere comum.

## Tokens especiais e desconhecidos

Alguns números não são texto. São **sinais** para o modelo:

- **Começo e fim** (`<s>`, `</s>`, `<|endoftext|>`): onde um documento começa e acaba.
- **Enchimento** (`<pad>`): [completa](/conceitos/sequencias-mascaras-e-padding) as sequências curtas.
- **Lacuna** (`[MASK]`): a palavra escondida que o modelo tenta adivinhar.
- **Papéis de conversa**: marcam o que é instrução e o que é fala do usuário, nos [templates de chat](/conceitos/prompts-para-llms).
- **Desconhecido** (`[UNK]`): o vocabulário não cobre isto. A informação **se perdeu**: dois nomes diferentes viram o mesmo `[UNK]`. Tokenizadores que descem até o **byte** não precisam dele.

> [!nao] Trocar o tokenizador e manter o modelo
>
> O número 532 é “pagar” para um e “céu” para outro. O tokenizador é parte do modelo, como a tabela de uma cifra. Use sempre o par que foi treinado junto.

> [!atencao] Por que o modelo tropeça em contar letras
>
> Para você, “pagamento” são 9 letras. Para ele, pode ser um token só, um número sem letras visíveis. Perguntas sobre letras, rimas e inversões mexem com algo que ele **não enxerga** diretamente.
