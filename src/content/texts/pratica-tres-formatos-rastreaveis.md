> [!definicao]
>
> Nesta prática, três formatos passam pelo mesmo funil, e cada trecho sai com um **endereço de volta**. Depois, um segundo programa, que só conhece o endereço, precisa achar o trecho na origem.

> [!analogia] A plaquinha do museu
>
> Ao lado do vaso quebrado, uma placa pequena diz: “sítio tal, camada 3, quadrado B4, 1987”. Um pesquisador que nunca viu o vaso pode ir **até o buraco certo**. Sem a placa, é só um vaso bonito, e ninguém sabe se é verdadeiro.

```animacao
plaquinha-do-museu-ml
```

## O desafio

Processe um PDF, uma página HTML e um Markdown. Escolha cinco trechos e reconstrua a localização de cada um. Você precisa de `pip install pypdf fpdf2`.

## Passo 1: criar as três origens

```py origens.py
from fpdf import FPDF

pdf = FPDF()
pdf.set_font("Helvetica", size=12)
for texto in [
    "Contrato de uso. A loja responde pelos preços que publica.",
    "Prazo. O contrato vale por 12 meses e se renova sozinho.",
]:
    pdf.add_page()
    pdf.multi_cell(0, 8, texto)
pdf.output("contrato.pdf")

open("troca.html", "w").write(
    '<h1 id="troca">Troca</h1><p>A troca vale por 7 dias.</p>'
    '<h2 id="recibo">Recibo</h2><p>Sem o recibo, fale com o gerente.</p>'
)
open("api.md", "w").write(
    "# API\n\n## Limites\n\nSão 600 chamadas por minuto.\n\n## Chaves\n\nA chave aparece uma vez.\n"
)
```

## Passo 2: um leitor por formato

Todos devolvem a mesma ficha: arquivo, **endereço**, texto e a impressão digital do **arquivo inteiro** naquele momento.

```py ingestao.py
import hashlib, re
from html.parser import HTMLParser
from pypdf import PdfReader

digital = lambda b: hashlib.sha256(b).hexdigest()[:10]

def ler_pdf(arq):  # endereço: página, início, fim
    for n, pagina in enumerate(PdfReader(arq).pages, 1):
        texto = pagina.extract_text()
        for m in re.finditer(r"[^.]+\.", texto):
            frase = m.group().strip()
            ini = m.start() + m.group().index(frase)
            yield {"pagina": n, "inicio": ini, "fim": ini + len(frase)}, frase

class PorAncora(HTMLParser):  # endereço: âncora, ordem do parágrafo
    def __init__(self):
        super().__init__()
        self.saida, self.id, self.n, self.p = [], "", 0, False

    def handle_starttag(self, tag, attrs):
        if tag in ("h1", "h2"):
            self.id, self.n = dict(attrs).get("id", ""), 0
        self.p = tag == "p"

    def handle_data(self, dado):
        if self.p:
            self.saida.append(({"ancora": self.id, "paragrafo": self.n}, dado))
            self.n += 1
            self.p = False

def ler_html(arq):
    leitor = PorAncora()
    leitor.feed(open(arq).read())
    yield from leitor.saida

def ler_md(arq):  # endereço: caminho da seção, linha
    caminho = []
    for n, linha in enumerate(open(arq).read().splitlines(), 1):
        if m := re.match(r"(#+) (.+)", linha):
            caminho = caminho[: len(m[1]) - 1] + [m[2]]
        elif linha.strip():
            yield {"secao": " > ".join(caminho), "linha": n}, linha

LEITORES = {"pdf": ler_pdf, "html": ler_html, "md": ler_md}
acervo = [
    {"arquivo": arq, "endereco": e, "texto": t, "arquivo_hash": digital(open(arq, "rb").read())}
    for arq in ("contrato.pdf", "troca.html", "api.md")
    for e, t in LEITORES[arq.split(".")[-1]](arq)
]
print(len(acervo), "trechos")
```

```text
8 trechos
```

## Passo 3: escolher cinco e voltar

O `localizar` não recebe o texto. Ele abre a origem de novo e devolve o que encontrou **naquele endereço**.

```py ingestao.py
def localizar(arquivo, endereco):
    for e, texto in LEITORES[arquivo.split(".")[-1]](arquivo):
        if e == endereco: return texto
    return None

def conferir(t):
    if digital(open(t["arquivo"], "rb").read()) != t["arquivo_hash"]: return "ARQUIVO MUDOU"
    return "ok" if localizar(t["arquivo"], t["endereco"]) == t["texto"] else "NÃO ACHEI"

cinco = [acervo[i] for i in (1, 3, 4, 5, 6)]
for t in cinco:
    print(conferir(t), "|", t["arquivo"], t["endereco"], "\n     ", t["texto"])
```

```text
ok | contrato.pdf {'pagina': 1, 'inicio': 17, 'fim': 58} 
      A loja responde pelos preços que publica.
ok | contrato.pdf {'pagina': 2, 'inicio': 7, 'fim': 56} 
      O contrato vale por 12 meses e se renova sozinho.
ok | troca.html {'ancora': 'troca', 'paragrafo': 0} 
      A troca vale por 7 dias.
ok | troca.html {'ancora': 'recibo', 'paragrafo': 0} 
      Sem o recibo, fale com o gerente.
ok | api.md {'secao': 'API > Limites', 'linha': 5} 
      São 600 chamadas por minuto.
```

## Passo 4: provar que ele também acusa

Um conferidor que sempre diz “ok” não confere nada. Mude uma origem e rode outra vez:

```py ingestao.py
s = open("api.md").read()
open("api.md", "w").write(s.replace("600", "900"))
for t in cinco:
    print(conferir(t), "|", t["arquivo"], "|", t["texto"])
```

```text
ok | contrato.pdf | A loja responde pelos preços que publica.
ok | contrato.pdf | O contrato vale por 12 meses e se renova sozinho.
ok | troca.html | A troca vale por 7 dias.
ok | troca.html | Sem o recibo, fale com o gerente.
ARQUIVO MUDOU | api.md | São 600 chamadas por minuto.
```

## O que concluir

- O endereço muda de forma, e o **contrato** é um só: com arquivo e endereço, chega-se ao texto.
- A página do PDF serve à pessoa, e os offsets servem ao programa. Guarde os dois.
- O hash do arquivo separa “a origem mudou” de “o meu endereço está errado”. São defeitos diferentes, com donos diferentes.

## Limitação

Os três arquivos foram feitos sob medida: uma coluna, frases curtas, âncoras em todos os títulos. O corte por ponto final quebraria em “art. 5º” ou “R$ 1.200”. PDFs com colunas, notas de rodapé e páginas escaneadas exigem a [limpeza](/conceitos/limpeza-de-documentos-para-rag) antes, e o texto extraído pode mudar quando você **atualiza a biblioteca** que lê o PDF.

## Vá além

1. Troque a ordem de dois parágrafos no HTML, sem mudar o texto. O que o conferidor diz? Isso é defeito ou é o certo?
2. Guarde o texto extraído de cada versão e faça o `conferir` comparar com ele, para distinguir “mudou o parágrafo” de “mudou o arquivo”.
3. Gere um link que abra o PDF na página, com `contrato.pdf#page=2`, que a maioria dos leitores de navegador entende.
