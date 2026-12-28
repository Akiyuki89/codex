> [!definicao]
>
> O **`embed`** copia arquivos do projeto **para dentro do executável** na hora da compilação. O programa chega ao servidor com tudo junto.

> [!analogia] A marmita
>
> Você pode ir trabalhar contando que o restaurante esteja aberto. Ou levar **a marmita na bolsa**: chegou, comeu. Com o `embed`, o programa leva a própria marmita. Não importa em que pasta ele rode, nem o que existe por lá.

```animacao
marmita-na-bolsa-go
```

## O projeto

```arvore
saudacao/
  go.mod
  main.go
  versao.txt
  site/
    index.html
    estilo.css
```

```go main.go
package main

import (
	"embed"
	"fmt"
	"io/fs"
	"strings"
)

//go:embed versao.txt
var versao string

//go:embed site
var site embed.FS

func main() {
	fmt.Println("versão", strings.TrimSpace(versao))

	pagina, err := site.ReadFile("site/index.html")
	fmt.Printf("%s%v\n", pagina, err)

	fs.WalkDir(site, ".", func(caminho string, d fs.DirEntry, err error) error {
		if err == nil && !d.IsDir() {
			fmt.Println("levei", caminho)
		}
		return err
	})
}
```

```bash
go build -o /tmp/saudacao .
cd / && /tmp/saudacao
```

```text
versão 2.4.0
<h1>Oficina</h1>
<nil>
levei site/estilo.css
levei site/index.html
```

O programa rodou em **outra pasta**, sem nenhum dos arquivos por perto. Estava tudo na bolsa.

## As regras da diretiva

- `//go:embed` fica **colado** na barra dupla, sem espaço. Com espaço, vira um comentário comum, e o arquivo não entra.
- A variável fica na linha de baixo, **fora** das funções.
- O caminho é relativo ao arquivo `.go` e não pode subir com `..`.
- Nomes que começam com ponto ou sublinhado ficam de fora, a menos que você escreva `all:site`.

| Tipo da variável | Recebe |
| --- | --- |
| `string` | Um arquivo de texto |
| `[]byte` | Um arquivo qualquer |
| `embed.FS` | Vários arquivos e pastas |

## Servir um site inteiro

```go
publico, err := fs.Sub(site, "site") // tira o prefixo "site/"
if err != nil {
	return err
}
http.Handle("/", http.FileServerFS(publico))
```

Um único executável com a API e as páginas. Publicar é copiar um arquivo.

## Quando usar

> [!sim] Combina com
>
> [Modelos HTML](/conceitos/html-template-no-go), [migrações](/conceitos/migracoes-no-go) do banco, telas de administração, textos de ajuda e a lista de fusos.

> [!nao] Não combina com
>
> Vídeos grandes, arquivos que mudam sem uma nova versão, e **segredos**: qualquer pessoa com o executável consegue ler o que há dentro.

> [!atencao] Desenvolver sem recompilar
>
> Durante o desenvolvimento, dá para trocar por `os.DirFS("site")`, que lê do disco. Os dois servem para a mesma interface, `fs.FS`. Receba um `fs.FS` nas suas funções e escolha na `main`.
