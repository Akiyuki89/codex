> [!definicao]
>
> O **custo em tokens** é quantos [pedaços](/conceitos/tokenizacao-de-texto) um texto ocupa. Ele decide três coisas: o **preço** da chamada, o **tempo** de resposta e se o texto **cabe** na janela do modelo.

> [!analogia] O telegrama
>
> Antigamente, o telegrama era cobrado **por palavra**. Ninguém escrevia “venho por meio desta informar que chegarei na segunda-feira”. Escrevia “CHEGO SEGUNDA”. Só que cortar demais dava confusão: “CHEGO SEGUNDA” de manhã ou de noite? A arte era tirar o **enfeite** e deixar o que **decide**.

```animacao
telegrama-ml
```

## Tokens por palavra em português

Vamos medir com dois tokenizadores públicos e gratuitos: o do **GPT-2**, treinado com textos em inglês, e o do **BERTimbau**, feito para o português.

```py contar.py
from huggingface_hub import hf_hub_download
from tokenizers import Tokenizer
import re

gpt2 = Tokenizer.from_file(
    hf_hub_download(
        "openai-community/gpt2",
        "tokenizer.json",
        revision="607a30d783dfa663caf39e06633721c8d4cfcd7e",
    )
).compile()
arquivo = hf_hub_download(
    "neuralmind/bert-base-portuguese-cased",
    "vocab.txt",
    revision="94d69c95f98f7d5b2a8700c420230ae10def0baa",
)
vocab = set(open(arquivo, encoding="utf-8").read().split("\n"))

def bertimbau(texto):  # WordPiece: o maior pedaço que cabe
    saida = []
    for palavra in re.findall(r"\w+|[^\w\s]", texto.replace("_", " _ ")):
        i, partes = 0, []
        while i < len(palavra):
            fim = next(
                (
                    f
                    for f in range(len(palavra), i, -1)
                    if ("##" if i else "") + palavra[i:f] in vocab
                ),
                None,
            )
            if fim is None:
                partes = ["[UNK]"]
                break
            partes.append(("##" if i else "") + palavra[i:fim])
            i = fim
        saida += partes
    return saida

contar = {"GPT-2": lambda t: len(gpt2.encode(t).ids), "BERTimbau": lambda t: len(bertimbau(t))}
frases = {
    "português": "Não consigo atualizar o cartão de crédito porque a aplicação está indisponível.",
    "inglês": "I cannot update the credit card because the application is unavailable.",
}
for lingua, f in frases.items():
    print(
        lingua,
        {
            k: f"{c(f)} tokens, {c(f) / len(f.split()):.1f} por palavra"
            for k, c in contar.items()
        },
    )
print(bertimbau(frases["português"]))
```

```text
português {'GPT-2': '31 tokens, 2.6 por palavra', 'BERTimbau': '16 tokens, 1.3 por palavra'}
inglês {'GPT-2': '12 tokens, 1.1 por palavra', 'BERTimbau': '24 tokens, 2.2 por palavra'}
['Não', 'consigo', 'atual', '##izar', 'o', 'cartão', 'de', 'crédito', 'porque', 'a', 'aplicação', 'está', 'indis', '##pon', '##ível', '.']
```

A mesma mensagem. O tokenizador que viu pouco português paga o texto em moedas, e o que viu pouco inglês faz o contrário. Modelos multilíngues recentes têm vocabulários maiores e ficam mais equilibrados. Quanto? Só medindo com o tokenizador **do modelo que você usa**. Regras prontas, como “4 letras por token”, vieram do inglês.

## Orçamento de contexto e saída

A **janela de contexto** é o máximo de tokens que o modelo enxerga de uma vez. Tudo divide o mesmo espaço:

```ramos
Janela de contexto
Instruções fixas do sistema
Exemplos
Documentos ou dados
Histórico da conversa
Pergunta atual
Espaço reservado para a resposta
```

A **resposta** também ocupa lugar, e é a parte que mais se esquece. Reserve primeiro e distribua o resto:

```py
def orcamento(janela, resposta, fixos, historico):
    livre = janela - resposta - sum(fixos.values())
    mantidas = []
    for n in reversed(historico):  # da mensagem mais nova para a mais velha
        if n > livre:
            break
        mantidas.insert(0, n)
        livre -= n
    return mantidas, livre

fixos = {"sistema": 400, "exemplos": 600, "documentos": 5000, "pergunta": 80}
mantidas, sobra = orcamento(8000, 1000, fixos, historico=[300, 450, 220, 380, 250])
print("mensagens que cabem:", mantidas, "| sobra:", sobra)
```

```text
mensagens que cabem: [220, 380, 250] | sobra: 70
```

As duas mais antigas saíram. Se a resposta não tivesse reserva, ela seria **cortada no meio**.

O tempo também conta: cada token de saída é [gerado um por vez](/conceitos/geracao-de-texto-em-llms). Pedir “responda em até três frases” deixa mais rápido **e** mais barato.

## O peso de JSON, código e tabelas

Os mesmos três clientes, em cinco formatos:

```py contar.py
import json

clientes = [
    {"nome": "Loja Azul", "plano": "anual", "tickets": 3, "ativo": True},
    {"nome": "Café Sol", "plano": "mensal", "tickets": 0, "ativo": True},
    {"nome": "Auto Peças Lima", "plano": "mensal", "tickets": 12, "ativo": False},
]
campos = list(clientes[0])
formatos = {
    "JSON com recuo": json.dumps(clientes, ensure_ascii=False, indent=4),
    "JSON compacto": json.dumps(clientes, ensure_ascii=False, separators=(",", ":")),
    "JSON com \\u00e9": json.dumps(clientes, separators=(",", ":")),
    "tabela markdown": "\n".join(
        ["| " + " | ".join(campos) + " |", "|" + " --- |" * 4]
        + ["| " + " | ".join(str(c[k]) for k in campos) + " |" for c in clientes]
    ),
    "CSV": "\n".join(
        [",".join(campos)] + [",".join(str(c[k]) for k in campos) for c in clientes]
    ),
}
print(f"{'formato':<17}{'letras':>7}{'GPT-2':>7}{'BERTimbau':>11}")
for nome, t in formatos.items():
    print(f"{nome:<17}{len(t):>7}{contar['GPT-2'](t):>7}{contar['BERTimbau'](t):>11}")
```

```text
formato           letras  GPT-2  BERTimbau
JSON com recuo       347    217        105
JSON compacto        196     76        105
JSON com \u00e9      206     84        116
tabela markdown      168     65         63
CSV                  102     48         38
```

O JSON repete o **nome dos campos** em cada linha, e o recuo cobra pelos espaços em alguns tokenizadores. O CSV diz os nomes uma vez só. Para listas longas de itens iguais, a diferença é grande.

Note a terceira linha: o `json.dumps` do Python troca “é” por `\u00e9` se você não pedir `ensure_ascii=False`, e o português paga por isso.

Só que economia tem limite. Uma linha de CSV com 30 colunas é mais curta e mais fácil de **ler errado**, porque o nome da coluna ficou longe do valor. Meça os dois: tokens **e** acertos.

> [!sim] Corte o enfeite primeiro
>
> Tire recuo, campos que a tarefa não usa, assinaturas de e-mail e avisos repetidos. Só depois pense em resumir o conteúdo. Mande três campos em vez de trinta, e a resposta costuma até melhorar.

> [!nao] Estimar pelo número de letras em produção
>
> Um lote com emojis, códigos ou outra língua estoura a estimativa, e a chamada falha. Conte com o tokenizador certo antes de enviar, e deixe uma folga.

> [!atencao] Dado fixo na frente
>
> Muitos serviços reaproveitam o **começo** repetido de um prompt, o que barateia a parte fixa. Ponha instruções e exemplos primeiro, sempre iguais, e o que muda no fim. Uma data e hora na primeira linha estraga esse aproveitamento.
