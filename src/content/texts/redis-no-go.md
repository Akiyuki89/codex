> [!definicao]
>
> O **Redis** é um banco que vive na **memória** e responde em bem menos de um milissegundo. Várias cópias do seu serviço dividem o mesmo. Em Go, fala-se com ele pela **`go-redis`**.

> [!analogia] O quadro branco da cozinha
>
> Na cozinha do escritório há um **quadro branco**. Quem descobre o cardápio do dia anota lá, e ninguém mais telefona ao restaurante. À meia-noite, a faxineira **apaga tudo**. É rápido de ler, todo mundo enxerga, e ninguém guarda ali a escritura da casa.

```animacao
quadro-branco-da-cozinha-go
```

## Guardar e ler

Para você rodar sem instalar nada, o exemplo liga um **miniredis**: uma imitação do Redis, escrita em Go, que vive dentro do programa. Com um servidor de verdade, só muda o endereço.

```go cache.go
package main

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"log/slog"
	"time"

	"github.com/redis/go-redis/v9"
)

type Peca struct {
	Nome  string `json:"nome"`
	Preco int    `json:"preco"`
}

type Catalogo struct {
	rdb   *redis.Client
	banco func(ctx context.Context, id int) (Peca, error)
}

func (c *Catalogo) Peca(ctx context.Context, id int) (Peca, error) {
	chave := fmt.Sprintf("peca:%d", id)

	texto, err := c.rdb.Get(ctx, chave).Bytes()
	switch {
	case err == nil:
		var p Peca
		if json.Unmarshal(texto, &p) == nil {
			return p, nil // achou no quadro
		}
	case !errors.Is(err, redis.Nil): // Nil é só "não está lá"
		slog.WarnContext(ctx, "redis fora, seguindo pelo banco", "erro", err)
	}

	p, err := c.banco(ctx, id)
	if err != nil {
		return Peca{}, err
	}
	if b, err := json.Marshal(p); err == nil {
		c.rdb.Set(ctx, chave, b, 5*time.Minute) // sempre com prazo
	}
	return p, nil
}
```

```go main.go
package main

import (
	"context"
	"fmt"
	"io"
	"log"
	"log/slog"
	"time"

	"github.com/alicebob/miniredis/v2"
	"github.com/redis/go-redis/v9"
)

func main() {
	slog.SetDefault(slog.New(slog.NewTextHandler(io.Discard, nil)))
	servidor, err := miniredis.Run()
	if err != nil {
		log.Fatal(err)
	}
	defer servidor.Close()

	rdb := redis.NewClient(&redis.Options{
		Addr:        servidor.Addr(), // "localhost:6379", com um Redis de verdade
		DialTimeout: 200 * time.Millisecond,
		ReadTimeout: 200 * time.Millisecond, // cache lento é pior que cache nenhum
		MaxRetries:  -1,
	})
	defer rdb.Close()

	c := &Catalogo{rdb: rdb, banco: func(_ context.Context, id int) (Peca, error) {
		fmt.Println("  fui ao banco")
		return Peca{"cola", 1290}, nil
	}}
	ctx := context.Background()

	fmt.Println(c.Peca(ctx, 7))
	fmt.Println(c.Peca(ctx, 7))

	servidor.FastForward(6 * time.Minute) // o prazo venceu
	fmt.Println(c.Peca(ctx, 7))

	servidor.Close() // o Redis caiu
	fmt.Println(c.Peca(ctx, 7))
}
```

```bash
go mod tidy 2> /dev/null
go run . 2> /dev/null
```

```text
  fui ao banco
{cola 1290} <nil>
{cola 1290} <nil>
  fui ao banco
{cola 1290} <nil>
  fui ao banco
{cola 1290} <nil>
```

A última linha é a mais importante: sem Redis, a resposta veio **do banco**. Um cache que derruba o serviço ao cair deixou de ser cache.

## Mudou o dado, apague a anotação

Depois de alterar a peça no banco, chame `rdb.Del(ctx, "peca:7")`. O próximo leitor busca a versão nova. **Apagar** é mais seguro do que escrever o valor novo: duas alterações ao mesmo tempo poderiam deixar a mais velha no quadro.

E o prazo é a rede de segurança: se alguém esquecer de apagar, o erro dura cinco minutos, e não para sempre.

## Contar entre todas as cópias

Somar no Redis é **atômico**: duas cópias somando juntas nunca perdem uma. Isso resolve o limite de tentativas de login:

```go
// permitido deixa passar até max por janela de tempo.
func permitido(ctx context.Context, rdb *redis.Client, chave string, max int64, janela time.Duration) (bool, error) {
	var soma *redis.IntCmd
	_, err := rdb.TxPipelined(ctx, func(p redis.Pipeliner) error { // os dois numa viagem
		soma = p.Incr(ctx, chave)
		p.ExpireNX(ctx, chave, janela) // só põe prazo se ainda não tem
		return nil
	})
	if err != nil {
		return false, err
	}
	return soma.Val() <= max, nil
}

func main() {
	servidor, err := miniredis.Run()
	if err != nil {
		fmt.Println(err)
		return
	}
	defer servidor.Close()
	rdb := redis.NewClient(&redis.Options{Addr: servidor.Addr()})
	defer rdb.Close()

	for range 4 {
		ok, err := permitido(context.Background(), rdb, "login:ana", 3, time.Minute)
		fmt.Print(ok, " ", err, "; ")
	}
}
```

```text
true <nil>; true <nil>; true <nil>; false <nil>;
```

## O que guardar lá

| Dado | Vai bem? |
| --- | --- |
| Resultado caro de recalcular | Sim, com prazo |
| [Sessões](/conceitos/cookies-e-sessoes-no-go) | Sim: ele apaga as vencidas |
| Contadores e [limites de ritmo](/conceitos/rate-limiting-no-go) | Sim |
| O único registro de uma compra | **Não**. Isso é do banco |

> [!sim] Nomeie as chaves com um padrão
>
> `peca:7`, `sessao:ab12`, `login:ana`. O prefixo mostra de quem é a chave e permite mudar o formato sem confusão: `peca:v2:7`.

> [!nao] Usar KEYS em produção
>
> `KEYS peca:*` percorre tudo e trava o Redis para todos enquanto isso. Use `rdb.Scan`, que vai aos poucos.

> [!atencao] Trava entre cópias é mais difícil do que parece
>
> `SET chave valor NX` com prazo serve para evitar trabalho repetido. Se o seu programa engasga e o prazo vence, outro pega a trava, e os **dois** se acham donos. Para algo que não pode acontecer duas vezes, como uma cobrança, a garantia tem de estar no banco, com uma [chave única](/conceitos/transacoes-no-go).
