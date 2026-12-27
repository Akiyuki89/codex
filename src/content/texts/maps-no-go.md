> [!definicao]
>
> Um **map** guarda pares de **chave** e **valor**. Você dá a chave e recebe o valor direto, sem percorrer nada.

> [!analogia] O guarda-volumes da rodoviária
>
> Você entrega o papel **37** e recebe a mala do armário 37. O funcionário não abre os outros cem armários. O número é a chave, e a mala é o valor. Se o armário 37 está vazio, ele não grita: mostra o armário **vazio**.

```animacao
armario-37-go
```

## Criar e usar

```go
estoque := map[string]int{
	"porca": 40,
	"prego": 200,
}

estoque["cola"] = 5      // põe
estoque["prego"] = 180   // troca
delete(estoque, "porca") // tira

fmt.Println(estoque["prego"], len(estoque))
```

```text
180 2
```

O tipo se lê assim: `map[chave]valor`. A chave pode ser texto, número, booleano, array ou struct. Só não pode ser algo que não dá para comparar, como um slice.

## Existe ou está zerado?

```go
estoque := map[string]int{"prego": 0}

fmt.Println(estoque["prego"], estoque["martelo"])

qtd, ok := estoque["martelo"]
fmt.Println(qtd, ok)

if _, ok := estoque["prego"]; ok {
	fmt.Println("prego existe, só acabou")
}
```

```text
0 0
0 false
prego existe, só acabou
```

As duas primeiras leituras dão `0`, por motivos diferentes. O **`ok`** separa “acabou” de “nunca tive”. Esse par `valor, ok` aparece em outras partes da linguagem.

## Contar com valor zero

Chave que não existe lê zero. Isso deixa a contagem curta:

```go
votos := []string{"pizza", "sushi", "pizza", "pizza"}

placar := map[string]int{}
for _, v := range votos {
	placar[v]++
}
fmt.Println(placar)
```

```text
map[pizza:3 sushi:1]
```

O mesmo truque agrupa em listas: `grupos[letra] = append(grupos[letra], nome)`.

## A ordem é sorteada

O `range` em um map começa de um ponto diferente a cada vez, de propósito, para ninguém contar com ela. Quer ordem? Ordene as chaves:

```go
idades := map[string]int{"duda": 33, "ana": 31, "caio": 28}

for _, nome := range slices.Sorted(maps.Keys(idades)) {
	fmt.Print(nome, "=", idades[nome], " ")
}
```

```text
ana=31 caio=28 duda=33
```

(O `fmt.Println` de um map mostra em ordem de chave, mas isso é gentileza só dele.)

## Conjunto

Go não tem um tipo para “coleção sem repetidos”. Um map com valor `bool` resolve:

```go
convidados := map[string]bool{"ana": true, "bia": true}

fmt.Println(convidados["ana"], convidados["zé"])
```

```text
true false
```

## O map que nasce nil

```go
var agenda map[string]string // nil
fmt.Println(agenda["ana"], len(agenda))
agenda["ana"] = "9999"
```

```text
 0
panic: assignment to entry in nil map
…
```

Ler de um map `nil` funciona. **Escrever derruba o programa.** Crie com `map[string]string{}` ou com [make](/conceitos/new-e-make).

> [!nao] Map dividido entre goroutines
>
> Dois ajudantes escrevendo ao mesmo tempo no mesmo map param o programa com `fatal error: concurrent map writes`. Proteja com um [Mutex](/conceitos/mutex-e-rwmutex).

> [!atencao] Valor de map não se altera por dentro
>
> Se o valor é uma struct, `contas["ana"].saldo = 10` não compila. Tire, mude e ponha de volta, ou guarde ponteiros: `map[string]*Conta`.
