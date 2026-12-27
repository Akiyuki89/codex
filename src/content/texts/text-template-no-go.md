> [!definicao]
>
> O **`text/template`** junta um **modelo**, com lacunas entre `{{` e `}}`, e os **dados** que as preenchem. O resultado é um texto: um e-mail, um arquivo de configuração, um relatório, até código Go.

> [!analogia] O bordado da camisa
>
> O time inteiro tem o mesmo desenho: escudo, listra, patrocinador. A bordadeira tem **um** molde. Muda só o **nome** e o **número** de cada jogador. Mudou o patrocinador? Troca-se o molde uma vez, e não vinte e duas camisas.

```animacao
bordado-da-camisa-go
```

## O primeiro

```go
type Pedido struct {
	Cliente string
	Itens   []string
	Urgente bool
}

const modelo = `Olá, {{.Cliente}}!
{{if .Urgente}}Seu pedido sai hoje.
{{end}}Itens:
{{range .Itens}}- {{.}}
{{end}}`

func main() {
	t := template.Must(template.New("aviso").Parse(modelo))
	p := Pedido{"Ana", []string{"cola", "fita"}, true}
	if err := t.Execute(os.Stdout, p); err != nil {
		fmt.Println(err)
	}
}
```

```text
Olá, Ana!
Seu pedido sai hoje.
Itens:
- cola
- fita
```

O **ponto** é “o dado de agora”. Lá em cima, ele é o `Pedido`, e `.Cliente` é um campo dele. Dentro do `range`, ele passa a ser **cada item**. Para alcançar o de fora ali dentro, use `$`, como em `$.Cliente`.

| Ação | Faz |
| --- | --- |
| `{{.Campo}}` | Escreve o campo |
| `{{if .X}} … {{else}} … {{end}}` | Escolhe |
| `{{range .Lista}} … {{else}} … {{end}}` | Repete; o `else` vale para lista vazia |
| `{{with .X}} … {{end}}` | Entra no `X`, se não for vazio |
| `{{/* nota */}}` | Comentário |
| `{{template "nome" .}}` | Encaixa outro modelo |

## Só campos com maiúscula

```go
type Loja struct{ nome string }

func main() {
	t := template.Must(template.New("loja").Parse("{{.nome}}\n"))
	fmt.Println(t.Execute(os.Stdout, Loja{"Oficina"}))
}
```

```text
template: loja:1:2: executing "loja" at <.nome>: nome is an unexported field of struct type main.Loja
```

O pacote olha a struct de fora, como o [JSON](/conceitos/json-no-go). Repare que o erro só apareceu **ao executar**: o compilador não lê o modelo. Um teste que executa cada modelo uma vez pega isso.

## Contas e funções

Uma barra vertical passa o resultado adiante. E você pode registrar funções suas:

```go
funcoes := template.FuncMap{
	"reais":     func(c int) string { return fmt.Sprintf("R$ %d,%02d", c/100, c%100) },
	"maiuscula": strings.ToUpper,
}

t := template.Must(template.New("nota").Funcs(funcoes).Parse(
	`{{range $i, $x := .}}{{if $i}}, {{end}}{{$x.Nome | maiuscula}}: {{reais $x.Preco}}{{end}}
total de {{len .}} itens
`))

type item struct {
	Nome  string
	Preco int
}
t.Execute(os.Stdout, []item{{"cola", 1290}, {"fita", 800}})
```

```text
COLA: R$ 12,90, FITA: R$ 8,00
total de 2 itens
```

O `{{if $i}}, {{end}}` é um truque comum: o índice `0` conta como falso, então a vírgula não sai antes do primeiro.

O `Funcs` vem **antes** do `Parse`. Se não, ele reclama que não conhece a função.

## O espaço em branco

As linhas das ações deixam buracos. Um **traço** junto da chave come o espaço daquele lado:

```go
const modelo = `portas:
{{- range .}}
  - {{.}}
{{- end}}
fim
`

func main() {
	template.Must(template.New("yaml").Parse(modelo)).Execute(os.Stdout, []int{80, 443})
}
```

```text
portas:
  - 80
  - 443
fim
```

`{{-` come tudo à esquerda, inclusive a quebra de linha. `-}}` come à direita.

## Modelos em arquivos

Com [embed](/conceitos/embed-no-go), eles viajam dentro do executável:

```go
//go:embed modelos/*.txt
var pasta embed.FS

var modelos = template.Must(template.ParseFS(pasta, "modelos/*.txt"))

// modelos.ExecuteTemplate(w, "aviso.txt", dados)
```

> [!sim] Escreva num buffer primeiro
>
> Se o modelo falha no meio, metade já foi para o cliente. Execute num `bytes.Buffer` e, se der certo, copie de uma vez.

> [!nao] Usar text/template para página web
>
> Ele escreve o que recebe. Se o cliente se chama `<script>…`, o navegador executa. O [html/template](/conceitos/html-template-no-go) tem as mesmas ações e protege cada lacuna.

> [!atencao] Campo que falta num map
>
> Com uma struct, um nome errado dá erro. Com um **map**, a lacuna vira `<no value>`, e segue em frente. Ponha `.Option("missingkey=error")` no modelo, e ele para.
