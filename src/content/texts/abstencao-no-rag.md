> [!definicao]
>
> **Abster-se** é não responder quando falta evidência. A abstenção pode ser **total** (“não encontrei nada sobre isso”) ou **parcial** (“o prazo é este; sobre o frete, não encontrei”).

> [!analogia] Pedir informação na rua
>
> “Como chego à praia?” O morador sincero diz: “até a praça eu sei, vire na segunda à direita. **De lá em diante, pergunte na banca**.” Você anda metade do caminho com segurança e sabe onde ele parou de saber. O que tem vergonha de dizer “não sei” aponta para qualquer lado, e você só descobre meia hora depois.

```animacao
informacao-na-rua-ml
```

## Formato de resposta com referências

Peça ao modelo uma [saída estruturada](/conceitos/saidas-estruturadas-de-llms). O texto bonito vem depois, montado pelo seu programa.

```py responder.py
from typing import Literal
from pydantic import BaseModel, ValidationError

class Afirmacao(BaseModel):
    texto: str
    referencias: list[str]

class Resposta(BaseModel):
    estado: Literal["completa", "parcial", "sem_evidencia"]
    afirmacoes: list[Afirmacao]
    faltou: list[str] = []

boa = Resposta.model_validate_json("""{"estado": "parcial",
  "afirmacoes": [{"texto": "A troca vale por 7 dias.", "referencias": ["troca#1"]}],
  "faltou": ["valor do frete de devolução"]}""")
print(boa.estado, "|", boa.afirmacoes[0].referencias, "| faltou:", boa.faltou)
try:
    Resposta.model_validate_json('{"estado": "talvez", "afirmacoes": []}')
except ValidationError as erro:
    print("recusada:", erro.errors()[0]["loc"], erro.errors()[0]["type"])
```

```text
parcial | ['troca#1'] | faltou: ['valor do frete de devolução']
recusada: ('estado',) literal_error
```

O campo **`faltou`** dá ao modelo um lugar para pôr a dúvida. Sem ele, a dúvida vira uma frase inventada no meio das outras.

## Validação de IDs e cobertura

O formato certo não garante conteúdo certo. Três regras, em código comum:

```py responder.py
def validar(r, entregues):
    problemas = []
    for a in r.afirmacoes:
        falsos = [i for i in a.referencias if i not in entregues]
        if falsos:
            problemas.append(f"ID desconhecido {falsos}")
        if not a.referencias:
            problemas.append(f"sem apoio: {a.texto}")
    if r.estado == "sem_evidencia" and r.afirmacoes:
        problemas.append("disse que não achou e afirmou")
    if r.estado == "completa" and r.faltou:
        problemas.append("diz completa, mas faltou algo")
    com_apoio = sum(
        bool(a.referencias) and all(i in entregues for i in a.referencias) for a in r.afirmacoes
    )
    return problemas, (com_apoio / len(r.afirmacoes) if r.afirmacoes else None)

ruim = Resposta(
    estado="completa",
    afirmacoes=[
        Afirmacao(texto="A troca vale por 7 dias.", referencias=["troca#1"]),
        Afirmacao(texto="O frete é grátis.", referencias=[]),
        Afirmacao(texto="A loja abre aos domingos.", referencias=["loja#9"]),
    ],
)
print(validar(boa, {"troca#1", "troca#2"}))
problemas, cobertura = validar(ruim, {"troca#1", "troca#2"})
print(round(cobertura, 2), problemas)
```

```text
([], 1.0)
0.33 ['sem apoio: O frete é grátis.', "ID desconhecido ['loja#9']"]
```

**Cobertura** é a parte das afirmações que tem apoio válido. Aqui, uma em três. O que fazer com as outras duas? **Retirar**, e não consertar: o seu programa não sabe a verdade, só sabe que falta prova.

## Abstenção parcial ou total

```py responder.py
def finalizar(r, entregues):
    boas = [
        a for a in r.afirmacoes if a.referencias and all(i in entregues for i in a.referencias)
    ]
    if not boas:
        return "Não encontrei isso nos documentos que você pode acessar."
    texto = " ".join(f"{a.texto} [{', '.join(a.referencias)}]" for a in boas)
    if r.faltou:
        texto += " Não encontrei: " + "; ".join(r.faltou) + "."
    elif len(boas) < len(r.afirmacoes):
        texto += " Parte da resposta foi retirada por falta de fonte."
    return texto

for r in (boa, ruim, Resposta(estado="sem_evidencia", afirmacoes=[])):
    print(finalizar(r, {"troca#1", "troca#2"}))
```

```text
A troca vale por 7 dias. [troca#1] Não encontrei: valor do frete de devolução.
A troca vale por 7 dias. [troca#1] Parte da resposta foi retirada por falta de fonte.
Não encontrei isso nos documentos que você pode acessar.
```

A frase “nos documentos **que você pode acessar**” é honesta e não entrega segredo. Dizer “existe, mas você não tem permissão” já contaria que o documento existe.

## Por que não basta um corte na nota?

Seria cômodo: nota abaixo de 0,85, recusa. Veja a maior nota da busca em perguntas do [conjunto de avaliação](/conceitos/conjunto-de-avaliacao-para-rag), com e sem resposta no acervo:

```py notas.py
import numpy as np
from acervo import TEXTOS, PERGUNTAS
from vetores import Codificador

codificar = Codificador("e5")
topo = (codificar([p["pergunta"] for p in PERGUNTAS], pergunta=True) @ codificar(TEXTOS).T).max(
    axis=1
)
tem = np.array([bool(p["evidencias"]) for p in PERGUNTAS])
print(f"com resposta: de {topo[tem].min():.3f} a {topo[tem].max():.3f}")
print(f"sem resposta: de {topo[~tem].min():.3f} a {topo[~tem].max():.3f}")
print(
    "com resposta e nota menor que a melhor das sem:",
    int((topo[tem] < topo[~tem].max()).sum()),
    "de",
    tem.sum(),
)
```

```text
com resposta: de 0.815 a 0.934
sem resposta: de 0.856 a 0.866
com resposta e nota menor que a melhor das sem: 12 de 34
```

As faixas se **misturam**. Nenhum corte recusa todas as sem resposta e mantém todas as outras. A nota ajuda como **primeiro** sinal. A decisão final precisa olhar o texto: os trechos respondem mesmo a esta pergunta?

> [!sim] Ofereça o próximo passo
>
> “Não encontrei a regra para compras internacionais. Achei a de compras nacionais: quer ver?” Uma recusa boa ainda ajuda.

> [!nao] Pedir “não invente” e confiar
>
> A instrução ajuda e não garante. O que garante a referência é o código que confere.

> [!atencao] Recusar demais também é falha
>
> Um sistema que responde “não encontrei” para tudo nunca inventa e não serve para nada. Meça os **dois** erros, como em [medir a abstenção](/conceitos/medir-abstencao).
