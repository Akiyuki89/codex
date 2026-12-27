> [!definicao]
>
> **Otimizar** é gastar menos tempo ou memória para fazer o mesmo. O caminho é sempre igual: medir, achar o que mais pesa, mudar **uma** coisa e medir de novo. O **PGO** faz o próprio compilador aprender com um perfil do seu programa.

> [!analogia] A mudança de casa
>
> Você levou doze horas. Trocar a caminhonete por uma mais veloz economiza dez minutos. Olhando com calma, foram **quarenta viagens com uma caixa cada**. Encher a caminhonete resolve. E um motorista que já fez o trajeto, e sabe onde trava, ajuda mais um pouco: isso é o PGO.

```animacao
mudanca-de-casa-go
```

## A ordem certa

**Do maior ganho para o menor**

```fluxo
Não fazer: guardar o resultado, buscar só o necessário
Fazer menos vezes: uma consulta em vez de cem
Escolher a estrutura certa: map em vez de varrer a lista
Pedir memória de uma vez
Detalhes: só no trecho que o perfil apontou
```

## Trocar a estrutura

Quantos nomes da segunda lista estão na primeira?

```go cruzar.go
package cruzar

import "slices"

func Varrendo(a, b []string) (n int) {
	for _, nome := range b {
		if slices.Contains(a, nome) { // percorre tudo, toda vez
			n++
		}
	}
	return n
}

func ComMap(a, b []string) (n int) {
	existe := make(map[string]struct{}, len(a)) // tamanho já sabido
	for _, nome := range a {
		existe[nome] = struct{}{}
	}
	for _, nome := range b {
		if _, ok := existe[nome]; ok {
			n++
		}
	}
	return n
}
```

```go cruzar_test.go
package cruzar

import (
	"fmt"
	"testing"
)

func lista(n int) []string {
	l := make([]string, 0, n)
	for i := range n {
		l = append(l, fmt.Sprintf("cliente-%05d", i))
	}
	return l
}

func BenchmarkCruzar(b *testing.B) {
	for _, n := range []int{5, 5000} {
		x := lista(n)
		b.Run(fmt.Sprintf("varrendo/n=%d", n), func(b *testing.B) {
			for b.Loop() {
				Varrendo(x, x)
			}
		})
		b.Run(fmt.Sprintf("map/n=%d", n), func(b *testing.B) {
			for b.Loop() {
				ComMap(x, x)
			}
		})
	}
}
```

```bash
go test -bench=.
```

```text
BenchmarkCruzar/varrendo/n=5-6             40482206            29.55 ns/op
BenchmarkCruzar/map/n=5-6                  17195628            71.40 ns/op
BenchmarkCruzar/varrendo/n=5000-6                58      20955516 ns/op
BenchmarkCruzar/map/n=5000-6                  10000        162135 ns/op
```

Com **5** itens, varrer pode até ganhar. Com **5 mil**, não há comparação. O tamanho dos seus dados decide, e não a regra decorada.

## Os ganhos que quase sempre valem

| Troque | Por |
| --- | --- |
| `append` às cegas | `make([]T, 0, n)` |
| `s += x` num laço | [strings.Builder](/conceitos/pacote-strings-no-go) |
| Expressão regular dentro da função | Compilada uma vez, fora |
| Ler o arquivo inteiro | [Ler por partes](/conceitos/io-e-bufio) |
| Uma consulta por item | [Uma consulta com todos](/conceitos/consultas-no-go) |

## PGO: o compilador aprende

O compilador decide sozinho quais funções vale a pena **embutir** no lugar da chamada. Sem informação, ele é cauteloso. Com um perfil, ele sabe quais são as mais usadas.

**Como ligar**

```fluxo
Colha um perfil de CPU em produção, com movimento
Salve como default.pgo na pasta do main
go build, como sempre
```

O arquivo se chama `default.pgo`, e o Go o acha sem opção nenhuma. O executável guarda a prova de que ele entrou:

```bash
go test -bench=map -cpuprofile=cmd/app/default.pgo > /dev/null   # aqui, um perfil de treino
go build -o app ./cmd/app
go version -m app | grep pgo
```

```text
    build    -pgo=/home/ana/otimizacoes-no-go/cmd/app/default.pgo
```

A equipe do Go fala em ganhos de **2 a 14%** de CPU, conforme o programa. É pouco esforço, sem mudar uma linha. Como colher o perfil em produção está em [PGO](/conceitos/pgo-no-go).

> [!sim] Renove o perfil de vez em quando
>
> Um perfil de alguns meses ainda ajuda, porque o que é mais usado muda devagar. Guarde o `default.pgo` no Git, junto do código, e troque a cada tantas versões.

> [!nao] Trocar clareza por 2%
>
> Código retorcido custa para sempre a quem lê. Só vale num trecho que o perfil apontou, com um comentário e um benchmark ao lado que provem o ganho.

> [!atencao] Rápido para quem?
>
> Uma tela que faz oito pedidos em fila parece lenta, mesmo com cada um em 5 ms. Antes de mexer no Go, olhe o caminho inteiro, da tela ao banco.
