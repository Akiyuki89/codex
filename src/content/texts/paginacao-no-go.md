> [!definicao]
>
> **Paginar** é entregar uma lista grande em **pedaços**. Há dois jeitos: pelo **número da página** (*offset*) ou por um **cursor**, que diz “continue depois deste”.

> [!analogia] O marcador do livro
>
> “Parei na página 40” funciona até alguém **arrancar** três folhas do começo: agora a 40 é outra. Com um **marcador** preso na folha, não importa o que aconteceu antes. Você abre onde ele está e continua.

```animacao
marcador-do-livro-go
```

## Por que o número engana

Uma lista de pedidos, do mais novo para o mais antigo, de dois em dois:

```go
pedidos := []int{5, 4, 3, 2, 1}
pagina := func(lista []int, n int) []int { return lista[(n-1)*2 : min(n*2, len(lista))] }

fmt.Println("página 1:", pagina(pedidos, 1))

pedidos = append([]int{6}, pedidos...) // chegou o pedido 6

fmt.Println("página 2:", pagina(pedidos, 2))
```

```text
página 1: [5 4]
página 2: [4 3]
```

O pedido 4 apareceu **duas vezes**. Todo mundo andou uma casa. Se um item fosse apagado, o efeito seria pior: alguém seria **pulado**, sem ninguém notar.

E há o custo. Para mostrar a página 5000, o banco lê e joga fora tudo o que vem antes dela.

## Com cursor

O cliente devolve o último que viu. A consulta vira “os próximos **depois dele**”:

```go loja.go
package main

import (
	"encoding/base64"
	"encoding/json"
	"errors"
	"slices"
)

type Pedido struct {
	ID    int `json:"id"`
	Valor int `json:"valor"`
}

type Pagina struct {
	Itens   []Pedido `json:"itens"`
	Proximo string   `json:"proximo,omitempty"` // vazio: acabou
}

type cursor struct {
	ID int `json:"id"`
}

func (c cursor) texto() string {
	b, _ := json.Marshal(c) // uma struct com um int não falha
	return base64.RawURLEncoding.EncodeToString(b)
}

var errCursor = errors.New("cursor inválido")

func lerCursor(s string) (cursor, error) {
	var c cursor
	b, err := base64.RawURLEncoding.DecodeString(s)
	if err != nil || json.Unmarshal(b, &c) != nil || c.ID <= 0 {
		return c, errCursor
	}
	return c, nil
}

// listar faz o papel do banco:
// SELECT id, valor FROM pedidos WHERE id < $1 ORDER BY id DESC LIMIT $2
func listar(todos []Pedido, antesDe, limite int) []Pedido {
	i := slices.IndexFunc(todos, func(p Pedido) bool { return antesDe == 0 || p.ID < antesDe })
	if i < 0 {
		return []Pedido{}
	}
	return todos[i:min(i+limite, len(todos))]
}

func montar(todos []Pedido, antesDe, limite int) Pagina {
	itens := listar(todos, antesDe, limite+1) // um a mais, para espiar
	p := Pagina{Itens: itens}
	if len(itens) > limite {
		p.Itens = itens[:limite]
		p.Proximo = cursor{p.Itens[limite-1].ID}.texto()
	}
	return p
}
```

O truque do **um a mais** responde “tem próxima página?” sem contar a tabela inteira.

O cursor vai em base64 para ninguém montar um à mão. Não é segredo, e não precisa ser: ele é só um lugar na lista. Mas veio de fora, então **confira**.

## O handler

```go main.go
package main

import (
	"cmp"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strconv"
)

var pedidos = []Pedido{{5, 90}, {4, 20}, {3, 70}, {2, 15}, {1, 40}}

func getPedidos(w http.ResponseWriter, r *http.Request) {
	q := r.URL.Query()

	limite, err := strconv.Atoi(cmp.Or(q.Get("limite"), "20"))
	if err != nil || limite < 1 {
		http.Error(w, "limite inválido", http.StatusBadRequest)
		return
	}
	limite = min(limite, 100) // o teto é seu, não do cliente

	var c cursor
	if s := q.Get("cursor"); s != "" {
		if c, err = lerCursor(s); err != nil {
			http.Error(w, err.Error(), http.StatusBadRequest)
			return
		}
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(montar(pedidos, c.ID, limite))
}

func main() {
	url := "/pedidos?limite=2"
	for url != "" {
		w := httptest.NewRecorder()
		getPedidos(w, httptest.NewRequest("GET", url, nil))
		fmt.Print(w.Body)

		var p Pagina
		json.Unmarshal(w.Body.Bytes(), &p)
		url = ""
		if p.Proximo != "" {
			url = "/pedidos?limite=2&cursor=" + p.Proximo
		}
	}
}
```

```bash
go run .
```

```text
{"itens":[{"id":5,"valor":90},{"id":4,"valor":20}],"proximo":"eyJpZCI6NH0"}
{"itens":[{"id":3,"valor":70},{"id":2,"valor":15}],"proximo":"eyJpZCI6Mn0"}
{"itens":[{"id":1,"valor":40}]}
```

O cliente não calcula nada. Ele repete o que recebeu em `proximo`, até não receber mais.

## Ordem com empate

Se a lista é por **data**, dois pedidos podem ter o mesmo segundo. O cursor precisa de algo que desempate, como o id: `WHERE (criado_em, id) < ($1, $2) ORDER BY criado_em DESC, id DESC`. Um índice nessas duas colunas, nessa ordem, deixa a consulta rápida em qualquer página. O lado do banco está em [paginação por cursor](/conceitos/paginacao-por-cursor).

## Qual usar

| Preciso de | Use |
| --- | --- |
| Rolagem infinita, exportação, API pública | Cursor |
| Pular para a página 7, numa tela interna com poucos dados | Número da página |
| “Mostrando 1 a 20 de 3.418” | Número da página, ou uma contagem aproximada |

> [!sim] Dê um limite desde o primeiro dia
>
> Uma rota que devolve tudo funciona com 50 itens. Com 50 mil, derruba o servidor e o celular do cliente. Acrescentar limite depois quebra quem já usava.

> [!nao] Devolver o total sem pensar
>
> `SELECT count(*)` a cada página pode custar mais do que a página em si. Pergunte se a tela precisa mesmo daquele número.

> [!atencao] O cursor carrega os filtros
>
> Se o cliente muda o filtro no meio e reaproveita o cursor antigo, a lista fica estranha. Guarde no cursor um resumo dos filtros, e recuse quando não bater.
