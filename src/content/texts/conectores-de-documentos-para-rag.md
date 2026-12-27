> [!definicao]
>
> Um **conector** é o pedaço de programa que lê **uma** fonte (uma página, um PDF, um bloco de notas na nuvem) e devolve o conteúdo num **formato comum**, que o resto do sistema entende.

> [!analogia] A gaveta dos abridores
>
> A lata pede **abridor**. A garrafa, **saca-rolhas**. O pote a vácuo cede com a ponta da colher. Ferramentas diferentes, e tudo termina na **mesma tigela**, pronto para a receita. E há o coco: nenhum abridor da gaveta resolve. Para ele, só o martelo.

```animacao
gaveta-dos-abridores-ml
```

## O formato comum

Antes de ler qualquer coisa, decida o que cai na tigela. Aqui, uma lista de blocos `(tipo, texto)`:

```py conectores.py
def de_markdown(texto):
    blocos, codigo = [], None
    for linha in texto.splitlines():
        if linha.startswith("~~~"):  # começo ou fim de código
            if codigo is None:
                codigo = []
            else:
                blocos.append(("codigo", "\n".join(codigo)))
                codigo = None
        elif codigo is not None:
            codigo.append(linha)  # dentro do código, nada muda
        elif linha.startswith("#"):
            blocos.append(("titulo", linha.lstrip("# ")))
        elif linha.startswith("- "):
            blocos.append(("item", linha[2:]))
        elif linha.strip():
            blocos.append(("texto", linha.strip()))
    return blocos

md = """# Exportar
Gere a chave antes.
- Abra Empresa
- Clique em Integrações
~~~
curl -H "Chave: teste_1" /v1/cartas
~~~"""
for bloco in de_markdown(md):
    print(bloco)
```

```text
('titulo', 'Exportar')
('texto', 'Gere a chave antes.')
('item', 'Abra Empresa')
('item', 'Clique em Integrações')
('codigo', 'curl -H "Chave: teste_1" /v1/cartas')
```

O código saiu inteiro, com aspas e barras. Um limpador apressado teria estragado o comando.

## HTML: o conteúdo no meio da moldura

Uma página traz menu, rodapé e propaganda. O `html.parser`, que já vem com o Python, percorre as etiquetas, e nós escolhemos o que guardar. Tabelas viram **uma frase por linha, com o nome da coluna junto**:

```py conectores.py
from html.parser import HTMLParser

class Leitor(HTMLParser):
    IGNORAR = {"nav", "footer", "script", "style"}
    TIPOS = {"h1": "titulo", "h2": "titulo", "p": "texto", "li": "item"}

    def __init__(self):
        super().__init__()
        self.blocos, self.fora, self.buf = [], 0, ""

    def handle_starttag(self, tag, attrs):
        if tag in self.IGNORAR:
            self.fora += 1
        if tag in self.TIPOS or tag in ("th", "td"):
            self.buf = ""
        if tag == "table":
            self.cab = []
        if tag == "tr":
            self.linha = []
        if tag == "img" and not self.fora:  # a figura entra pela descrição
            self.blocos.append(("figura", dict(attrs).get("alt") or "sem descrição"))

    def handle_data(self, dado):
        self.buf += dado

    def handle_endtag(self, tag):
        if tag in self.IGNORAR:
            self.fora -= 1
        elif self.fora:
            return
        elif tag in self.TIPOS:
            self.blocos.append((self.TIPOS[tag], self.buf.strip()))
        elif tag == "th":
            self.cab.append(self.buf)
        elif tag == "td":
            self.linha.append(self.buf)
        elif tag == "tr" and self.linha:
            self.blocos.append(
                ("tabela", "; ".join(f"{c}: {v}" for c, v in zip(self.cab, self.linha)))
            )

leitor = Leitor()
leitor.feed("""<nav><p>Início | Sair</p></nav><h1>Planos</h1><p>Escolha o seu.</p>
<table><tr><th>Plano</th><th>Lojas</th></tr><tr><td>Sabiá</td><td>1</td></tr>
<tr><td>Curió</td><td>3</td></tr></table>
<img src="g.png" alt="Gráfico: vendas por plano"><footer><p>2026</p></footer>""")
for bloco in leitor.blocos:
    print(bloco)
```

```text
('titulo', 'Planos')
('texto', 'Escolha o seu.')
('tabela', 'Plano: Sabiá; Lojas: 1')
('tabela', 'Plano: Curió; Lojas: 3')
('figura', 'Gráfico: vendas por plano')
```

“Plano: Curió; Lojas: 3” faz sentido sozinho. A linha “Curió 3” não faria.

## PDF: com ou sem camada de texto

Um PDF não guarda parágrafos. Ele guarda **letras em posições da folha**. Se o arquivo nasceu num editor, essas letras existem, e se chamam **camada de texto**. Se veio de um scanner, há só uma **foto**. Vamos criar um PDF com uma página de cada tipo (`pip install pypdf fpdf2 pillow`):

```py conectores.py
from fpdf import FPDF
from PIL import Image, ImageDraw
from pypdf import PdfReader

pdf = FPDF()
pdf.set_font("Helvetica", size=12)
pdf.add_page()
pdf.multi_cell(0, 8, "Política de troca\nA troca vale por 7 dias, com o recibo.")
foto = Image.new("RGB", (600, 120), "white")
ImageDraw.Draw(foto).text((20, 40), "Recibo assinado", fill="black", font_size=36)
pdf.add_page()
pdf.image(foto, w=150)                                 # a folha "escaneada"
pdf.output("contrato.pdf")

for n, pagina in enumerate(PdfReader("contrato.pdf").pages, 1):
    texto = pagina.extract_text().strip()
    caminho = "texto" if len(texto) > 10 else "precisa de OCR" if pagina.images else "vazia"
    print(n, caminho, repr(texto))
```

```text
1 texto 'Política de troca\nA troca vale por 7 dias, com o recibo.'
2 precisa de OCR ''
```

Nenhum erro na segunda página: só um texto **vazio**. Sem esse teste, metade do contrato sumiria em silêncio.

***OCR*** (reconhecimento de caracteres) é o programa que olha a foto e adivinha as letras. O Tesseract é uma opção aberta, e as nuvens vendem serviços assim. Ele troca “1” por “l” e “0” por “O”. Marque o trecho com `origem: ocr` e desconfie dos números. Aqui paramos na detecção: nenhum OCR foi executado.

## Notion e armazenamento de objetos

No **Notion**, a página chega pela API como uma lista de blocos em JSON, um nível por vez. Cada bloco tem um `type`, e o texto fica dentro dele. Este é um pedaço no [formato documentado](https://developers.notion.com/reference/get-block-children), escrito à mão, sem chamar a API:

```py conectores.py
resposta = {
    "results": [
        {
            "type": "heading_2",
            "has_children": False,
            "heading_2": {"rich_text": [{"plain_text": "Reserva"}]},
        },
        {
            "type": "paragraph",
            "has_children": True,
            "paragraph": {
                "rich_text": [{"plain_text": "Vale por "}, {"plain_text": "48 horas"}]
            },
        },
    ],
    "has_more": True,
    "next_cursor": "abc",
}
NOMES = {"heading_2": "titulo", "paragraph": "texto"}
for b in resposta["results"]:
    print(
        (NOMES[b["type"]], "".join(t["plain_text"] for t in b[b["type"]]["rich_text"])),
        "| buscar filhos" if b["has_children"] else "",
    )
print("pedir a próxima página:", resposta["has_more"])
```

```text
('titulo', 'Reserva') 
('texto', 'Vale por 48 horas') | buscar filhos
pedir a próxima página: True
```

Dois avisos moram nessa resposta: `has_children` (há blocos dentro deste) e `has_more` (há mais blocos depois). Quem ignora um deles indexa só o começo da página.

Num **armazenamento de objetos**, como o [Cloud Storage](/conceitos/cloud-storage) ou o [Azure Blob Storage](/conceitos/azure-blob-storage), o conector **lista** os arquivos, compara a etiqueta de versão de cada um com a da última vez e baixa só o que mudou. Depois, entrega o arquivo ao leitor do formato certo.

> [!nao] Um extrator só para tudo
>
> Transformar qualquer arquivo em texto corrido parece prático. A tabela vira uma sopa de números, e o código perde os espaços.

> [!atencao] Conte antes e depois
>
> Registre páginas lidas, blocos por tipo e páginas vazias em cada execução. Se o manual tinha 210 blocos ontem e tem 12 hoje, o site mudou de desenho e o conector quebrou **sem dar erro**.
