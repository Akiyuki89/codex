> [!definicao]
>
> Os pacotes **`sync`** e **`sync/atomic`** trazem ferramentas menores que o [Mutex](/conceitos/mutex-e-rwmutex): o contador **atômico**, o **“uma vez só”** e a **reserva** de objetos para reaproveitar.

> [!analogia] A catraca, o fogão e a bandeja
>
> A **catraca** do metrô conta uma pessoa por giro, sem ninguém anotar: é o atômico. O **fogão** da cozinha é aceso uma vez, pelo primeiro que chega: é o *once*. As **bandejas** da lanchonete voltam para a pilha, em vez de irem para o lixo: é o *pool*.

```animacao
catraca-fogao-bandeja-go
```

## Atomic: contar sem trava

```go
var visitas atomic.Int64
var grupo sync.WaitGroup

for range 500 {
	grupo.Go(func() { visitas.Add(1) })
}
grupo.Wait()
fmt.Println(visitas.Load())
```

```text
500
```

Ler, somar e gravar viram **um passo só**, feito pelo próprio processador. Há `Int32`, `Int64`, `Uint64`, `Bool` e `Pointer[T]`.

O `Bool` serve de bandeira, e o `Pointer` troca uma configuração inteira de uma vez:

```go
type Config struct{ Limite int }

var atual atomic.Pointer[Config]
atual.Store(&Config{Limite: 10})

nova := &Config{Limite: 50}
atual.Store(nova) // quem lê vê a velha ou a nova, nunca metade
fmt.Println(atual.Load().Limite)
```

```text
50
```

> [!nao] Dois atômicos não fazem um par
>
> Se `total` e `quantidade` precisam mudar **juntos**, dois atômicos deixam uma brecha entre um e outro. Para isso, é Mutex.

## Once: uma vez só

```go
var tabela = sync.OnceValue(func() map[string]int {
	fmt.Println("carregando a tabela…")
	return map[string]int{"cola": 5}
})

func main() {
	fmt.Println("programa no ar")
	fmt.Println(tabela()["cola"])
	fmt.Println(tabela()["cola"])
}
```

```text
programa no ar
carregando a tabela…
5
5
```

O “carregando” apareceu uma vez, e só quando alguém precisou. Mesmo que cem goroutines chamem juntas, uma carrega, e as outras esperam o resultado.

| Função | Para |
| --- | --- |
| `sync.OnceFunc(f)` | Rodar uma vez, sem resultado |
| `sync.OnceValue(f)` | Guardar um valor |
| `sync.OnceValues(f)` | Guardar valor e erro |

## Pool: bandejas de volta à pilha

```go
var bandejas = sync.Pool{
	New: func() any { return new(bytes.Buffer) },
}

func montar(nome string) string {
	b := bandejas.Get().(*bytes.Buffer)
	defer bandejas.Put(b)
	b.Reset() // limpe antes de usar

	fmt.Fprintf(b, "olá, %s!", nome)
	return b.String()
}

func main() {
	fmt.Println(montar("Ana"), montar("Bia"))
}
```

```text
olá, Ana! olá, Bia!
```

Serve quando um servidor cria **milhares** de buffers por segundo, e o [coletor de lixo](/conceitos/coletor-de-lixo-do-go) aparece no [perfil](/conceitos/pprof-no-go). O pool pode esvaziar a qualquer momento: não guarde ali nada que precise durar, como uma conexão.

## sync.Map

É um map que aceita várias goroutines. Rende em dois casos: chaves escritas **uma vez** e lidas muitas, ou cada goroutine mexendo em chaves **diferentes**. Nos outros, um map comum com Mutex é mais claro, tem tipos e costuma ser igual ou melhor.

## Por onde começar

**Na dúvida, nesta ordem**

```fluxo
Dá para não dividir o dado?
Mutex junto do dado
Atomic, se for um contador ou uma bandeira
O resto, só com medição na mão
```

> [!atencao] O tipo moderno, não a função
>
> Código antigo usa `atomic.AddInt64(&n, 1)` sobre um `int64` comum. O risco é alguém ler `n` sem o atomic em outro ponto. Com o tipo `atomic.Int64`, isso nem compila.
