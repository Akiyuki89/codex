> [!definicao]
>
> Um **evento** é um aviso de que algo **já aconteceu**: `PedidoPago`. Quem publica não conhece quem escuta. Dentro de um programa só, basta um **mural** em memória que entrega o aviso a cada interessado.

> [!analogia] O grupo do condomínio
>
> A síndica escreve no grupo: “**a água voltou**”. O porteiro religa a bomba, a lavanderia retoma as máquinas, e o vizinho do 32 toma banho. Ela não ligou para nenhum dos três, e nem sabe quem ia querer saber. Amanhã entra um morador novo no grupo, e ela não muda nada.

```animacao
grupo-do-condominio-go
```

## O problema

```go
func (s *Pagamentos) Confirmar(ctx context.Context, id int) error {
	// ...confirma o pagamento...
	s.estoque.Baixar(ctx, id)
	s.email.Agradecer(ctx, id)
	s.fidelidade.Pontuar(ctx, id) // e a cada mês, mais uma linha
	return nil
}
```

O módulo de pagamentos passou a conhecer todo mundo. E, em Go, dois pacotes **não podem importar um ao outro**: no dia em que o estoque precisar dos pagamentos, o compilador recusa.

## Um mural com tipos

```go eventos/eventos.go
// Package eventos entrega avisos dentro do programa.
package eventos

import (
	"context"
	"errors"
	"reflect"
	"sync"
)

type Mural struct {
	mu       sync.RWMutex
	ouvintes map[reflect.Type][]func(context.Context, any) error
}

func Novo() *Mural {
	return &Mural{ouvintes: map[reflect.Type][]func(context.Context, any) error{}}
}

// Ouvir cadastra f para os eventos do tipo E.
func Ouvir[E any](m *Mural, f func(context.Context, E) error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	t := reflect.TypeFor[E]()
	m.ouvintes[t] = append(m.ouvintes[t], func(ctx context.Context, e any) error { return f(ctx, e.(E)) })
}

// Publicar chama cada ouvinte, em ordem, e junta os erros.
func Publicar[E any](ctx context.Context, m *Mural, e E) error {
	m.mu.RLock()
	lista := m.ouvintes[reflect.TypeFor[E]()]
	m.mu.RUnlock() // solta antes: um ouvinte pode publicar outro evento

	var erros []error
	for _, f := range lista {
		erros = append(erros, f(ctx, e))
	}
	return errors.Join(erros...)
}
```

Os [generics](/conceitos/funcoes-genericas-no-go) garantem o encaixe: quem ouve `PedidoPago` recebe um `PedidoPago`, sem conversão. O `any` ficou escondido aqui dentro.

```go main.go
package main

import (
	"context"
	"errors"
	"fmt"

	"exemplo/eventos"
)

// PedidoPago aconteceu: leva o que os interessados precisam.
type PedidoPago struct {
	ID    int
	Total int
}

func main() {
	m := eventos.Novo()

	eventos.Ouvir(m, func(_ context.Context, e PedidoPago) error {
		fmt.Println("estoque: separar pedido", e.ID)
		return nil
	})
	eventos.Ouvir(m, func(_ context.Context, e PedidoPago) error {
		return errors.New("e-mail fora do ar")
	})
	eventos.Ouvir(m, func(_ context.Context, e PedidoPago) error {
		fmt.Println("fidelidade:", e.Total/100, "pontos")
		return nil
	})

	err := eventos.Publicar(context.Background(), m, PedidoPago{ID: 77, Total: 1290})
	fmt.Println("falhou:", err)
}
```

```bash
go run .
```

```text
estoque: separar pedido 77
fidelidade: 12 pontos
falhou: e-mail fora do ar
```

O e-mail falhou, e a fidelidade recebeu mesmo assim. Quem cadastra os ouvintes é a **`main`**, o único lugar que conhece todos.

## Comando ou evento?

| | Comando | Evento |
| --- | --- | --- |
| Diz | “Faça isto” | “Isto aconteceu” |
| Nome | `BaixarEstoque` | `PedidoPago` |
| Destinatário | Um, conhecido | Zero, um ou vários |
| Se falha | Quem mandou precisa saber | Quem publicou já terminou o que era seu |

Se a resposta importa para continuar, não é evento. É uma chamada de função.

## Na hora ou depois?

Este mural entrega **na hora**, uma por vez, dentro do mesmo pedido. É previsível: o teste publica e já confere.

Se um ouvinte é lento, dê a ele uma [fila](/conceitos/worker-pool-no-go) própria. Só que aí o programa pode cair com avisos na memória, e eles **somem**.

## Quando não pode se perder

O pagamento foi gravado, o programa caiu, e o estoque nunca soube. A saída chama-se **[outbox](/conceitos/outbox-e-inbox)**, a caixa de saída:

**Outbox**

```fluxo
Na MESMA transação: grava o pagamento e uma linha na tabela eventos
Confirma: ou os dois ficaram, ou nenhum
Uma goroutine lê as linhas não enviadas, em ordem
Entrega, e marca como enviada
Caiu no meio? Ao voltar, entrega de novo
```

O “de novo” é importante: o mesmo aviso pode chegar **duas vezes**. Cada ouvinte precisa aguentar, por exemplo anotando os números que já tratou.

## Do mural para a rede

Quando os módulos virarem programas separados, o mural dá lugar a um servidor de mensagens, como o [NATS](/conceitos/mensageria-com-nats-em-go). Quem publica e quem escuta quase não muda.

> [!sim] Ponha no evento o que ele viu
>
> `PedidoPago{ID, Total}` serve sozinho. Só com o `ID`, cada ouvinte consulta o banco, e pode achar um valor que já mudou.

> [!nao] Eventos em toda parte
>
> Uma compra que passa por sete eventos ninguém consegue seguir lendo o código. Dentro do **mesmo** módulo, chame a função. Evento é para atravessar fronteiras.

> [!atencao] Publique depois de confirmar
>
> Se o aviso sai antes do `Commit`, e o `Commit` falha, o e-mail de agradecimento foi enviado por uma compra que não existe.
