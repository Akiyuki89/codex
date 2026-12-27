> [!definicao]
>
> Um programa pequeno que usa **tudo** deste módulo: variáveis, laço, decisão, função e conversão. O computador pensa num número de 1 a 50, e você tenta descobrir com pistas de “maior” e “menor”.

> [!analogia] Quente ou frio
>
> Alguém esconde a chave na sala. Você anda, e a pessoa diz “**quente**” ou “**frio**”. Cada resposta corta metade da sala. É o jogo, e também é o jeito como um computador procura algo numa lista ordenada.

```animacao
quente-ou-frio-go
```

## O plano

**Antes de escrever código**

```fluxo
Sortear um número de 1 a 50
Ler o palpite da pessoa
Dizer se é maior, menor ou igual
Repetir até acertar
```

Escreva o plano em português antes. Cada linha vira um pedaço do programa.

## O programa completo

```go main.go
package main

import (
	"bufio"
	"fmt"
	"math/rand/v2"
	"os"
	"strconv"
	"strings"
)

// pista compara o palpite com o segredo.
func pista(palpite, segredo int) string {
	switch {
	case palpite < segredo:
		return "é maior"
	case palpite > segredo:
		return "é menor"
	}
	return "acertou"
}

func jogar(segredo int, teclado *bufio.Scanner) {
	for tentativa := 1; ; tentativa++ {
		fmt.Print("Seu palpite: ")
		if !teclado.Scan() {
			return // a entrada acabou
		}

		palpite, err := strconv.Atoi(strings.TrimSpace(teclado.Text()))
		if err != nil {
			fmt.Println("Digite só números.")
			continue
		}

		resposta := pista(palpite, segredo)
		fmt.Println(resposta)
		if resposta == "acertou" {
			fmt.Println("Tentativas:", tentativa)
			return
		}
	}
}

func main() {
	segredo := rand.IntN(50) + 1
	jogar(segredo, bufio.NewScanner(os.Stdin))
}
```

Rode com `go run .` e jogue. Uma partida em que o segredo era 37 fica assim:

```text
Seu palpite: 25
é maior
Seu palpite: quarenta
Digite só números.
Seu palpite: 40
é menor
Seu palpite: 37
acertou
Tentativas: 4
```

## As peças, uma a uma

- **`rand.IntN(50)`** sorteia de 0 a 49. O `+ 1` leva para 1 a 50.
- **`bufio.NewScanner(os.Stdin)`** é um leitor de linhas ligado ao teclado. Cada `Scan()` espera um Enter, e `Text()` entrega o que foi digitado.
- **`strings.TrimSpace`** tira espaços das pontas. Gente digita espaço sem perceber.
- **`continue`** volta para o começo do laço, e o jogo não quebra com um palpite errado.
- **`jogar` recebe o segredo**, em vez de sortear dentro dela. Assim, dá para testar com um número conhecido.

## Desafios

- [ ] Dê no máximo 7 tentativas.
- [ ] Mostre “quente” quando a diferença for menor que 5.
- [ ] Pergunte se a pessoa quer jogar de novo.
- [ ] Inverta: você pensa no número, e o computador tenta adivinhar.

> [!atencao] Seis palpites bastam
>
> Se você sempre chutar o **meio** do que sobrou, acerta qualquer número de 1 a 50 em até 6 tentativas. De 1 a 1.000, em até 10. Cada pista joga metade fora. Esse truque tem nome, busca binária, e aparece na função `slices.BinarySearch`.
