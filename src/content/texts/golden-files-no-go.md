> [!definicao]
>
> Um **golden file** é um arquivo com a **saída certa**, conferida por uma pessoa e guardada junto do teste. Toda vez, o teste gera a saída de novo e compara com ele.

> [!analogia] A peça-modelo da marcenaria
>
> Na parede da oficina fica pendurada **uma cadeira aprovada**. Cada cadeira nova é posta ao lado dela. Diferença no encosto? Ou a nova saiu errada, ou o desenho mudou **de propósito**, e então se pendura outra. Ninguém descreve a cadeira por escrito, medida por medida.

```animacao
peca-modelo-go
```

## O código

```go recibo.go
package recibo

import (
	"fmt"
	"strings"
	"time"
)

type Item struct {
	Nome     string
	Centavos int
}

func Montar(cliente string, quando time.Time, itens []Item) string {
	var b strings.Builder
	fmt.Fprintf(&b, "RECIBO  %s\nCliente: %s\n\n", quando.Format("02/01/2006"), cliente)
	total := 0
	for _, it := range itens {
		fmt.Fprintf(&b, "%-12s %8.2f\n", it.Nome, float64(it.Centavos)/100)
		total += it.Centavos
	}
	fmt.Fprintf(&b, "%-12s %8.2f\n", "TOTAL", float64(total)/100)
	return b.String()
}
```

A data chega como **parâmetro**. Se a função usasse `time.Now()`, a saída mudaria todo dia, e não haveria modelo que servisse.

## O teste

```go recibo_test.go
package recibo

import (
	"flag"
	"os"
	"path/filepath"
	"testing"
	"time"

	"github.com/google/go-cmp/cmp"
)

var atualizar = flag.Bool("update", false, "regrava os arquivos de testdata")

// conferir compara com testdata/<nome>, ou regrava se -update foi usado.
func conferir(t *testing.T, nome, veio string) {
	t.Helper()
	caminho := filepath.Join("testdata", nome)
	if *atualizar {
		if err := os.MkdirAll("testdata", 0o755); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(caminho, []byte(veio), 0o644); err != nil {
			t.Fatal(err)
		}
		return
	}
	certo, err := os.ReadFile(caminho)
	if err != nil {
		t.Fatalf("sem modelo, rode com -update e confira o resultado: %v", err)
	}
	if d := cmp.Diff(string(certo), veio); d != "" {
		t.Errorf("%s mudou (- modelo, + agora):\n%s", nome, d)
	}
}

func TestMontar(t *testing.T) {
	dia := time.Date(2026, 12, 27, 0, 0, 0, 0, time.UTC)
	casos := map[string][]Item{
		"vazio.txt": nil,
		"dois.txt":  {{"cola", 1290}, {"fita", 800}},
	}
	for nome, itens := range casos {
		t.Run(nome, func(t *testing.T) {
			conferir(t, nome, Montar("Ana", dia, itens))
		})
	}
}
```

```bash
go mod tidy 2> /dev/null
go test -update . > /dev/null
cat testdata/dois.txt
```

```text
RECIBO  27/12/2026
Cliente: Ana

cola            12.90
fita             8.00
TOTAL           20.90
```

Agora vem o passo que ninguém pode pular: **leia o arquivo**. Está certo? Só então ele vira o modelo, e vai para o Git junto do teste.

## Quando algo muda

Alguém trocou a largura da coluna de 12 para 10:

```bash
sed -i 's/%-12s/%-10s/g' recibo.go
go test -run 'TestMontar/vazio' .
```

```text
--- FAIL: TestMontar (0.00s)
    --- FAIL: TestMontar/vazio.txt (0.00s)
        recibo_test.go:45: vazio.txt mudou (- modelo, + agora):
              strings.Join({
                  "RECIBO  27/12/2026\nCliente: Ana\n\nTOTAL",
            -     "  ",
                  "          0.00\n",
              }, "")
FAIL
FAIL    exemplo    0.002s
FAIL
```

O `cmp.Diff`, do módulo `go-cmp`, mostra só o que difere. A linha com `-` é a do modelo, e a com `+` é a de agora.

- Foi sem querer? Conserte o código.
- Foi de propósito? Rode `go test -update .` e veja a mudança no `git diff`. Quem revisa também vê, em texto, **como a saída ficou**.

## Onde brilha

| Saída | Vale? |
| --- | --- |
| Texto, HTML ou configuração de um [modelo](/conceitos/text-template-no-go) | Muito |
| Código gerado | Muito |
| JSON de uma API pública | Sim, com cuidado nos campos que variam |
| Um número, uma palavra | Não: escreva no próprio teste |
| Imagem | Difícil: um detalhe invisível muda os bytes |

## O que varia

Horas, ids sorteados, ordem de [map](/conceitos/maps-no-go), pastas temporárias. Duas saídas:

1. **Fixe na entrada**: passe a data e o gerador de ids como parâmetros.
2. **Troque antes de comparar**: um [regexp](/conceitos/regexp-no-go) que põe `<DATA>` no lugar.

A primeira é melhor, porque deixa o código testável de outros jeitos também.

> [!sim] A pasta testdata é especial
>
> O Go ignora pastas com esse nome ao compilar `./...`. Guarde ali qualquer material de teste: planilhas, imagens, arquivos quebrados de propósito. O teste roda **dentro** da pasta do pacote, então o caminho relativo funciona.

> [!nao] Rodar -update sem olhar
>
> O teste passa, sempre. Se a saída estava errada, agora o erro é o modelo oficial. O arquivo novo merece a mesma revisão que uma linha de código.

> [!atencao] Quebra de linha no Windows
>
> O Git pode trocar o fim das linhas ao baixar o projeto, e o teste falha só no computador de um colega. Uma linha no `.gitattributes` resolve: `testdata/* -text`.
