> [!definicao]
>
> **Processamento de linguagem natural** (*NLP*) é fazer o computador trabalhar com texto humano. O primeiro passo é a **normalização**: decidir o que conta como **a mesma coisa** e deixar tudo em um formato só.

> [!analogia] A agenda de contatos
>
> Você tem na agenda “José”, “Jose”, “JOSÉ da oficina” e “josé ”, com um espaço no fim. São quatro contatos e **uma pessoa**. Antes de procurar o telefone, alguém precisa juntar as fichas. Só cuidado para não juntar demais: “José” e “Josué” não são o mesmo.

```animacao
agenda-de-contatos-ml
```

## Unicode, acentos e maiúsculas

Existem **duas formas** de guardar “é”: como uma peça só, ou como “e” mais um acento solto. Na tela, são idênticas:

```py
import unicodedata

a = "caf\u00e9"                                       # é em uma peça
b = "cafe\u0301"                                      # e + acento solto
print(a, b, "| iguais?", a == b, "| tamanhos:", len(a), len(b))
nfc = lambda t: unicodedata.normalize("NFC", t)       # junta em uma peça
print("depois do NFC:", nfc(a) == nfc(b))
```

```text
café café | iguais? False | tamanhos: 4 5
depois do NFC: True
```

Esse defeito aparece com textos copiados de PDF e nomes de arquivo do macOS. Passe tudo por **NFC** na entrada.

Para **buscar**, vale ir além: minúsculas e sem acento. O caminho é separar os acentos (NFD) e jogá-los fora:

```py
def chave(texto):
    separado = unicodedata.normalize("NFD", texto.casefold())
    return " ".join("".join(c for c in separado if unicodedata.category(c) != "Mn").split())

for t in ("José", "JOSÉ ", "jose", "Ação", "avó", "avô"):
    print(repr(t), "->", repr(chave(t)))
```

```text
'José' -> 'jose'
'JOSÉ ' -> 'jose'
'jose' -> 'jose'
'Ação' -> 'acao'
'avó' -> 'avo'
'avô' -> 'avo'
```

Olhe as duas últimas: **avó** e **avô** viraram a mesma coisa. Também acontece com “sábia”, “sabiá” e “sabia”. Por isso, use a chave para **comparar** e guarde o texto original para **mostrar**.

## Tokenização, lematização e stopwords

**Tokenizar** é cortar em pedaços, os **tokens**. Cortar nos espaços parece bastar, até você olhar a pontuação:

```py
import re
texto = "Não consigo pagar! Deu ERR_042 no guarda-chuva de R$ 1.250,90."
print("espaços:", texto.split())
print("regex:  ", re.findall(r"\w+(?:[-.,]\w+)*", texto))
```

```text
espaços: ['Não', 'consigo', 'pagar!', 'Deu', 'ERR_042', 'no', 'guarda-chuva', 'de', 'R$', '1.250,90.']
regex:   ['Não', 'consigo', 'pagar', 'Deu', 'ERR_042', 'no', 'guarda-chuva', 'de', 'R', '1.250,90']
```

A expressão manteve inteiros `ERR_042`, `guarda-chuva` e `1.250,90`. Cada projeto tem os seus casos: teste o corte com os **seus** textos.

**Lematizar** é levar à forma do dicionário: “pagou”, “pagando” e “pagarei” viram **pagar**. Já o **stemming** corta finais por regra, sem conhecer a língua:

```py
def radical(palavra):                                 # um stemmer de brinquedo
    for fim in ("ando", "endo", "arei", "amos", "ções", "ção", "ou", "ar", "o", "a"):
        if palavra.endswith(fim) and len(palavra) - len(fim) >= 3:
            return palavra[:-len(fim)]
    return palavra

print({p: radical(p) for p in ("pagando", "pagarei", "pagou", "pagamento", "cobranças", "fui")})
```

```text
{'pagando': 'pag', 'pagarei': 'pag', 'pagou': 'pag', 'pagamento': 'pagament', 'cobranças': 'cobranças', 'fui': 'fui'}
```

“Pagamento” escapou, “cobranças” ficou como estava, e “fui” jamais chegaria a “ir”. A lematização de verdade usa um dicionário e a frase em volta; bibliotecas como spaCy trazem modelos para o português.

**Stopwords** são palavras tão comuns que dizem pouco: “de”, “a”, “que”. Tirá-las encolhe o texto. O risco está nas listas prontas:

```py
lista_pronta = {"a", "o", "de", "que", "não", "sem", "minha", "com"}
for frase in ("não quero cancelar a minha conta", "quero cancelar a minha conta"):
    print([p for p in frase.split() if p not in lista_pronta])
```

```text
['quero', 'cancelar', 'conta']
['quero', 'cancelar', 'conta']
```

Dois pedidos **opostos** ficaram iguais. Tire “não” e “sem” da lista. Muitas vezes nem é preciso remover nada: o [TF-IDF](/conceitos/bag-of-words-tf-idf-e-bm25) já dá pouco peso ao que é comum.

## N-gramas de palavras e de caracteres

**N-grama** é um grupo de n vizinhos. Com **palavras**, guarda um pouco da ordem: “não quero” vira uma peça. Com **caracteres**, guarda pedaços da palavra:

```py
palavras = lambda t, n: [" ".join(g) for g in zip(*[t.split()[i:] for i in range(n)])]
letras = lambda t, n: [t[i:i + n] for i in range(len(t) - n + 1)]

print(palavras("não quero cancelar agora", 2))
print(letras(" boleto ", 3))
certo, errado = set(letras(" cancelamento ", 3)), set(letras(" cancelamneto ", 3))
print(f"cancelamento e cancelamneto têm {len(certo & errado)} de {len(certo)} pedaços em comum")
```

```text
['não quero', 'quero cancelar', 'cancelar agora']
[' bo', 'bol', 'ole', 'let', 'eto', 'to ']
cancelamento e cancelamneto têm 8 de 12 pedaços em comum
```

Para quem compara palavras inteiras, “cancelamneto” é uma palavra desconhecida. Para quem compara pedaços, mais da metade bate. É a base da [busca com erros de digitação](/conceitos/pratica-busca-com-erros-de-digitacao).

> [!nao] Limpar por hábito
>
> Tirar acento, número e pontuação era receita fixa. Hoje, depende. Um [modelo de linguagem](/conceitos/tokenizacao-de-texto) foi treinado com texto **cru** e perde informação se você limpar demais. A limpeza pesada é para busca por palavras e modelos clássicos.

> [!atencao] A mesma limpeza dos dois lados
>
> O documento passou pela `chave()`, e a consulta não? Nada casa, e ninguém recebe erro. Escreva **uma** função e use-a na hora de indexar **e** na hora de buscar.
