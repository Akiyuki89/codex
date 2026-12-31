> [!definicao]
>
> O **mongo-go-driver** é o driver oficial para Go. As fichas viram **structs**, e cada chamada recebe um **contexto**, que carrega o prazo.

> [!analogia] Entregador com cronômetro
>
> Você entrega o pacote **e um cronômetro**: "se passar de cinco segundos, volte". Ninguém fica esperando para sempre, e quem mandou também pode gritar "cancela!" no meio do caminho.

```animacao
entregador-com-cronometro-mongodb
```

## Instalar

```bash instalar
go get go.mongodb.org/mongo-driver/v2/mongo
```

## Usar

```go main.go
package main

import (
	"context"
	"errors"
	"fmt"
	"log"
	"os"
	"time"

	"go.mongodb.org/mongo-driver/v2/bson"
	"go.mongodb.org/mongo-driver/v2/mongo"
	"go.mongodb.org/mongo-driver/v2/mongo/options"
)

type Livro struct {
	ID      bson.ObjectID `bson:"_id,omitempty"`
	Titulo  string        `bson:"titulo"`
	Paginas int           `bson:"paginas"`
	Lido    bool          `bson:"lido"`
}

func main() {
	cliente, err := mongo.Connect(options.Client().ApplyURI(os.Getenv("MONGODB_URI")))
	if err != nil {
		log.Fatal(err)
	}
	defer cliente.Disconnect(context.Background())

	ctx, cancelar := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancelar()

	livros := cliente.Database("loja_go").Collection("livros")
	if err := livros.Drop(ctx); err != nil {
		log.Fatal(err)
	}

	if _, err := livros.InsertMany(ctx, []Livro{
		{Titulo: "O Mar", Paginas: 180},
		{Titulo: "A Ilha", Paginas: 320, Lido: true},
	}); err != nil {
		log.Fatal(err)
	}

	cursor, err := livros.Find(ctx, bson.D{{"paginas", bson.D{{"$gt", 100}}}},
		options.Find().SetSort(bson.D{{"titulo", 1}}))
	if err != nil {
		log.Fatal(err)
	}
	var achados []Livro
	if err := cursor.All(ctx, &achados); err != nil {
		log.Fatal(err)
	}
	for _, l := range achados {
		fmt.Println(l.Titulo, l.Paginas, l.Lido)
	}

	r, err := livros.UpdateOne(ctx, bson.M{"titulo": "O Mar"}, bson.M{"$set": bson.M{"lido": true}})
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println("mudou:", r.ModifiedCount)

	var nenhum Livro
	err = livros.FindOne(ctx, bson.M{"titulo": "Nada"}).Decode(&nenhum)
	fmt.Println("não achou:", errors.Is(err, mongo.ErrNoDocuments))
}
```

```bash
go run .
```

```text saída
A Ilha 320 true
O Mar 180 false
mudou: 1
não achou: true
```

## `bson.D` ou `bson.M`

| Tipo | É | Use para |
| --- | --- | --- |
| `bson.D` | Lista de pares, **em ordem** | Ordenação, índices, etapas da agregação |
| `bson.M` | Mapa, sem ordem | Filtros e mudanças simples |
| `bson.A` | Lista | `$in`, `$or` |

Um `sort` por dois campos com `bson.M` pode sair em qualquer ordem. É um erro que aparece um dia sim, outro não.

## As etiquetas

- `bson:"titulo"`: o nome no banco. Sem ela, vira o nome do campo em minúsculas.
- `omitempty`: não grava se estiver vazio. É essencial no `_id`, senão o driver grava um código todo zerado.
- `bson:"-"`: nunca grava.

## O prazo

O `context.WithTimeout` limita a operação toda, com as novas tentativas. Em um servidor web, parta do contexto do pedido: `r.Context()`. Se a pessoa fechar a página, a busca é **cancelada**.

> [!nao] Exemplos da versão 1
>
> `primitive.ObjectID` e `mongo.Connect(ctx, ...)` são da versão antiga. Na 2, é `bson.ObjectID`, e o `Connect` não recebe contexto.

> [!atencao] O `Connect` não confere nada
>
> Ele só prepara. Para saber na partida se o banco responde, chame `cliente.Ping(ctx, nil)`.
