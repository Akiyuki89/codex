> [!definicao]
>
> Cortar ou atribuir um slice cria **outra ficha para o mesmo array**. Os itens não são copiados. Quem mexe por uma ficha é visto pela outra.

> [!analogia] Duas janelas para o mesmo jardim
>
> A sala e o quarto têm janelas para o **mesmo** jardim. Se alguém planta uma rosa, as duas janelas mostram a rosa. Você pode achar que tem dois jardins. Tem um, visto de dois lugares.

```animacao
janelas-do-jardim-go
```

## A surpresa

```go
precos := []int{10, 20, 30, 40}
promocao := precos[:2] // os dois primeiros

promocao[0] = 1
fmt.Println(precos)
```

```text
[1 20 30 40]
```

O preço original mudou. `promocao` nunca foi uma lista separada.

O mesmo vale ao passar um slice para uma função: ela recebe uma cópia **da ficha**, que aponta para os mesmos itens.

```go
func zerar(xs []int) {
	for i := range xs {
		xs[i] = 0
	}
}

func main() {
	caixa := []int{5, 6}
	zerar(caixa)
	fmt.Println(caixa)
}
```

```text
[0 0]
```

## A surpresa maior: append no pedaço

```go
fila := []string{"ana", "bia", "caio"}
primeiros := fila[:1]

primeiros = append(primeiros, "ZÉ")
fmt.Println(primeiros)
fmt.Println(fila)
```

```text
[ana ZÉ]
[ana ZÉ caio]
```

A Bia sumiu! O pedaço `primeiros` tinha **um** item, mas ainda havia lugar na mesa. O `append` usou o próximo lugar, que era o da Bia.

## Como se proteger

**Copie quando for guardar.**

```go
precos := []int{10, 20, 30}
copia := slices.Clone(precos)

copia[0] = 999
fmt.Println(precos, copia)
```

```text
[10 20 30] [999 20 30]
```

**Limite a capacidade.** Um terceiro número no corte diz até onde o pedaço pode ir:

```go
fila := []string{"ana", "bia", "caio"}
primeiros := fila[:1:1] // um item, capacidade um

primeiros = append(primeiros, "ZÉ") // sem lugar: muda de mesa
fmt.Println(primeiros, fila)
```

```text
[ana ZÉ] [ana bia caio]
```

## Quando copiar

| Situação | Copiar? |
| --- | --- |
| Só vou ler | Não |
| Vou alterar, e o dono espera isso | Não |
| Vou guardar num campo para usar depois | Sim |
| Vou devolver um pedaço de uma lista interna | Sim |
| Vou fazer `append` num pedaço | Sim, ou limite a capacidade |

> [!sim] Diga na documentação
>
> Uma função que altera o slice recebido precisa avisar no comentário. Quem chama não tem como adivinhar.

> [!atencao] O pedacinho que segura o arquivo inteiro
>
> Você lê um arquivo de 500 MB e guarda só `dados[:10]`. O array inteiro continua na memória, porque a fichinha ainda aponta para ele. Com `slices.Clone(dados[:10])`, ficam os 10 bytes, e o resto pode ir embora.
