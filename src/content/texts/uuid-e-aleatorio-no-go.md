> [!definicao]
>
> Um **UUID** é um identificador de 128 bits, tão variado que dois computadores podem criar os seus sem combinar e **não repetir**. Já os pacotes **`math/rand/v2`** e **`crypto/rand`** sorteiam: um para brincar, outro para **proteger**.

> [!analogia] O dado e o cofre
>
> Para decidir quem lava a louça, um **dado** serve. Para escolher a senha do cofre, não: quem observa muitos lances de um dado viciado aprende a prever. São duas perguntas diferentes: “quero variar” e “quero que **ninguém adivinhe**”.

```animacao
dado-e-cofre-go
```

## UUID com a biblioteca padrão

```go
package main

import (
	"fmt"
	"uuid"
)

func main() {
	id := uuid.New()
	fmt.Println(len(id.String()), "letras")

	lido, err := uuid.Parse("0197f3a2-5c1e-7b3a-9f00-3c1d2e4f5a6b")
	fmt.Println(lido, err)

	_, err = uuid.Parse("abc")
	fmt.Println(err != nil)
}
```

```text
36 letras
0197f3a2-5c1e-7b3a-9f00-3c1d2e4f5a6b <nil>
true
```

Antes do **Go 1.27**, todo projeto usava um pacote de fora para isso, quase sempre o `github.com/google/uuid`. Ele continua funcionando.

## v4 ou v7?

```go
package main

import (
	"fmt"
	"time"
	"uuid"
)

func main() {
	a := uuid.NewV7()
	time.Sleep(2 * time.Millisecond)
	b := uuid.NewV7()

	fmt.Println("v7 em ordem:", a.String() < b.String())
	fmt.Println("versão:", string(uuid.NewV4().String()[14]), string(a.String()[14]))
}
```

```text
v7 em ordem: true
versão: 4 7
```

| | v4 | v7 |
| --- | --- | --- |
| Feito de | Só sorteio | Hora, seguida de sorteio |
| Em ordem de criação? | Não | Sim |
| Bom para | Quando a hora não pode vazar | Chave de tabela no banco |

O v7 ajuda o banco porque cada linha nova entra **no fim** do índice. Com o v4, ela cai num lugar qualquer.

> [!sim] Não sabe qual usar
>
> `uuid.New()` escolhe por você. Hoje, ele gera um v4. Para chave de tabela, peça o v7 pelo nome.

## Sortear

```go
pecas := []string{"cola", "fita", "prego"}

dado := rand.IntN(6) + 1 // de 1 a 6
fmt.Println(dado >= 1 && dado <= 6)

rand.Shuffle(len(pecas), func(i, j int) {
	pecas[i], pecas[j] = pecas[j], pecas[i]
})
fmt.Println(len(pecas), "peças embaralhadas")

espera := rand.N(100 * time.Millisecond) // uma duração qualquer até 100 ms
fmt.Println(espera < 100*time.Millisecond)
```

```text
true
3 peças embaralhadas
true
```

O `rand` daqui é o `math/rand/v2`. Não é preciso “semear” nada, como em tutoriais antigos.

Num teste, você pode querer **o mesmo** sorteio sempre. Crie um gerador com semente fixa:

```go
r := rand.New(rand.NewPCG(1, 2)) // a mesma semente
s := rand.New(rand.NewPCG(1, 2)) // dá a mesma sequência
fmt.Println(r.IntN(100) == s.IntN(100), r.IntN(100) == s.IntN(100))
```

```text
true true
```

## Segredo é com crypto/rand

```go
package main

import (
	"crypto/rand"
	"fmt"
)

func main() {
	token := rand.Text() // texto pronto para token ou senha temporária
	fmt.Println(len(token))

	chave := make([]byte, 32)
	rand.Read(chave)
	fmt.Println(len(chave))
}
```

```text
26
32
```

O `rand.Text` devolve um texto com pelo menos 128 bits de sorteio. Para quase todo token, é tudo de que você precisa.

| Uso | Pacote |
| --- | --- |
| Jogo, amostra, espera aleatória, teste | `math/rand/v2` |
| Token, senha, chave, link de recuperação | `crypto/rand` |

> [!nao] UUID como senha
>
> Um UUID serve para **identificar**, e não para autorizar. O v7 mostra a hora da criação, e muita gente registra UUIDs em logs. Para um link secreto, gere um token.

> [!atencao] Os dois pacotes se chamam rand
>
> Num arquivo que usa os dois, é fácil chamar o errado sem perceber. Dê apelido ao da segurança: `import crand "crypto/rand"`. E, numa revisão, `math/rand` perto da palavra “token” é sinal vermelho.
