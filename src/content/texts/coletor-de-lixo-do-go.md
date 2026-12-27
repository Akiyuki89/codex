> [!definicao]
>
> O **coletor de lixo** (*garbage collector*, GC) encontra os valores do [heap](/conceitos/escape-analysis-no-go) que **ninguém mais usa** e libera o espaço. Você nunca precisa escrever “apague isto”.

> [!analogia] O garçom que recolhe os pratos
>
> Ele passa entre as mesas **enquanto as pessoas comem**. Não pergunta “terminou?”: olha se ainda há alguém usando aquele prato. O que está largado, ele leva. O restaurante não fecha para limpar. E, se o movimento dobra, ele passa mais vezes.

```animacao
garcom-dos-pratos-go
```

## Como ele sabe

**Uma volta do coletor**

```fluxo
Parte do que está em uso: variáveis globais e pilhas
Segue cada ponteiro e marca o que alcança
O que ficou sem marca é lixo
O espaço volta a ser usado
```

Ver acontecer:

```go
var m runtime.MemStats

mostrar := func(quando string) {
	runtime.GC() // só para o exemplo: peça uma volta agora
	runtime.ReadMemStats(&m)
	fmt.Printf("%-10s %d MB\n", quando, m.HeapAlloc/1024/1024)
}

mostrar("início")
fotos := make([]byte, 50*1024*1024)
fotos[0] = 1
mostrar("usando")
runtime.KeepAlive(fotos)

fotos = nil // ninguém mais aponta para lá
mostrar("largada")
```

```text
início     0 MB
usando     50 MB
largada    0 MB
```

Não houve “apagar”. Bastou ninguém mais apontar.

## Os dois botões

| Variável de ambiente | Quer dizer | Padrão |
| --- | --- | --- |
| `GOGC` | Passe quando o heap crescer esse tanto por cento | `100`: quando dobra |
| `GOMEMLIMIT` | Tente não passar deste total | Sem limite |

**`GOGC` maior** usa mais memória e menos processador. **Menor**, o contrário. É uma troca, como o garçom que passa mais ou menos vezes.

## No contêiner

Este é o ajuste que mais evita susto. O Go não descobre sozinho o limite de **memória** do contêiner. Sem saber, ele deixa o heap dobrar e o sistema mata o programa (*OOM killed*).

```dockerfile
# contêiner com limite de 512 MB
ENV GOMEMLIMIT=460MiB
```

Deixe uns **10% de folga** para o que não é heap. Perto do teto, o coletor passa mais vezes em vez de deixar crescer.

> [!nao] Um limite apertado demais
>
> Se o programa precisa mesmo de 500 MB e o teto é 460, o coletor passa sem parar, e o programa se arrasta. O limite é uma ajuda contra picos, e não um jeito de encolher o consumo.

## Ver o coletor trabalhar

```go main.go
package main

import "fmt"

var guardados [][]byte

func main() {
	for i := range 200 {
		guardados = append(guardados, make([]byte, 1<<20)) // 1 MB
		if i%50 == 49 {
			guardados = nil // larga 50 MB
		}
	}
	fmt.Println("fim")
}
```

```bash
go build -o app .
GODEBUG=gctrace=1 ./app 2>&1 | tail -4
```

```text
gc 6 @0.016s 2%: 0.077+0.15+0.072 ms clock, 0.46+0/0.038/0.066+0.43 ms cpu, 110->110->10 MB, 128 MB goal, 0 MB stacks, 0 MB globals, 6 P
gc 7 @0.017s 2%: 0.15+0.27+0.034 ms clock, 0.92+0/0.089/0.020+0.20 ms cpu, 18->20->20 MB, 20 MB goal, 0 MB stacks, 0 MB globals, 6 P
gc 8 @0.018s 2%: 0.065+0.40+0.083 ms clock, 0.39+0/0.097/0.042+0.50 ms cpu, 35->40->40 MB, 40 MB goal, 0 MB stacks, 0 MB globals, 6 P
fim
```

O trecho que interessa são os três números com setas, em MB: o heap no começo da volta, no fim, e o que sobrou **vivo**. Se o último número só cresce, dia após dia, há um vazamento.

## O que mudou

Desde o **Go 1.26**, o coletor padrão é o ***Green Tea***. Ele varre a memória em blocos vizinhos, o que combina melhor com os processadores de hoje. Você ganha só por atualizar.

> [!sim] Menos lixo é a melhor regulagem
>
> Antes de mexer no `GOGC`, veja no [pprof](/conceitos/pprof-no-go), com `allocs`, quem mais pede memória. Um `make` com tamanho ou um [sync.Pool](/conceitos/atomic-once-e-pool) resolvem na fonte.

> [!atencao] Coletor de lixo não evita vazamento
>
> Um map global que só cresce, ou uma [goroutine presa](/conceitos/vazamento-de-goroutines), continua **em uso** aos olhos dele. Se alguém aponta, não é lixo. A exceção é o [ponteiro fraco](/conceitos/weak-e-unique-no-go).
