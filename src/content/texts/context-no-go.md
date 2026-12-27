> [!definicao]
>
> O **`context`** é um valor passado de função em função que carrega **três coisas**: um aviso de cancelamento, um prazo e, às vezes, dados do pedido.

> [!analogia] O rádio da equipe de resgate
>
> A central manda três equipes à mata, cada uma com um **rádio**. A pessoa aparece em casa. A central diz “**podem voltar**”, e todas as equipes escutam, inclusive as que se dividiram no caminho. Sem rádio, elas procurariam a noite inteira alguém que já está jantando.

```animacao
radio-do-resgate-go
```

## Por que ele existe

O cliente fechou o navegador. O seu servidor continua consultando o banco e chamando outras duas APIs, para montar uma resposta que ninguém vai ler. O context conta para todos que **acabou**.

## Cancelar

```go
func procurar(ctx context.Context, equipe string) {
	for {
		select {
		case <-ctx.Done():
			fmt.Println(equipe, "voltando:", ctx.Err())
			return
		case <-time.After(5 * time.Millisecond):
			// procura mais um pouco
		}
	}
}

func main() {
	ctx, cancelar := context.WithCancel(context.Background())

	var g sync.WaitGroup
	g.Go(func() { procurar(ctx, "equipe norte") })

	time.Sleep(12 * time.Millisecond)
	cancelar() // "podem voltar"
	g.Wait()
}
```

```text
equipe norte voltando: context canceled
```

- **`context.Background()`** é a raiz: não tem prazo e nunca é cancelada. Fica na `main` e nos testes.
- **`ctx.Done()`** é um channel que se **fecha** quando chega o aviso.
- **`ctx.Err()`** diz o motivo.

## Prazo

```go
func consultaLenta(ctx context.Context) error {
	select {
	case <-time.After(2 * time.Second): // o trabalho
		return nil
	case <-ctx.Done():
		return fmt.Errorf("consultar estoque: %w", ctx.Err())
	}
}

func main() {
	ctx, cancelar := context.WithTimeout(context.Background(), 30*time.Millisecond)
	defer cancelar()

	err := consultaLenta(ctx)
	fmt.Println(err)
	fmt.Println(errors.Is(err, context.DeadlineExceeded))
}
```

```text
consultar estoque: context deadline exceeded
true
```

O `defer cancelar()` vai **sempre** logo depois de criar, mesmo com prazo. Ele libera o relógio interno assim que você termina. O `go vet` reclama se faltar.

## Filhos herdam

Cada `With…` cria um context **filho**. O aviso desce e nunca sobe:

```ramos
pedido (prazo de 2 s)
consulta ao banco -> prazo próprio de 500 ms
API de frete -> herda os 2 s
API de estoque -> herda os 2 s
```

Cancelou o pedido? Os três param. Estourou o prazo do banco? Só ele para. Um filho pode ter prazo **menor** que o do pai, nunca maior.

## Quem já escuta

Você raramente escreve o `select`. Basta **passar adiante**: `http.NewRequestWithContext`, `db.QueryContext`, `exec.CommandContext` e quase toda biblioteca que faz rede aceitam um ctx. Num servidor, ele vem pronto em [`r.Context()`](/conceitos/handlers-no-go).

## As regras da casa

| Faça | Não faça |
| --- | --- |
| `func Buscar(ctx context.Context, id int)` | Guardar o ctx num campo de struct |
| Passar o ctx que você recebeu | Criar um `Background()` no meio do caminho |
| `defer cancelar()` na linha seguinte | Ignorar o segundo retorno com `_` |

## Valores: com parcimônia

`context.WithValue` pendura um dado, como o número do pedido para os registros. Use só para o que **acompanha** o pedido. Se a função precisa do dado para trabalhar, ele é um parâmetro. O jeito seguro de criar a chave está em [valores no context](/conceitos/valores-no-context-go).

```go
type chave struct{} // um tipo só seu evita conflito de nomes

ctx := context.WithValue(context.Background(), chave{}, "pedido-77")
fmt.Println(ctx.Value(chave{}))
```

```text
pedido-77
```

> [!nao] Achar que cancelar mata a goroutine
>
> Nada em Go mata uma goroutine por fora. O context **pede**. Se o seu laço faz conta por dez segundos sem olhar para `ctx.Err()`, ele vai fazer conta por dez segundos.

> [!atencao] Trabalho que precisa sobreviver
>
> Depois de responder ao cliente, o context do pedido é cancelado. Se você ainda vai gravar um registro, ele falharia. `context.WithoutCancel(ctx)` guarda os valores e ignora o aviso. Dê a ele um prazo próprio.
