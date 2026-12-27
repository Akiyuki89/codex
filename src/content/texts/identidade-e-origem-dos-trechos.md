> [!definicao]
>
> A **identidade** de um trecho é o conjunto de campos que responde: **quem é você, de onde saiu, em que versão, quem pode ler e até quando vale**. Quem é da área chama esses campos de **metadados**.

> [!analogia] A etiqueta da bolsa de sangue
>
> No banco de sangue, toda bolsa parece igual. O que salva é a **etiqueta**: um **código** único, de que **doação** saiu, até quando **vale** e **quem pode receber**. Ninguém abre a bolsa para descobrir. Sem etiqueta, ela é descartada, por melhor que seja o conteúdo.

```animacao
bolsa-de-sangue-ml
```

## ID estável, versão e hash

São três perguntas parecidas, e cada uma tem o seu campo:

| Campo | Pergunta | Muda quando |
| --- | --- | --- |
| `id` | **Quem** é este trecho? | Nunca, enquanto ele existir |
| `versao` | De que **edição** do documento? | O documento é publicado de novo |
| `hash` | O **texto** é o mesmo de antes? | Uma letra muda |

O `id` precisa ser **calculado**, e não sorteado. Se cada execução inventa um número novo, a segunda indexação duplica tudo.

```py etiqueta.py
import hashlib
from dataclasses import dataclass
from datetime import date

def digital(texto):
    return hashlib.sha256(texto.encode()).hexdigest()[:12]

@dataclass(frozen=True)
class Trecho:
    id: str
    documento: str
    versao: int
    hash: str
    texto: str
    secao: str
    pagina: int | None
    url: str
    inicio: int
    fim: int
    tenant: str
    grupos: frozenset
    vale_de: date
    vale_ate: date | None = None

def novo_id(tenant, documento, secao, ordem):
    return digital(f"{tenant}|{documento}|{secao}|{ordem}")  # as mesmas entradas, o mesmo id

print(novo_id("aurora", "troca", "Prazo", 0))
print(novo_id("aurora", "troca", "Prazo", 0), "de novo, igual")
print(novo_id("boreal", "troca", "Prazo", 0), "outro cliente, outro id")
```

```text
3fa7ba3b8c3e
3fa7ba3b8c3e de novo, igual
ab960d57c91d outro cliente, outro id
```

O **tenant** entra na conta. *Tenant* é cada cliente de um sistema compartilhado. Duas lojas podem ter um documento “troca”, e os trechos delas nunca devem se confundir.

## Seção, página, URL e offsets

**Offset** é a posição de uma letra, contada do início do texto. `inicio=17` e `fim=67` cercam o trecho com precisão. A **seção** ajuda a pessoa a se localizar, a **página** serve ao PDF, e a **URL** abre o documento.

```py etiqueta.py
documento = """# Troca
## Prazo
A troca vale por 7 dias. Conte a partir da compra.
## Recibo
Sem o recibo, fale com o gerente."""

def fatiar(texto, tenant, doc, versao, url, grupos, vale_de):
    trechos, secao, ordem, pos = [], "", 0, 0
    for linha in texto.splitlines(keepends=True):
        limpa = linha.rstrip("\n")
        if limpa.startswith("#"):
            secao, ordem = limpa.lstrip("# "), 0
        else:
            trechos.append(Trecho(
                novo_id(tenant, doc, secao, ordem), doc, versao, digital(limpa), limpa,
                secao, None, f"{url}#{secao.lower()}", pos, pos + len(limpa),
                tenant, frozenset(grupos), vale_de))
            ordem += 1
        pos += len(linha)
    return trechos

v1 = fatiar(documento, "aurora", "troca", 1, "https://ajuda.exemplo/troca",
            ["loja"], date(2026, 1, 1))
for t in v1:
    print(t.id, t.secao, (t.inicio, t.fim), t.url)
    assert documento[t.inicio:t.fim] == t.texto          # a prova: cortar e comparar
```

```text
3fa7ba3b8c3e Prazo (17, 67) https://ajuda.exemplo/troca#prazo
b1b1c3af1e6c Recibo (78, 111) https://ajuda.exemplo/troca#recibo
```

O `assert` é a linha mais importante da página. Se ele passa, qualquer citação pode ser conferida por um programa.

Os offsets contam a partir de **um texto específico**: o extraído, naquela versão. Guarde esse texto. No PDF original, a posição 17 não quer dizer nada.

## Reindexar olhando a etiqueta

Mudou uma frase do documento. Com `id` e `hash`, o programa sabe o que refazer:

```py etiqueta.py
novo = documento.replace("7 dias", "10 dias")
v2 = fatiar(novo, "aurora", "troca", 2, "https://ajuda.exemplo/troca", ["loja"], date(2026, 6, 1))
antes = {t.id: t.hash for t in v1}
for t in v2:
    print(t.secao, "mudou, refazer o vetor" if antes.get(t.id) != t.hash else "igual, reaproveitar",
          "| offsets", (t.inicio, t.fim))
```

```text
Prazo mudou, refazer o vetor | offsets (17, 68)
Recibo igual, reaproveitar | offsets (79, 112)
```

O trecho “Recibo” tem o mesmo texto e **outra posição**, porque uma letra a mais entrou antes dele. O vetor pode ser reaproveitado, e os offsets têm de ser regravados.

## Tenant, grupos e vigência

Os três respondem “**este leitor, hoje**, pode ver isto?”:

```py etiqueta.py
def visivel(t, tenant, grupos, hoje):
    return (t.tenant == tenant and bool(t.grupos & grupos)
            and t.vale_de <= hoje and (t.vale_ate is None or hoje <= t.vale_ate))

t = v2[0]
print(visivel(t, "aurora", {"loja"}, date(2026, 7, 1)))
print(visivel(t, "boreal", {"loja"}, date(2026, 7, 1)), "outro cliente")
print(visivel(t, "aurora", {"loja"}, date(2026, 3, 1)), "ainda não valia")
```

```text
True
False outro cliente
False ainda não valia
```

Num sistema real, essa regra vira uma condição **dentro da busca**, no banco, como em [autorização no RAG](/conceitos/autorizacao-no-rag).

> [!nao] Usar o hash como id
>
> Se o texto muda, o hash muda, e o trecho antigo vira um órfão que ninguém sabe apagar. Além disso, dois clientes com a mesma frase teriam o mesmo id.

> [!atencao] A ordem é frágil
>
> O `id` acima usa a posição do parágrafo na seção. Se alguém insere um parágrafo no começo, todos os seguintes trocam de id. O sistema continua certo, só refaz mais trabalho. Quando a fonte dá um id próprio para cada bloco, como o Notion, use o dela.
