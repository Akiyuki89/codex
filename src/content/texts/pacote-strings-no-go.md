> [!definicao]
>
> O pacote **`strings`** reúne as operações com texto: procurar, separar, juntar, trocar e limpar. Todas devolvem um texto **novo**.

> [!analogia] A tesoura, a cola e a lupa
>
> Na mesa de recortes há uma **lupa** para achar, uma **tesoura** para cortar e uma **cola** para juntar. E uma regra da casa: ninguém corta a foto original. Você sempre trabalha numa cópia.

```animacao
mesa-de-recortes-go
```

## Procurar

```go
email := "ana@loja.com"

fmt.Println(strings.Contains(email, "@"))
fmt.Println(strings.HasSuffix(email, ".com"), strings.HasPrefix(email, "bia"))
fmt.Println(strings.Count("banana", "a"))
```

```text
true
true false
3
```

## Cortar

```go
usuario, dominio, achou := strings.Cut("ana@loja.com", "@")
fmt.Println(usuario, dominio, achou)

fmt.Println(strings.Split("cola;fita;prego", ";"))
fmt.Printf("%q\n", strings.Fields("  dois   espaços  "))
```

```text
ana loja.com true
[cola fita prego]
["dois" "espaços"]
```

- **`Cut`** corta no **primeiro** separador e diz se achou. Para o último, existe o `CutLast`, novo no Go 1.27.
- **`Split`** corta em todos.
- **`Fields`** separa por espaços e ignora os repetidos.

## Limpar e trocar

```go
fmt.Printf("%q\n", strings.TrimSpace("  oi \n"))
fmt.Println(strings.TrimPrefix("R$ 10", "R$ "))
fmt.Println(strings.ReplaceAll("1.234.567", ".", ""))
fmt.Println(strings.ToUpper("ação"), strings.EqualFold("AÇÃO", "ação"))
```

```text
"oi"
10
1234567
AÇÃO true
```

O `EqualFold` compara sem ligar para maiúsculas. É melhor que converter os dois lados.

## Juntar

```go
pecas := []string{"cola", "fita", "prego"}
fmt.Println(strings.Join(pecas, ", "))
fmt.Println(strings.Repeat("-", 12))
```

```text
cola, fita, prego
------------
```

## Montar aos poucos

Num laço, somar textos com `+=` copia tudo de novo a cada volta. O **`strings.Builder`** vai guardando e só entrega no fim:

```go
var b strings.Builder
for i := range 3 {
	fmt.Fprintf(&b, "linha %d\n", i+1)
}
b.WriteString("fim")

fmt.Println(b.String())
```

```text
linha 1
linha 2
linha 3
fim
```

| Situação | Use |
| --- | --- |
| Juntar dois ou três pedaços | `a + b` ou `fmt.Sprintf` |
| Juntar uma lista pronta | `strings.Join` |
| Montar num laço | `strings.Builder` |

> [!nao] Regex para tudo
>
> Go tem o pacote `regexp`, bom para formatos complicados. Para “começa com” ou “contém”, as funções de `strings` são mais claras e mais rápidas.

> [!atencao] O irmão gêmeo
>
> O pacote `bytes` tem quase as mesmas funções, para `[]byte`. Se os dados chegaram em bytes e vão sair em bytes, use-o e evite a conversão de ida e volta.
