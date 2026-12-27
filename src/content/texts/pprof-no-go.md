> [!definicao]
>
> ***Profiling*** é descobrir **onde** o programa gasta tempo ou memória. O **pprof** é a ferramenta do Go: ele coleta amostras enquanto o programa roda e mostra as funções mais pesadas.

> [!analogia] O pedreiro e o tempo
>
> Você quer saber em que o pedreiro gasta o dia. Em vez de segui-lo, você olha pela janela **a cada minuto** e anota: “massa”, “massa”, “tijolo”, “celular”, “massa”. No fim, conta os papéis. Se metade diz “massa”, compre uma betoneira. Trocar a colher de pedreiro não adiantaria.

```animacao
janela-do-pedreiro-go
```

## O programa suspeito

Conta quantas palavras diferentes há numa lista. Está lento, e há três suspeitos:

```go palavras.go
package palavras

import (
	"regexp"
	"strings"
)

func limpar(p string) string {
	re := regexp.MustCompile(`[^a-z]+`) // compila a cada palavra
	return re.ReplaceAllString(strings.ToLower(p), "")
}

func Contar(texto string) map[string]int {
	contagem := map[string]int{}
	for p := range strings.FieldsSeq(texto) {
		contagem[limpar(p)]++
	}
	return contagem
}
```

```go palavras_test.go
package palavras

import (
	"strings"
	"testing"
)

func BenchmarkContar(b *testing.B) {
	texto := strings.Repeat("O rato roeu a roupa, do Rei de Roma! ", 100)
	for b.Loop() {
		Contar(texto)
	}
}
```

## Tirar a radiografia

O jeito mais curto é pedir o perfil durante um [benchmark](/conceitos/benchmarks-no-go):

```bash
go test -bench=Contar -cpuprofile=cpu.prof > /dev/null
go tool pprof -top -cum -focus=limpar cpu.prof 2>/dev/null | grep -E 'flat%|exemplo\.[A-Zl]|MustCompile|ReplaceAllString|ToLower'
```

```text
      flat  flat%   sum%        cum   cum%
         0     0%     0%      1.02s 79.07%  exemplo.BenchmarkContar
         0     0%     0%      1.02s 79.07%  exemplo.Contar
         0     0%     0%      1.02s 79.07%  exemplo.Contar-range1 (inline)
         0     0%     0%      1.02s 79.07%  exemplo.limpar
         0     0%     0%      0.66s 51.16%  regexp.MustCompile
     0.01s  0.78%  2.33%      0.32s 24.81%  regexp.(*Regexp).ReplaceAllString
     0.01s  0.78% 45.74%      0.04s  3.10%  strings.ToLower
     0.01s  0.78% 46.51%      0.03s  2.33%  regexp.(*Regexp).ReplaceAllString.func1
```

| Coluna | É o tempo |
| --- | --- |
| `flat` | Gasto **dentro** da própria função |
| `cum` | Dela **mais** o de tudo que ela chamou |

O `limpar` tem `flat` quase zero e `cum` enorme: o peso está em quem ele chama. E o maior é o `MustCompile`, que monta a mesma expressão a cada palavra.

## Linha por linha

```bash
go tool pprof -list=limpar cpu.prof 2>/dev/null | grep -E '^ +[.0-9]+'
```

```text
         0      1.02s (flat, cum) 79.07% of Total
         .          .      8:func limpar(p string) string {
         .      660ms      9:    re := regexp.MustCompile(`[^a-z]+`) // compila a cada palavra
         .      360ms     10:    return re.ReplaceAllString(strings.ToLower(p), "")
         .          .     11:}
         .          .     12:
         .          .     13:func Contar(texto string) map[string]int {
         .          .     14:    contagem := map[string]int{}
         .          .     15:    for p := range strings.FieldsSeq(texto) {
```

Está apontado. O conserto é compilar **uma vez**, fora da função:

```go palavras.go
package palavras

import (
	"regexp"
	"strings"
)

var naoLetra = regexp.MustCompile(`[^a-z]+`)

func limpar(p string) string {
	return naoLetra.ReplaceAllString(strings.ToLower(p), "")
}

func Contar(texto string) map[string]int {
	contagem := map[string]int{}
	for p := range strings.FieldsSeq(texto) {
		contagem[limpar(p)]++
	}
	return contagem
}
```

## O gráfico de chamas

`go tool pprof -http=: cpu.prof` abre o navegador no **flame graph**. Cada barra é uma função. **Largura é tempo**. Quem está em cima chamou quem está embaixo. Procure as barras largas: a altura não importa.

## Num servidor no ar

```go
import _ "net/http/pprof" // registra as rotas /debug/pprof/

func main() {
	go func() { // porta separada, só na máquina
		log.Println(http.ListenAndServe("127.0.0.1:6060", nil))
	}()
	// … o servidor de verdade, em outra porta
}
```

Aí você colhe com `go tool pprof http://127.0.0.1:6060/debug/pprof/…`:

| Final do endereço | Mostra |
| --- | --- |
| `profile?seconds=30` | CPU |
| `heap` | Memória em uso agora |
| `allocs` | Tudo que já foi pedido, desde o início |
| `goroutine` | Quantas há, e onde estão paradas |
| `goroutineleak` | Só as que [nunca vão sair](/conceitos/vazamento-de-goroutines) |
| `mutex` e `block` | Esperas por trava. Precisam ser ligadas antes |

> [!sim] Colha com o programa sob carga
>
> O perfil de um servidor parado mostra um servidor parado. Colha na hora do movimento. O custo da coleta de CPU é pequeno.

> [!nao] Rotas de perfil abertas na internet
>
> Elas revelam o interior do programa e permitem que qualquer um o deixe lento. Mantenha a porta interna.

> [!atencao] Programa lento com CPU baixa
>
> Se o processador está folgado e mesmo assim demora, o programa está **esperando**: banco, rede, trava. O perfil de CPU não mostra espera. Vá para o [trace](/conceitos/trace-no-go) ou para o perfil `block`.
