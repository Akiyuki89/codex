> [!definicao]
>
> **Indexar** é transformar documentos em **trechos fáceis de achar**, antes de qualquer pergunta. O conjunto de documentos se chama ***corpus***. O resultado guardado se chama **índice**.

> [!analogia] O fotógrafo da formatura
>
> Ele tira 3 mil fotos em um dia. Se só jogasse tudo numa caixa, cada família passaria a tarde procurando. Então, na véspera da entrega, ele **separa** as boas, **recorta**, **etiqueta** por turma e nome e guarda em envelopes. Quando a mãe chega, a busca leva segundos. E cada envelope só sai para **a família certa**.

```animacao
envelopes-da-formatura-ml
```

## As etapas

**Do arquivo ao índice**

```fluxo
Fonte: onde o documento mora
Extração: tirar o texto do formato
Normalização: limpar o texto
Fragmentação: cortar em trechos
Vetorização: resumir cada trecho em números
Persistência: gravar com versão e permissão
```

Esse é o **fluxo de escrita**. Ele roda quando um documento nasce, muda ou some, longe da pressa de quem pergunta.

## Fonte, extração e normalização

A **fonte** pode ser uma página, um PDF, um registro. A **extração** tira dela o texto. A **normalização** deixa esse texto num padrão: espaços, acentos gravados de um jeito só, sem restos do formato.

```py indexar.py
import re, unicodedata

fonte = {
    "id": "politica-de-troca",
    "html": "<h1>Troca</h1><p>A  troca vale por 7 dias.</p>"
            "<p>Leve o recibo.&nbsp;Sem ele, fale com o gerente.</p>",
}

def extrair(html):
    texto = re.sub(r"</(h1|p)>", "\n", html)                 # fim de bloco vira linha
    return re.sub(r"<[^>]+>", "", texto).replace("&nbsp;", " ")

def normalizar(texto):
    texto = unicodedata.normalize("NFC", texto)              # acento gravado de um jeito só
    linhas = [re.sub(r"\s+", " ", l).strip() for l in texto.split("\n")]
    return "\n".join(l for l in linhas if l)

texto = normalizar(extrair(fonte["html"]))
print(texto)
```

```text
Troca
A troca vale por 7 dias.
Leve o recibo. Sem ele, fale com o gerente.
```

Expressões regulares bastam para este exemplo de duas linhas. Para HTML de verdade, use um leitor próprio, como mostra [a página de conectores](/conceitos/conectores-de-documentos-para-rag).

## Fragmentação, vetorização e gravação

**Fragmentar** é cortar em pedaços pequenos, os *chunks*, porque ninguém quer 40 páginas como resposta. **Vetorizar** é trocar cada pedaço por uma lista de números, de modo que pedaços parecidos tenham listas parecidas. Essa lista é o [*embedding*](/conceitos/embeddings).

Para enxergar o encaixe sem baixar um modelo, o nosso vetor será bem rústico: cada palavra soma 1 numa das 64 posições.

```py indexar.py
import hashlib, json, sqlite3
import numpy as np

def vetor(texto):
    v = np.zeros(64)
    for palavra in re.findall(r"\w+", texto.lower()):
        v[int(hashlib.md5(palavra.encode()).hexdigest(), 16) % 64] += 1
    return v / np.linalg.norm(v)

banco = sqlite3.connect("indice.db")
banco.execute("""CREATE TABLE IF NOT EXISTS trechos (
    id TEXT PRIMARY KEY, documento TEXT, texto TEXT, vetor TEXT,
    versao_corpus TEXT, grupos TEXT)""")

def indexar(documento, texto, versao, grupos):
    for n, pedaco in enumerate(texto.split("\n")):
        banco.execute("INSERT OR REPLACE INTO trechos VALUES (?,?,?,?,?,?)", (
            f"{documento}#{n}", documento, pedaco,
            json.dumps(vetor(pedaco).round(3).tolist()), versao, json.dumps(grupos)))
    banco.commit()

indexar(fonte["id"], texto, versao="2026-12-01", grupos=["loja", "suporte"])
indexar("tabela-de-comissao", "A comissão do vendedor é de 3%.", "2026-12-01", ["gerencia"])
for id_, pedaco, versao, grupos in banco.execute(
        "SELECT id, texto, versao_corpus, grupos FROM trechos"):
    print(versao, grupos, id_, "|", pedaco)
```

```text
2026-12-01 ["loja", "suporte"] politica-de-troca#0 | Troca
2026-12-01 ["loja", "suporte"] politica-de-troca#1 | A troca vale por 7 dias.
2026-12-01 ["loja", "suporte"] politica-de-troca#2 | Leve o recibo. Sem ele, fale com o gerente.
2026-12-01 ["gerencia"] tabela-de-comissao#0 | A comissão do vendedor é de 3%.
```

O `INSERT OR REPLACE` com um `id` previsível deixa rodar tudo de novo sem criar cópias. Isso se chama [idempotência](/conceitos/idempotencia), e vai fazer falta quando os documentos começarem a mudar.

## Versão do corpus e permissão por documento

Repare nas duas últimas colunas. Elas parecem burocracia e respondem às perguntas mais difíceis do futuro:

- **`versao_corpus`**: “por que a resposta de terça foi diferente?” Porque terça usava outro conjunto de documentos.
- **`grupos`**: “quem pode ler isto?” A permissão viaja **com o trecho**. Assim, a busca consegue filtrar **antes** de escolher os candidatos.

> [!nao] Indexar primeiro e pensar em acesso depois
>
> Se a tabela de comissão entrou no índice sem dono, qualquer pergunta pode trazê-la. Acrescentar permissão mais tarde obriga a reprocessar tudo.

> [!atencao] Guarde também o texto original
>
> Vetores não voltam a ser texto. Quando você trocar de modelo, de corte ou de limpeza, vai precisar do documento extraído. Guardá-lo custa pouco e evita ler todas as fontes outra vez.
