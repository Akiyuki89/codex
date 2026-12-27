> [!definicao]
>
> Nesta prática, o acervo tem **duas versões** da mesma política, com datas diferentes, e uma pergunta **sem resposta**. O sistema deve usar só a evidência **vigente** e provar cada citação contra o texto.

> [!analogia] Dois cartazes na piscina
>
> Na porta do clube, um cartaz diz “aberta até as 20h”. Ao lado, meio rasgado, outro diz “até as 18h”. Os dois são oficiais, os dois têm carimbo. O que resolve é a **data no rodapé**. E nenhum deles diz se pode entrar com boia: para isso, a resposta certa é “**não está escrito**”.

```animacao
cartazes-da-piscina-ml
```

## O desafio

Exija evidência vigente e verifique cada citação contra o texto. O gerador é um **substituto local**: copia a frase mais parecida. Assim, qualquer erro de fonte é culpa do nosso encanamento, e não da criatividade de um modelo.

## Passo 1: as duas políticas

```py politicas.py
import re
from datetime import date
from vetores import Codificador

DOCUMENTOS = {
    ("reembolso", 1): {"vale_de": date(2024, 1, 1), "vale_ate": date(2026, 5, 31), "texto":
        "Política de reembolso. O pedido pode ser feito em até 15 dias depois da cobrança. "
        "O valor volta como crédito na loja."},
    ("reembolso", 2): {"vale_de": date(2026, 6, 1), "vale_ate": None, "texto":
        "Política de reembolso. O pedido pode ser feito em até 30 dias depois da cobrança. "
        "O valor volta pelo mesmo meio de pagamento."},
}
frases = [{"doc": d, "ini": m.start(), "fim": m.end(), "texto": m.group()}
          for d, info in DOCUMENTOS.items() for m in re.finditer(r"[^.\s][^.]*\.", info["texto"])]
codificar = Codificador("e5")
V = codificar([f["texto"] for f in frases])
print(len(frases), "frases em", len(DOCUMENTOS), "versões")
```

```text
6 frases em 2 versões
```

## Passo 2: a vigência antes da semelhança

As frases das duas versões são quase iguais. Se ambas disputarem, o acaso decide. Por isso, a data filtra **primeiro**:

```py politicas.py
def vigente(doc, quando):
    d = DOCUMENTOS[doc]
    return d["vale_de"] <= quando and (d["vale_ate"] is None or quando <= d["vale_ate"])

# o que cada tipo de pergunta precisa encontrar na frase para contar como resposta
PRECISA = {"prazo": r"\d+ dias", "meio": r"volta (como|pelo)", "taxa": r"taxa|tarifa|por cento"}

def responder(pergunta, tipo, quando):
    q = codificar([pergunta], pergunta=True)[0]
    pode = [i for i, f in enumerate(frases) if vigente(f["doc"], quando)]
    for i in sorted(pode, key=lambda i: -(V[i] @ q)):
        f = frases[i]
        if re.search(PRECISA[tipo], f["texto"]):
            return {"resposta": f["texto"], "citacao": {**f, "nota": round(float(V[i] @ q), 2)}}
    return {"resposta": "Não encontrei isso na política vigente.", "citacao": None}

PERGUNTAS = [
    ("em quantos dias posso pedir reembolso?", "prazo"),
    ("como o dinheiro volta para mim?", "meio"),
    ("existe taxa para pedir reembolso?", "taxa"),
]
for quando in (date(2026, 3, 1), date(2026, 12, 1)):
    print("perguntando em", quando)
    for p, tipo in PERGUNTAS:
        r = responder(p, tipo, quando)
        c = r["citacao"]
        print(
            "  ",
            r["resposta"],
            f"[{c['doc'][0]} v{c['doc'][1]}, {c['ini']}-{c['fim']}]" if c else "",
        )
```

```text
perguntando em 2026-03-01
   O pedido pode ser feito em até 15 dias depois da cobrança. [reembolso v1, 23-81]
   O valor volta como crédito na loja. [reembolso v1, 82-117]
   Não encontrei isso na política vigente. 
perguntando em 2026-12-01
   O pedido pode ser feito em até 30 dias depois da cobrança. [reembolso v2, 23-81]
   O valor volta pelo mesmo meio de pagamento. [reembolso v2, 82-125]
   Não encontrei isso na política vigente.
```

O `PRECISA` é uma checagem mínima de que a frase **responde** àquele tipo de pergunta. É ela que segura a taxa: a busca sempre traria a frase “menos distante”.

## Passo 3: conferir contra o texto

O conferidor não confia em ninguém. Reabre o documento, corta nos offsets e confere também a **data**:

```py politicas.py
def conferir(r, quando):
    c = r["citacao"]
    if c is None:
        return "sem citação (abstenção)"
    if not vigente(c["doc"], quando):
        return "FALHA: versão fora da vigência"
    if DOCUMENTOS[c["doc"]]["texto"][c["ini"] : c["fim"]] != c["texto"]:
        return "FALHA: texto não confere"
    if r["resposta"] != c["texto"]:
        return "FALHA: resposta diferente da fonte"
    return "ok"

hoje = date(2026, 12, 1)
for p, tipo in PERGUNTAS:
    print(conferir(responder(p, tipo, hoje), hoje), "|", p)

certa = responder(*PERGUNTAS[0], hoje)
velha = responder(*PERGUNTAS[0], date(2026, 3, 1))
torta = {**certa, "resposta": certa["resposta"].replace("30", "60")}
deslocada = {**certa, "citacao": {**certa["citacao"], "ini": 0}}
for nome, r in (
    ("versão antiga", velha),
    ("número trocado", torta),
    ("offset errado", deslocada),
):
    print(f"{nome:<15}", conferir(r, hoje))
```

```text
ok | em quantos dias posso pedir reembolso?
ok | como o dinheiro volta para mim?
sem citação (abstenção) | existe taxa para pedir reembolso?
versão antiga   FALHA: versão fora da vigência
número trocado  FALHA: resposta diferente da fonte
offset errado   FALHA: texto não confere
```

## O que concluir

- Em março, o prazo era 15 dias. Em dezembro, 30. As duas respostas estão **certas**, cada uma na sua data.
- O filtro de vigência fez o trabalho que a semelhança não faz. Para o vetor, as duas frases dizem quase a mesma coisa.
- A pergunta da taxa terminou em abstenção, **com** um acervo inteiro sobre reembolso à mão. Falar do assunto não é responder à pergunta.
- Os três estragos foram pegos. Um conferidor que você nunca viu falhar não merece confiança.

## Limitação

O gerador copia frases, então comparar letra por letra basta. Um modelo de linguagem **reescreve**, e aí é preciso conferir o trecho citado e, à parte, se a frase nova diz o mesmo. O `PRECISA` foi escrito para três tipos de pergunta. E a vigência depende de alguém preencher a data certa na origem.

## Vá além

1. Apague o `vale_ate` da versão 1. Agora as duas valem em dezembro. Faça o sistema **avisar** do conflito em vez de escolher.
2. Pergunte “o que mudou no reembolso em 2026?”. A resposta precisa das duas versões: como você mudaria o filtro?
3. Troque o gerador por um modelo de linguagem local e conte quantas citações passam no conferidor.
