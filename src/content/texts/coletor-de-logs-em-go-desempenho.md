> [!definicao]
>
> **Vazão** é quantas linhas passam por segundo. **Latência** é quanto cada cliente espera. As duas se medem juntas, porque dá para melhorar uma estragando a outra.

> [!analogia] Cinquenta carros ou um ônibus
>
> Cinquenta pessoas vão ao mesmo lugar. Em cinquenta carros, a ponte de uma faixa só entope. Num **ônibus**, a ponte é atravessada uma vez. A ponte é o disco. Se for uma pessoa sozinha, tanto faz o carro ou o ônibus: o ganho aparece quando há **gente esperando**.

```animacao
carros-ou-onibus-go
```

## A versão ingênua

```go carga/ingenuo/main.go
// A primeira ideia: um mapa, uma trava e um Sync por pedido.
package main

import (
	"bufio"
	"encoding/json"
	"flag"
	"fmt"
	"log"
	"net/http"
	"os"
	"sync"
)

func main() {
	endereco := flag.String("endereco", "127.0.0.1:8088", "onde escutar")
	arquivo := flag.String("arquivo", "tudo.log", "onde gravar")
	flag.Parse()
	saida, err := os.OpenFile(*arquivo, os.O_CREATE|os.O_APPEND|os.O_WRONLY, 0o640)
	if err != nil {
		log.Fatal(err)
	}
	var mu sync.Mutex
	contagem := map[string]int{}

	http.HandleFunc("POST /linhas", func(w http.ResponseWriter, r *http.Request) {
		mu.Lock()
		defer mu.Unlock()
		linhas := 0
		leitor := bufio.NewScanner(r.Body)
		for leitor.Scan() {
			var campos map[string]any
			if err := json.Unmarshal(leitor.Bytes(), &campos); err != nil {
				http.Error(w, err.Error(), http.StatusBadRequest)
				return
			}
			contagem[fmt.Sprint(campos["servico"], campos["nivel"])]++
			fmt.Fprintln(saida, leitor.Text())
			linhas++
		}
		if err := saida.Sync(); err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		fmt.Fprintf(w, `{"gravadas":%d}`, linhas)
	})
	log.Fatal(http.ListenAndServe(*endereco, nil))
}
```

Ela não é descuidada: tem trava, confere o JSON e chama `Sync` antes de responder. É o que sai na primeira tarde de trabalho. O problema é que a trava fica fechada durante **tudo**, até durante a espera do disco.

## O gerador

```go carga/gerador/main.go
// O gerador finge ser muitos servidores mandando logs em lotes.
package main

import (
	"bytes"
	"flag"
	"fmt"
	"io"
	"log"
	"math/rand/v2"
	"net/http"
	"slices"
	"sync"
	"time"
)

func lote(linhas int) []byte {
	var b bytes.Buffer
	for range linhas {
		nivel := []string{"info", "info", "info", "aviso", "erro"}[rand.N(5)]
		fmt.Fprintf(&b, `{"quando":%q,"servico":"loja-%02d","nivel":%q,"texto":"pedido %d levou %d ms"}`+"\n",
			time.Now().Format(time.RFC3339Nano), rand.N(20), nivel, rand.N(1_000_000), rand.N(900))
	}
	return b.Bytes()
}

func main() {
	alvo := flag.String("alvo", "http://127.0.0.1:8088/linhas", "endereço do coletor")
	clientes := flag.Int("clientes", 64, "quantos mandam ao mesmo tempo")
	porLote := flag.Int("lote", 200, "linhas por lote")
	tempo := flag.Duration("tempo", 8*time.Second, "duração")
	flag.Parse()

	http.DefaultTransport.(*http.Transport).MaxIdleConnsPerHost = *clientes
	var mu sync.Mutex
	var tempos []time.Duration
	status := map[int]int{}
	var wg sync.WaitGroup
	fim := time.Now().Add(*tempo)
	for range *clientes {
		wg.Go(func() {
			var meus []time.Duration
			vi := map[int]int{}
			prontos := make([][]byte, 16) // montados antes, para o gerador não ser o gargalo
			for i := range prontos {
				prontos[i] = lote(*porLote)
			}
			for i := 0; time.Now().Before(fim); i++ {
				corpo := prontos[i%len(prontos)]
				antes := time.Now()
				r, err := http.Post(*alvo, "application/x-ndjson", bytes.NewReader(corpo))
				if err != nil {
					log.Fatal(err)
				}
				io.Copy(io.Discard, r.Body)
				r.Body.Close()
				if vi[r.StatusCode]++; r.StatusCode == http.StatusOK {
					meus = append(meus, time.Since(antes))
				}
			}
			mu.Lock()
			defer mu.Unlock()
			tempos = append(tempos, meus...)
			for s, n := range vi {
				status[s] += n
			}
		})
	}
	wg.Wait()
	slices.Sort(tempos)
	q := func(p float64) float64 { return float64(tempos[int(p*float64(len(tempos)-1))].Microseconds()) / 1000 }
	fmt.Printf("%7.0f linhas/s   p50 %5.1f ms   p99 %5.1f ms   respostas %v\n",
		float64(len(tempos)**porLote)/tempo.Seconds(), q(0.5), q(0.99), status)
}
```

Os lotes são montados **antes** de começar. Na primeira tentativa, cada lote era montado na hora, e parte do que medíamos era o próprio gerador.

## A medição

```bash carga/medir.sh
#!/bin/bash
# Mede as duas versões, uma de cada vez, no disco da pasta atual.
set -e
base=$(mktemp -d ./medida-XXXX)
trap 'rm -rf "$base"' EXIT
CGO_ENABLED=0 go build -o "$base/" ./cmd/coletor ./carga/...
A=127.0.0.1:18088
for caso in "64 200" "256 10" "2000 200"; do
  read -r clientes lote <<<"$caso"
  echo "$clientes clientes, $lote linhas por lote"
  for versao in ingenuo coletor; do
    if [ $versao = ingenuo ]; then opcao="-arquivo $base/tudo.log"; else opcao="-pasta $base/dados"; fi
    "$base/$versao" -endereco $A $opcao 2>"$base/$versao.txt" &
    servidor=$!
    sleep 1
    printf '  %-8s' $versao
    "$base/gerador" -alvo "http://$A/linhas" -clientes "$clientes" -lote "$lote" -tempo 6s
    awk -v v=$versao '/VmHWM/ {printf "  %-8s memória máxima %d MB\n", v, $2/1024}' /proc/$servidor/status
    kill $servidor
    wait $servidor || true
    rm -rf "$base/dados" "$base/tudo.log"
  done
done
```

```bash
bash carga/medir.sh
```

Rode numa pasta do disco de verdade. Em muitos Linux a `/tmp` fica na memória, e ali o `Sync` não custa nada.

## O resultado

Go 1.27, num computador de 16 processadores lógicos com o Go limitado a 8, e outros programas usando a máquina. Esta é a terceira rodada de três:

```text
64 clientes, 200 linhas por lote
  ingenuo  204633 linhas/s   p50  61.4 ms   p99  88.1 ms   respostas map[200:6139]
  ingenuo  memória máxima 14 MB
  coletor  806500 linhas/s   p50  17.1 ms   p99  51.2 ms   respostas map[200:24195]
  coletor  memória máxima 23 MB
256 clientes, 10 linhas por lote
  ingenuo   18845 linhas/s   p50 134.1 ms   p99 185.4 ms   respostas map[200:11307]
  ingenuo  memória máxima 21 MB
  coletor  618282 linhas/s   p50   3.7 ms   p99   8.8 ms   respostas map[200:370969]
  coletor  memória máxima 26 MB
2000 clientes, 200 linhas por lote
  ingenuo  212400 linhas/s   p50 2396.7 ms   p99 3312.2 ms   respostas map[200:6372]
  ingenuo  memória máxima 87 MB
  coletor 1088267 linhas/s   p50 233.6 ms   p99 600.7 ms   respostas map[200:32648 429:25282]
  coletor  memória máxima 139 MB
```

As rodadas variaram bastante, porque o disco era dividido com outros programas:

| Caso | Ingênua | Projeto |
| --- | --- | --- |
| 64 × 200 | 148, 132 e 205 mil | 885, 753 e 807 mil |
| 256 × 10 | 14, 14 e 19 mil | 644, 423 e 618 mil |
| 2.000 × 200 | 199, 222 e 212 mil | 684, 1.004 e 1.088 mil |

## Ler os números

**Lote pequeno é onde o grupo brilha.** A ingênua fez cerca de 1.900 idas ao disco por segundo, e cada uma levava 10 linhas. O projeto também depende do disco, mas cada ida leva dezenas de lotes.

**Com lote grande, o ganho é menor.** O cliente já fez o trabalho de juntar. O que sobra vem de conferir o JSON em vários núcleos, fora da trava, e de escrever tudo com um `Write`, no lugar de um por linha.

**Com dois mil clientes, aparece o 429.** Quase metade das respostas foi “tente depois”. A ingênua aceitou todo mundo e fez cada um esperar mais de dois segundos. O projeto atendeu cinco vezes mais linhas, com espera dez vezes menor para quem entrou.

## O que piorou

A memória subiu de 87 para 139 MB no pior caso. O projeto lê até 256 lotes de uma vez, e a ingênua lê um. Trocamos memória por velocidade, com um **teto conhecido**.

O 429 também empurra trabalho para o cliente. Se ele não souber guardar e repetir, a linha se perde lá, antes de chegar aqui.

> [!nao] Comparar com quem não grava
>
> Tire o `Sync` da versão ingênua, e ela dispara. Só que passa a prometer o que não cumpre. Antes de comparar dois números, confira se os dois programas fazem **a mesma promessa**.

> [!atencao] O gerador mora na mesma máquina
>
> Ele disputa processador com o servidor, então a vazão real pode ser maior. Em compensação, não há rede no meio, e a latência real será pior. Para dimensionar uma produção, ponha o gerador em outra máquina.
