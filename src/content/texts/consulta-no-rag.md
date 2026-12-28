> [!definicao]
>
> A **consulta** é o caminho que roda **a cada pergunta**: escolher os trechos **candidatos**, montar o **contexto** (o texto entregue ao modelo), gerar a resposta e devolvê-la com as **referências**.

> [!analogia] A farmacêutica e as bulas
>
> Você pergunta no balcão: “posso tomar este xarope dirigindo?”. Ela não recita de memória. Vai à gaveta, puxa **três bulas**, abre as duas que importam, **aponta a linha** com o dedo e responde. Se nenhuma bula fala do assunto, ela diz: “aqui não consta, pergunte ao médico”. Ela não chuta.

```animacao
farmaceutica-e-bulas-ml
```

## O índice que vamos consultar

Este exemplo cria o próprio índice, com seis trechos já prontos e o mesmo vetor rústico da [página anterior](/conceitos/indexacao-no-rag):

```py consultar.py
import hashlib, re
import numpy as np

VAZIAS = {"a", "o", "de", "da", "do", "em", "por", "para", "com", "e", "é", "qual", "na", "no"}

def vetor(texto):
    v = np.zeros(256)
    for palavra in re.findall(r"\w+", texto.lower()):
        if palavra not in VAZIAS:
            v[int(hashlib.md5(palavra.encode()).hexdigest(), 16) % 256] += 1
    return v / (np.linalg.norm(v) or 1)

trechos = [   # id, grupo que pode ler, texto
    ("troca#1", "loja", "A troca vale por 7 dias, com o recibo."),
    ("troca#2", "loja", "Sem o recibo, a troca depende do gerente."),
    ("reembolso#1", "loja", "O reembolso leva até 5 dias úteis."),
    ("pix#1", "loja", "O código do Pix vale por 10 minutos."),
    ("frete#1", "loja", "O frete é calculado pelo peso."),
    ("comissao#1", "gerencia", "A comissão na troca é de 3 por cento."),
]
matriz = np.array([vetor(t) for _, _, t in trechos])
print(matriz.shape)
```

```text
(6, 256)
```

## Pergunta e seleção de candidatos

O programa vetoriza a pergunta do **mesmo jeito** que os trechos e fica com os mais parecidos. Quantos? Esse número é o **K**, e o resultado é o *top K*.

```py consultar.py
def candidatos(pergunta, grupos, k=3, minimo=0.2):
    pode = [i for i, (_, g, _) in enumerate(trechos) if g in grupos]   # 1. permissão
    notas = matriz[pode] @ vetor(pergunta)                              # 2. semelhança
    ordem = np.argsort(-notas)[:k]
    return [(trechos[pode[i]], round(float(notas[i]), 2)) for i in ordem if notas[i] >= minimo]

for (id_, _, texto), nota in candidatos("troca sem recibo", {"loja"}):
    print(nota, id_, "|", texto)
```

```text
0.77 troca#2 | Sem o recibo, a troca depende do gerente.
0.52 troca#1 | A troca vale por 7 dias, com o recibo.
```

A ordem das duas linhas numeradas importa. A comissão também fala em “troca”, mas quem é do grupo `loja` nem chega a competir com ela. **Primeiro o que pode, depois o que parece.**

## Montagem do contexto e geração

O contexto é um texto comum, com regras no topo e um **identificador** em cada trecho. O gerador deste exemplo é um substituto local: copia as frases recebidas e anota a origem. Num sistema real, um modelo de linguagem ocuparia esse lugar, com o **mesmo contrato** de entrada e saída.

```py consultar.py
def montar(pergunta, achados):
    linhas = ["Use apenas os trechos abaixo e cite o identificador."]
    linhas += [f"[{id_}] {texto}" for (id_, _, texto), _ in achados]
    return "\n".join(linhas + ["Pergunta: " + pergunta])

def gerar(contexto):                       # substituto determinístico de um LLM
    fontes = re.findall(r"^\[(.+?)\] (.+)$", contexto, re.M)
    return {"resposta": " ".join(f"{t} [{i}]" for i, t in fontes),
            "referencias": [i for i, _ in fontes]}

achados = candidatos("troca sem recibo", {"loja"})
print(montar("troca sem recibo", achados))
```

```text
Use apenas os trechos abaixo e cite o identificador.
[troca#2] Sem o recibo, a troca depende do gerente.
[troca#1] A troca vale por 7 dias, com o recibo.
Pergunta: troca sem recibo
```

## Resposta, referências e abstenção

**Abster-se** é responder “não encontrei”. Aqui, isso acontece quando nenhum candidato passa da nota mínima:

```py consultar.py
def responder(pergunta, grupos):
    achados = candidatos(pergunta, grupos)
    if not achados:
        return {"resposta": "Não encontrei isso nos documentos.", "referencias": []}
    return gerar(montar(pergunta, achados))

for pergunta in ("troca sem recibo", "horário do estacionamento"):
    r = responder(pergunta, {"loja"})
    print(r["resposta"])
    print("  referências:", r["referencias"])
```

```text
Sem o recibo, a troca depende do gerente. [troca#2] A troca vale por 7 dias, com o recibo. [troca#1]
  referências: ['troca#2', 'troca#1']
Não encontrei isso nos documentos.
  referências: []
```

O valor 0,2 serve para este brinquedo. Com um modelo de verdade, o corte precisa ser [medido](/conceitos/medir-abstencao), e uma nota só raramente basta.

> [!sim] Registre os quatro passos
>
> Guarde a pergunta, os identificadores dos candidatos, o contexto e a resposta. Quando algo sair errado, você verá **em que passo** a informação se perdeu.

> [!nao] Mandar tudo “por garantia”
>
> Vinte trechos fracos encarecem a chamada e distraem o modelo. Mais contexto não é mais resposta.

> [!atencao] Escrita e leitura precisam combinar
>
> O mesmo modelo, a mesma limpeza e o mesmo formato têm de valer nos dois fluxos. Se a indexação tira acentos e a consulta não tira, nada quebra e nenhum erro aparece. A busca só fica **pior**, em silêncio.
