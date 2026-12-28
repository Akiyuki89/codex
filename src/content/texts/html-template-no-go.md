> [!definicao]
>
> O pacote **`html/template`** junta um HTML com **lacunas** e os seus dados, e produz a página pronta. Ele sabe em que parte do HTML está cada lacuna e **neutraliza** textos perigosos.

> [!analogia] A carta padrão do banco
>
> “Prezado(a) **{{nome}}**, sua fatura de **{{valor}}** vence dia **{{data}}**.” O texto é escrito uma vez. Milhares de cartas saem dele. E, se alguém se cadastrou com o nome “*rasgue esta carta*”, isso sai **escrito** na carta, e não vira uma ordem.

```animacao
carta-padrao-do-banco-go
```

## O modelo e os dados

```go
package main

import (
	"html/template"
	"os"
)

const pagina = `<h1>{{.Loja}}</h1>
{{- if .Pecas}}
<ul>
{{- range .Pecas}}
  <li>{{.Nome}}: {{.Qtd}}{{if lt .Qtd 5}} (acabando){{end}}</li>
{{- end}}
</ul>
{{- else}}
<p>Nada por aqui.</p>
{{- end}}
`

type Peca struct {
	Nome string
	Qtd  int
}

func main() {
	t := template.Must(template.New("lista").Parse(pagina))
	t.Execute(os.Stdout, map[string]any{
		"Loja":  "Ferragens Sol",
		"Pecas": []Peca{{"cola", 2}, {"prego", 200}},
	})
}
```

```text
<h1>Ferragens Sol</h1>
<ul>
  <li>cola: 2 (acabando)</li>
  <li>prego: 200</li>
</ul>
```

| Escrito | Faz |
| --- | --- |
| `{{.Nome}}` | Mostra o campo |
| `{{if .X}}…{{else}}…{{end}}` | Decide |
| `{{range .Lista}}…{{end}}` | Repete. Lá dentro, o ponto é o **item** |
| `{{- ` e ` -}}` | Tiram o espaço em branco em volta |
| `{{$.Loja}}` | Volta ao dado de fora, de dentro de um `range` |

O **ponto** é “o que tenho em mãos agora”. Na página, é o mapa inteiro. Dentro do `range`, é uma peça.

## Por que é seguro

```go
package main

import (
	"html/template"
	"os"
)

func main() {
	t := template.Must(template.New("c").Parse(
		"<p>{{.}}</p>\n<a href=\"/busca?q={{.}}\">buscar</a>\n"))
	t.Execute(os.Stdout, `<script>roubar()</script>`)
}
```

```text
<p>&lt;script&gt;roubar()&lt;/script&gt;</p>
<a href="/busca?q=%3cscript%3eroubar%28%29%3c%2fscript%3e">buscar</a>
```

O mesmo texto saiu de **dois jeitos**: no parágrafo, virou letras inofensivas; no endereço, foi codificado como manda o formato de URL. Isso barra o ataque *XSS*, em que alguém tenta pôr um programa dentro da sua página.

> [!nao] text/template para HTML
>
> Ele tem a mesma cara e **não protege nada**. É para e-mails de texto, configurações, código gerado. Confira o import.

## Num servidor

```html paginas/base.html
{{define "base"}}<!doctype html>
<title>{{template "titulo" .}}</title>
<main>{{template "conteudo" .}}</main>
{{end}}
```

```html paginas/inicio.html
{{define "titulo"}}Início{{end}}
{{define "conteudo"}}<p>Olá, {{.}}!</p>{{end}}
```

```go main.go
package main

import (
	"bytes"
	"embed"
	"html/template"
	"log"
	"net/http"
)

//go:embed paginas
var arquivos embed.FS

var inicio = template.Must(template.ParseFS(arquivos, "paginas/base.html", "paginas/inicio.html"))

func main() {
	http.HandleFunc("GET /{$}", func(w http.ResponseWriter, r *http.Request) {
		var pronta bytes.Buffer
		if err := inicio.ExecuteTemplate(&pronta, "base", "Ana"); err != nil {
			log.Println(err)
			http.Error(w, "erro interno", http.StatusInternalServerError)
			return
		}
		pronta.WriteTo(w)
	})
	log.Fatal(http.ListenAndServe("localhost:8080", nil))
}
```

```bash
curl localhost:8080
```

```text
<!doctype html>
<title>Início</title>
<main><p>Olá, Ana!</p></main>
```

- **`define`** dá nome a um pedaço, e **`template`** o chama. É assim que várias páginas dividem o mesmo esqueleto.
- **`template.Must`** derruba o programa na partida se o modelo estiver errado. Melhor saber já.
- O **`bytes.Buffer`** no meio evita mandar meia página: se der erro na metade, ainda dá para responder 500.

## Quando escolher

> [!sim] Combina com
>
> Painéis internos, páginas simples, e-mails, e sites que atualizam pedaços com bibliotecas como o htmx. Para gerar texto que não é HTML, use o [text/template](/conceitos/text-template-no-go).

> [!nao] Pense em outra coisa
>
> Telas cheias de interação, com muito estado no navegador. Aí, Go faz a API, e um framework de interface faz a tela.

> [!atencao] O compilador não olha para dentro do modelo
>
> Um `{{.Nmoe}}` só falha quando a página é pedida. Tenha um teste que executa cada modelo com dados de exemplo. Se quiser a conferência na compilação, conheça o projeto **templ**.
