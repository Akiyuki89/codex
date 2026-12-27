> [!definicao]
>
> Uma **função anônima** é uma função sem nome, escrita ali mesmo. Quando ela usa uma variável de fora, vira uma ***closure***: leva a variável consigo, mesmo depois que a função de fora terminou.

> [!analogia] A mochila do aluno
>
> O aluno sai da escola, mas leva na **mochila** o caderno que usou na aula. Em casa, escreve mais uma página. No outro dia, o caderno ainda tem tudo. A closure é o aluno, e a variável capturada é o caderno: o **mesmo**, não uma cópia.

```animacao
mochila-do-aluno-go
```

## Sem nome, na hora

```go
saudar := func(nome string) string {
	return "Oi, " + nome
}
fmt.Println(saudar("Duda"))

func() {
	fmt.Println("criada e chamada de uma vez")
}() // estes parênteses fazem a chamada
```

```text
Oi, Duda
criada e chamada de uma vez
```

## Com mochila

```go
func novoContador() func() int {
	total := 0
	return func() int {
		total++
		return total
	}
}

func main() {
	portaA := novoContador()
	portaB := novoContador()

	fmt.Println(portaA(), portaA(), portaA())
	fmt.Println(portaB())
}
```

```text
1 2 3
1
```

O `novoContador` já terminou, e o `total` continua vivo, porque a função devolvida ainda precisa dele. Cada chamada criou **outra** mochila, com outro `total`. Por isso as portas não se misturam.

## Para que isso serve

**Entregar um critério.** Várias funções prontas pedem “como eu comparo?”:

```go
pecas := []string{"parafuso", "cola", "arruela"}
slices.SortFunc(pecas, func(a, b string) int {
	return len(a) - len(b) // do nome mais curto ao mais longo
})
fmt.Println(pecas)
```

```text
[cola arruela parafuso]
```

**Configurar antes e usar depois.** Você fixa um pedaço agora e recebe uma função pronta:

```go
func comDesconto(porcento int) func(int) int {
	return func(preco int) int {
		return preco - preco*porcento/100
	}
}

func main() {
	vip := comDesconto(20)
	fmt.Println(vip(200), vip(50))
}
```

```text
160 40
```

**Embrulhar outra função.** É assim que nascem os [middlewares](/conceitos/middlewares-no-go) de um servidor.

## É a mesma variável

```go
temperatura := 20
mostrar := func() { fmt.Println("agora:", temperatura) }

temperatura = 35
mostrar()
```

```text
agora: 35
```

A função não tirou uma foto do 20. Ela olha para a variável quando roda. Se quiser congelar o valor, passe como **argumento**.

> [!nao] Várias goroutines na mesma mochila
>
> Se vários ajudantes mexem ao mesmo tempo na mesma variável capturada, um atropela o outro. Isso é uma [corrida de dados](/conceitos/data-race-no-go).

> [!atencao] A mochila pode pesar
>
> Enquanto a closure existir, tudo o que ela capturou fica na memória. Se ela precisa só do tamanho de um arquivo enorme, guarde o tamanho numa variável e capture **só ela**.
