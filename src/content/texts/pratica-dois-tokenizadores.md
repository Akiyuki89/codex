> [!definicao]
>
> Nesta prática, você mede um **texto técnico** em **dois tokenizadores**, escolhe um limite e descobre **quais campos se perdem** quando o texto é cortado.

> [!analogia] O formulário de quadradinhos
>
> O cadastro tem 30 quadradinhos para o nome. “Maria Aparecida dos Santos Albuquerque” vira “MARIA APARECIDA DOS SANTOS ALB”. Sumiu bem o sobrenome que a distinguia. Quem **sabe** do limite escreve “MARIA A S ALBUQUERQUE”: a mesma quantidade de quadradinhos, com o que importa dentro.

```animacao
formulario-de-quadradinhos-ml
```

## O desafio

Meça o tamanho de um texto técnico em dois tokenizadores. Mostre quais campos seriam perdidos sob um limite escolhido.

## 1. O chamado

Um chamado típico: alguns campos curtos, um registro de erro comprido e, no fim, o que o cliente pede.

```py chamado.py
campos = [
    ("id", "TCK-20931"),
    ("cliente", "Auto Peças Lima"),
    ("plano", "anual"),
    ("ambiente", "produção, região São Paulo"),
    (
        "descrição",
        "Desde a atualização de ontem, a emissão de nota fiscal falha ao confirmar o pagamento.",
    ),
    (
        "registro",
        "2026-12-20T14:03:22Z ERROR payment.worker TimeoutError: conexão recusada em 10.0.4.17:5432 após 30000 ms; "
        "tentativa=3/3; trace_id=9f1c2ab74e; at PaymentService.confirm (/srv/app/payment/service.ts:118:21)",
    ),
    ("urgência", "crítica: 42 lojas paradas"),
    ("pedido", "reverter a versão e emitir as notas pendentes"),
]
montar = lambda cs: "\n".join(f"{k}: {v}" for k, v in cs)
texto = montar(campos)
print(len(texto), "letras,", len(texto.split()), "palavras")
```

```text
491 letras, 60 palavras
```

## 2. Os dois tokenizadores

O do GPT-2 (licença MIT) corta em BPE sobre bytes. O do BERTimbau (licença MIT) é um [WordPiece](/conceitos/tokenizacao-de-texto) treinado para o português. Baixamos só os arquivos de vocabulário, e não os modelos.

```py tokenizadores.py
import re
from huggingface_hub import hf_hub_download
from tokenizers import Tokenizer

gpt2 = Tokenizer.from_file(
    hf_hub_download(
        "openai-community/gpt2",
        "tokenizer.json",
        revision="607a30d783dfa663caf39e06633721c8d4cfcd7e",
    )
).compile()
vocab = set(
    open(
        hf_hub_download(
            "neuralmind/bert-base-portuguese-cased",
            "vocab.txt",
            revision="94d69c95f98f7d5b2a8700c420230ae10def0baa",
        ),
        encoding="utf-8",
    )
    .read()
    .split("\n")
)

def cortes_gpt2(t):
    """Posição final, em letras, de cada token."""
    ids = gpt2.encode(t).ids
    return [len(gpt2.decode(ids[: i + 1]).rstrip("\ufffd")) for i in range(len(ids))]

def cortes_bertimbau(t):
    fins = []
    for m in re.finditer(r"[^\W_]+|[^\w\s]|_", t):
        p, i = m.group(), 0
        while i < len(p):
            fim = next(
                (f for f in range(len(p), i, -1) if ("##" if i else "") + p[i:f] in vocab),
                len(p),
            )
            i = fim
            fins.append(m.start() + i)
    return fins

cortadores = {"GPT-2": cortes_gpt2, "BERTimbau": cortes_bertimbau}
print(f"{'campo':<11}{'GPT-2':>7}{'BERTimbau':>11}")
for k, v in campos:
    print(f"{k:<11}{len(cortes_gpt2(f'{k}: {v}')):>7}{len(cortes_bertimbau(f'{k}: {v}')):>11}")
print(f"{'total':<11}{len(cortes_gpt2(texto)):>7}{len(cortes_bertimbau(texto)):>11}")
```

```text
campo        GPT-2  BERTimbau
id               7          9
cliente          8          6
plano            5          3
ambiente        14          7
descrição       36         20
registro        92        105
urgência        15          8
pedido          17         12
total          201        170
```

O **registro** de erro ocupa cerca de metade do chamado em um e mais de 60% no outro, com números, pontos e barras que nenhum vocabulário guarda inteiros. A **descrição**, em português comum, custa quase o dobro no GPT-2.

## 3. Cortar no limite

```py tokenizadores.py
def situacao(cs, cortador, limite):
    t = montar(cs)
    fins = cortador(t)
    ate = len(t) if len(fins) <= limite else fins[limite - 1]
    r, pos = {}, 0
    for k, v in cs:
        fim = pos + len(f"{k}: {v}")
        r[k] = "inteiro" if fim <= ate else "PERDIDO" if pos + len(k) + 2 >= ate else "cortado"
        pos = fim + 1
    return r

LIMITE = 160
for nome, c in cortadores.items():
    r = situacao(campos, c, LIMITE)
    print(
        f"{nome:<10} cortado: {[k for k, s in r.items() if s == 'cortado']} | perdido: {[k for k, s in r.items() if s == 'PERDIDO']}"
    )
```

```text
GPT-2      cortado: ['registro'] | perdido: ['urgência', 'pedido']
BERTimbau  cortado: [] | perdido: ['pedido']
```

O mesmo limite deu resultados diferentes. No GPT-2, sumiram a **urgência** e o **pedido**: o modelo saberia tudo sobre o servidor e nada sobre as 42 lojas paradas. No BERTimbau, a urgência coube, e o pedido ficou de fora.

## 4. Cortar por prioridade

Em vez de deixar o limite decidir, **você** decide. O registro longo vai para o fim, e só ele é encurtado:

```py tokenizadores.py
def por_prioridade(cs, sacrificio):
    return [c for c in cs if c[0] != sacrificio] + [c for c in cs if c[0] == sacrificio]

for nome, c in cortadores.items():
    r = situacao(por_prioridade(campos, "registro"), c, LIMITE)
    print(
        f"{nome:<10} cortado: {[k for k, s in r.items() if s == 'cortado']} | perdido: {[k for k, s in r.items() if s == 'PERDIDO']}"
    )
```

```text
GPT-2      cortado: ['registro'] | perdido: []
BERTimbau  cortado: ['registro'] | perdido: []
```

Mesmo limite, mesmo texto, e nenhum campo perdido. O que ficou cortado foi o fim do registro, que ninguém ia ler inteiro.

## O que concluir

- O tamanho de um texto só existe **em relação a um tokenizador**. Anote qual foi usado ao lado do número.
- O corte automático não sabe o que é importante. Ele corta o que está **por último**.
- Ordenar por prioridade custou uma linha de código e resolveu o caso nos dois.

## Limitação

Um chamado só, e dois tokenizadores que **não** são os dos modelos mais usados hoje. Os números absolutos não se transferem: refaça a conta com o tokenizador do seu modelo. O nosso corte do BERTimbau também é uma versão resumida do oficial. E saber que o campo **coube** não garante que o modelo o **usou** bem.

## Vá além

1. Encurte o registro guardando o começo **e** o fim, com um `[...]` no meio. O nome do arquivo do erro sobrevive?
2. Troque `chave: valor` por JSON com recuo. Quantos campos o formato expulsa?
3. Rode com 30 chamados reais, sem dados pessoais, e veja qual campo mais se perde.
