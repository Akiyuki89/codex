> [!definicao]
>
> Na memória, um campo não começa em qualquer lugar: um `int64` fica num endereço múltiplo de **8**. Para respeitar isso, o Go deixa **buracos** (*padding*) entre os campos. A **ordem** deles decide quantos.

> [!analogia] Arrumar o porta-malas
>
> Você põe a bolsa pequena, depois a mala grande, depois outra bolsa. A mala só cabe **rente à parede**, e em volta das bolsas sobra ar. Tira tudo e recomeça: a mala primeiro, e as duas bolsas juntas no canto. As mesmas coisas, e agora a porta fecha.

```animacao
porta-malas-go
```

## Ver os buracos

```go
type Torta struct {
	Ativo   bool  // 1 byte
	Saldo   int64 // 8 bytes
	Urgente bool  // 1 byte
}

type Arrumada struct {
	Saldo   int64
	Ativo   bool
	Urgente bool
}

func main() {
	fmt.Println(unsafe.Sizeof(Torta{}), unsafe.Sizeof(Arrumada{}))

	var t Torta
	fmt.Println("Saldo começa no byte", unsafe.Offsetof(t.Saldo))
}
```

```text
24 16
Saldo começa no byte 8
```

São **10** bytes de dados. A primeira ocupa 24. O desenho, byte a byte:

| Bytes | Torta | Arrumada |
| --- | --- | --- |
| 0 a 7 | `Ativo`, e 7 vazios | `Saldo` |
| 8 a 15 | `Saldo` | `Ativo`, `Urgente`, e 6 vazios |
| 16 a 23 | `Urgente`, e 7 vazios | |

O fim também ganha enchimento: num slice, a próxima struct precisa começar alinhada.

## Os tamanhos

| Tipo | Ocupa | Começa em múltiplo de |
| --- | --- | --- |
| `bool`, `int8`, `byte` | 1 | 1 |
| `int16` | 2 | 2 |
| `int32`, `float32`, `rune` | 4 | 4 |
| `int`, `int64`, `float64`, ponteiro, map, channel | 8 | 8 |
| `string`, interface | 16 | 8 |
| slice | 24 | 8 |

(Num computador de 64 bits.) A regra prática: **do maior para o menor**.

## Uma ferramenta que mostra

```go main.go
package main

type Torta struct {
	Ativo   bool
	Saldo   int64
	Urgente bool
}

func main() { _ = Torta{} }
```

```bash
go run golang.org/x/tools/go/analysis/passes/fieldalignment/cmd/fieldalignment@latest . 2>&1 | grep struct
```

```text
/home/ana/alinhamento-de-structs-no-go/main.go:3:12: Torta has size 24 but the optimal size is 16 leading to a waste of 8 bytes (33%)
```

Com `-fix`, ela reordena sozinha. Rode numa cópia, porque ela não respeita os seus agrupamentos.

## Vale a pena?

Faça a conta antes. Oito bytes a menos por item:

| Quantos na memória | Economia |
| --- | --- |
| 100 configurações | Menos de 1 KB: esqueça |
| 10 milhões de pontos num mapa | 80 MB: vale |

E menos memória quer dizer mais itens por vez no **cache do processador**, o que acelera quem percorre a lista.

Na maioria das structs, prefira a ordem que **conta uma história**: `ID`, `Nome`, `Email`, `CriadoEm`. Quem lê o código paga essa conta todo dia.

## O caso contrário: buraco de propósito

O processador traz a memória em blocos de 64 bytes, na maioria das máquinas. Se dois contadores moram **no mesmo bloco**, e dois núcleos escrevem um em cada, os dois ficam disputando o bloco, embora os dados sejam diferentes. É o *false sharing*:

```go
type Contador struct {
	n atomic.Int64
	_ [56]byte // empurra o próximo para outro bloco
}

func main() {
	var porNucleo [4]Contador
	fmt.Println(unsafe.Sizeof(porNucleo[0]))

	var g sync.WaitGroup
	for i := range porNucleo {
		g.Go(func() {
			for range 1000 {
				porNucleo[i].n.Add(1) // cada um no seu bloco
			}
		})
	}
	g.Wait()
	total := int64(0)
	for i := range porNucleo {
		total += porNucleo[i].n.Load()
	}
	fmt.Println(total)
}
```

```text
64
4000
```

Só faça isso com um [benchmark](/conceitos/benchmarks-no-go) na mão mostrando o ganho.

> [!nao] Reordenar todas as structs do projeto
>
> O `git blame` fica inútil, e a economia some no arredondamento. Mexa na **uma** que o [perfil de memória](/conceitos/pprof-no-go) apontou.

> [!sim] Struct muito grande num slice?
>
> Um slice de structs de 500 bytes, percorrido para ler um campo só, arrasta tudo pelo cache. Separar o campo quente num slice próprio ajuda mais do que a ordem.

> [!atencao] Um struct{} no fim também ocupa
>
> O `struct{}` tem zero bytes. Como **último** campo, porém, o Go reserva espaço depois dele, para que o endereço dele não caia na struct vizinha. Se precisar dele, ponha no começo.
