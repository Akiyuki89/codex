> [!definicao]
>
> Nesta prática, quatro buscas disputam as mesmas perguntas: **lexical**, **densa**, **híbrida** e **híbrida com reranking**. Para cada erro, você aponta **em que etapa** o documento certo foi perdido.

> [!analogia] O rastreio da encomenda
>
> O pacote não chegou. Dizer “o correio é ruim” não resolve. O rastreio mostra: saiu do depósito, passou pelo centro de triagem, **não** entrou no caminhão. Agora se sabe **com quem falar**. Encomenda sumida no depósito não se conserta trocando o entregador.

```animacao
rastreio-da-encomenda-ml
```

## O desafio

Compare as quatro buscas e mostre em qual etapa o documento correto foi perdido. Você precisa dos arquivos da etapa: [`vetores.py`](/conceitos/codificar-textos-em-lote), [`acervo.py`](/conceitos/pratica-dois-modelos-de-embedding), [`bm25.py`](/conceitos/candidatos-da-busca-hibrida), [`reordenar.py`](/conceitos/reranking) e o [`perguntas.csv`](/conceitos/conjunto-de-avaliacao-para-rag).

## Passo 1: as etapas, com tudo anotado

Cada pergunta passa pelo mesmo cano. Guardamos a lista **inteira** de cada etapa, e não só o resultado final.

```py quatro.py
import numpy as np
from acervo import IDS, TEXTOS, COM_RESPOSTA
from bm25 import BM25
from reordenar import Reordenador
from vetores import Codificador

CANDIDATOS, FUNDIDOS, FINAL = 20, 10, 3
codificar, reordenar, lexico = Codificador("e5"), Reordenador(), BM25(TEXTOS)
V = codificar(TEXTOS)

def etapas(pergunta):
    n = np.array(lexico.notas(pergunta))
    lexical = [i for i in np.argsort(-n, kind="stable")[:CANDIDATOS] if n[i] > 0]
    densa = list(
        np.argsort(-(V @ codificar([pergunta], pergunta=True)[0]), kind="stable")[:CANDIDATOS]
    )
    pontos = {}
    for lista in (lexical, densa):
        for lugar, i in enumerate(lista, 1):
            pontos[i] = pontos.get(i, 0) + 1 / (60 + lugar)
    hibrida = sorted(pontos, key=lambda i: -pontos[i])
    finalistas = hibrida[:FUNDIDOS]
    notas = reordenar(pergunta, [TEXTOS[i] for i in finalistas])
    reranking = [finalistas[i] for i in np.argsort(-notas, kind="stable")]
    return {
        nome: [IDS[i] for i in l]
        for nome, l in (
            ("lexical", lexical),
            ("densa", densa),
            ("hibrida", hibrida),
            ("reranking", reranking),
        )
    }

tudo = [(p, etapas(p["pergunta"])) for p in COM_RESPOSTA]
```

## Passo 2: o placar

**Top 3** conta as perguntas com alguma evidência entre os três primeiros. **MRR** é a média de 1 dividido pelo lugar do primeiro acerto: 1º vale 1, 2º vale 0,5.

```py quatro.py
def lugar(lista, p):
    return next((n for n, id_ in enumerate(lista, 1) if id_ in p["evidencias"]), None)

for nome in ("lexical", "densa", "hibrida", "reranking"):
    L = [lugar(e[nome], p) for p, e in tudo]
    por_tipo = {
        t: sum(l is not None and l <= FINAL for l, (p, _) in zip(L, tudo) if p["tipo"] == t)
        for t in ("parafrase", "nome", "sigla", "multi")
    }
    print(
        f"{nome:<10} 1º {sum(l == 1 for l in L):>2} | top 3 {sum(por_tipo.values()):>2} de {len(L)}"
        f" | MRR {np.mean([1 / l if l else 0 for l in L]):.2f} | top 3 por tipo {list(por_tipo.values())}"
    )
```

```text
lexical    1º 21 | top 3 26 de 34 | MRR 0.70 | top 3 por tipo [7, 6, 9, 4]
densa      1º 29 | top 3 33 de 34 | MRR 0.92 | top 3 por tipo [14, 6, 9, 4]
hibrida    1º 29 | top 3 30 de 34 | MRR 0.89 | top 3 por tipo [11, 6, 9, 4]
reranking  1º 28 | top 3 31 de 34 | MRR 0.87 | top 3 por tipo [12, 6, 9, 4]
```

A última coluna segue a ordem paráfrase (15 perguntas), nome próprio (6), sigla (9) e várias evidências (4).

## Passo 3: onde se perdeu

Para cada pergunta que terminou sem evidência no top 3, seguimos o rastro:

```py quatro.py
def onde_caiu(p, e):
    if lugar(e["lexical"], p) is None and lugar(e["densa"], p) is None:
        return "não virou candidato"
    if lugar(e["reranking"], p) is None:
        return "caiu na fusão"
    if lugar(e["hibrida"], p) <= FINAL:
        return "o reranking rebaixou"
    return "o reranking não salvou"

for p, e in tudo:
    if (lugar(e["reranking"], p) or 99) > FINAL:
        print(
            f"{p['pergunta']}\n   lexical {lugar(e['lexical'], p)} | densa {lugar(e['densa'], p)} | "
            f"híbrida {lugar(e['hibrida'], p)} | reranking {lugar(e['reranking'], p)}  => {onde_caiu(p, e)}"
        )
```

```text
esqueci como entro no sistema, e agora?
   lexical None | densa 1 | híbrida 11 | reranking None  => caiu na fusão
como baixo a lista das minhas cartas numa planilha?
   lexical 3 | densa 5 | híbrida 2 | reranking 6  => o reranking rebaixou
está tudo travando no celular
   lexical None | densa 2 | híbrida 4 | reranking 8  => o reranking não salvou
```

E quem o reranking **salvou**:

```py quatro.py
for p, e in tudo:
    antes, depois = lugar(e["hibrida"], p), lugar(e["reranking"], p)
    if antes and depois and antes > FINAL >= depois:
        print(f"{antes}º -> {depois}º | {p['pergunta']}")
```

```text
7º -> 1º | how do I get a refund?
6º -> 1º | cadastrei a mesma carta duas vezes
```

## O que concluir

- A **lexical** acertou todos os nomes e siglas e tropeçou na paráfrase: 7 de 15. É o retrato esperado.
- A **densa** foi a melhor sozinha, com 33 de 34. A híbrida ficou em 30: o RRF deu à lista mais fraca o mesmo voto da mais forte.
- Os três documentos perdidos caíram em **lugares diferentes**. Um sumiu na fusão, porque só a densa o achou. Outro foi rebaixado pelo reranker, que o recebeu em 2º. Cada um pede um conserto próprio.
- O reranker salvou duas perguntas e derrubou outra. No total, ficou perto do que já havia.

A conclusão prática para **este** acervo: comece pela densa, guarde a lexical para códigos e siglas e não pague pelo reranker ainda. Em outro acervo, com milhares de códigos de peça, a resposta pode se inverter.

## Limitação

O acervo tem 48 textos. Com 20 candidatos por lado, quase metade dele entra na disputa, e “não virou candidato” fica raro. Num acervo de 100 mil trechos, é nessa etapa que mais se perde. As perguntas também foram escritas por uma pessoa só.

## Vá além

1. Baixe `CANDIDATOS` para 5 e refaça o passo 3. Em que etapa os documentos passam a cair?
2. Dê peso 2 à lista densa dentro do RRF. A híbrida alcança a densa? Escolha o peso só com as perguntas da parte `dev` e confira na parte `teste`.
3. Use a híbrida apenas quando a pergunta tiver código ou sigla, e a densa no resto.
