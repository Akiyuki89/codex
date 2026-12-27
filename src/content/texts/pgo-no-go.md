> [!definicao]
>
> **PGO** (*profile-guided optimization*) é compilar com um **perfil de uso** na mão. O compilador vê onde o programa passa o tempo e capricha **ali**, em vez de tratar todas as funções igual.

> [!analogia] As trilhas no gramado
>
> O campus foi inaugurado com calçadas retas, desenhadas no papel. Meses depois, o gramado tem **trilhas de terra**, por onde as pessoas passam de verdade. O jardineiro esperto não discute: **calça as trilhas**. O perfil é a foto aérea do gramado.

```animacao
trilhas-no-gramado-go
```

## Um programa para medir

A função `pontuar` é usada o tempo todo, e é grande demais para ser [embutida](/conceitos/inlining-no-go):

```go main.go
package main

import (
	"flag"
	"fmt"
	"log"
	"os"
	"runtime/pprof"
	"strings"
)

func pontuar(s string, vetadas []string) int {
	pontos := 0
	for _, v := range vetadas {
		if strings.Contains(s, v) {
			return 0
		}
	}
	for i, r := range s {
		switch {
		case r >= '0' && r <= '9':
			pontos += 3
		case r >= 'A' && r <= 'Z':
			pontos += 2 + i%2
		case r == '-', r == '_', r == '.', r == ' ':
			pontos++
		default:
			pontos += len(s) - i
		}
	}
	return pontos
}

func main() {
	perfil := flag.String("perfil", "", "grava o perfil de CPU neste arquivo")
	flag.Parse()
	if *perfil != "" {
		f, err := os.Create(*perfil)
		if err != nil {
			log.Fatal(err)
		}
		defer f.Close()
		pprof.StartCPUProfile(f)
		defer pprof.StopCPUProfile()
	}
	vetadas := []string{"teste"}
	total := 0
	for range 20_000_000 {
		total += pontuar("Cola-500", vetadas)
	}
	fmt.Println(total)
}
```

## Antes e depois

Sem perfil, o compilador recusa. Depois de uma execução com perfil, muda de ideia:

```bash
echo 'SEM PERFIL'
go build -o app -gcflags=-m=2 . 2>&1 | grep -E 'inline.* pontuar' | cut -c1-90

./app -perfil=default.pgo > /dev/null   # colhe o perfil

echo 'COM PERFIL'
go build -o app -gcflags=-m=2 . 2>&1 | grep -E 'inline.* pontuar|call to pontuar' | cut -c1-80
```

```text
SEM PERFIL
./main.go:12:6: cannot inline pontuar: function too complex: cost 147 exceeds budget 80
COM PERFIL
./main.go:12:6: can inline pontuar with cost 603 as: func(string, []string) int
./main.go:49:19: inlining call to pontuar
```

O que mudou foi o **orçamento**: para chamadas quentes, ele sobe de 80 para 2000. O custo também aparece maior, porque agora mais coisa é embutida **dentro** dela. Mesmo assim, coube.

O nome **`default.pgo`**, na pasta do `main`, é tudo o que o `go build` precisa. Nenhuma opção foi passada.

## O que ele melhora

| Melhoria | Quer dizer |
| --- | --- |
| Embutir mais | Funções quentes entram no lugar da chamada |
| Chamada direta | Uma [interface](/conceitos/interfaces-no-go) que quase sempre tem o mesmo tipo ganha um atalho para ele |
| Arrumação do código | Os trechos quentes ficam juntos no executável |

A documentação do Go fala em ganhos de **2 a 14%** de CPU nos programas medidos por eles. O seu número, só o seu [benchmark](/conceitos/benchmarks-no-go) diz.

## Na vida real

O perfil bom é o de **produção**, com o movimento de verdade. Colha pelo [pprof](/conceitos/pprof-no-go) de um servidor no ar:

```bash
curl -o copia1.pprof "http://localhost:6060/debug/pprof/profile?seconds=30"
curl -o copia2.pprof "http://localhost:6060/debug/pprof/profile?seconds=30"

go tool pprof -proto copia1.pprof copia2.pprof > cmd/app/default.pgo   # junta os dois
```

**O ciclo**

```fluxo
Publique uma versão comum
Colha perfis de algumas cópias, em horário de movimento
Junte num default.pgo e ponha no Git
Publique de novo
Repita a cada tantas versões
```

## Dúvidas comuns

| Pergunta | Resposta |
| --- | --- |
| E se o código mudou desde o perfil? | Ele usa o que ainda reconhece e ignora o resto |
| Um perfil ruim deixa mais lento? | O desenho evita isso. Ele só deixa de ajudar |
| Preciso de um perfil por sistema operacional? | Não: um serve para todos |
| O executável cresce? | Um pouco, por causa das funções copiadas |
| A compilação demora mais? | Sim, sobretudo na primeira vez |

> [!sim] Confira se entrou
>
> `go version -m app` lista a opção `-pgo` com o caminho do perfil. Se a linha não está lá, o arquivo ficou na pasta errada.

> [!nao] Usar o perfil de um teste pequeno
>
> Um microbenchmark diz que uma função é tudo no mundo. O compilador acredita. Colha de um uso que pareça o real, ou é melhor não usar.

> [!atencao] Primeiro o projeto, depois o PGO
>
> Ele melhora alguns por cento do que já existe. Uma consulta repetida cem vezes num laço continua sendo repetida cem vezes, só que um pouco mais depressa. Comece pelas [mudanças grandes](/conceitos/otimizacoes-no-go).
