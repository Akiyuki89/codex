> [!definicao]
>
> O `if err != nil` aparece muito porque [erros são valores](/conceitos/o-tipo-error). E um valor pode ser **guardado, juntado e passado adiante**. As técnicas daqui usam isso para perguntar **menos vezes**, sem deixar de perguntar.

> [!analogia] A lista de compras
>
> Seu irmão vai ao mercado com dez itens. Ele não telefona a cada prateleira para dizer “tem arroz”. Se algo falta, ele **anota**, para de procurar e avisa **uma vez**, ao voltar. Você ficou sabendo do mesmo jeito, com um telefonema só.

```animacao
lista-de-compras-go
```

## 1. Uma função no meio

O tratamento repetido três vezes, cada vez com a mesma resposta, pede uma função:

```go
func lerPreco(campos map[string]string) (int, error) {
	texto, ok := campos["preco"]
	if !ok {
		return 0, errors.New("faltou o preço")
	}
	n, err := strconv.Atoi(texto)
	if err != nil {
		return 0, fmt.Errorf("preço: %w", err)
	}
	return n, nil
}

func main() {
	preco, err := lerPreco(map[string]string{"preco": "dez"})
	if err != nil { // uma pergunta só, na borda
		fmt.Println("pedido recusado:", err)
		return
	}
	fmt.Println(preco)
}
```

```text
pedido recusado: preço: strconv.Atoi: parsing "dez": invalid syntax
```

Dentro, cada passo **devolve**. Fora, alguém **decide**. Quem só devolve nunca imprime, nem escolhe o status da resposta.

## 2. Guardar o primeiro erro

Muitas escritas em sequência, e nenhuma decisão entre elas:

```go
type escritor struct {
	w   io.Writer
	err error // o primeiro que acontecer
}

func (e *escritor) linha(formato string, args ...any) {
	if e.err != nil {
		return // já falhou: não faz mais nada
	}
	_, e.err = fmt.Fprintf(e.w, formato+"\n", args...)
}
```

```go
e := &escritor{w: os.Stdout}
e.linha("Pedido %d", 77)
e.linha("Cliente: %s", "Ana")
e.linha("Total: %d", 1290)
if e.err != nil {
	fmt.Println("falhou:", e.err)
}
```

```text
Pedido 77
Cliente: Ana
Total: 1290
```

Você já usa peças assim. O [`bufio.Writer`](/conceitos/io-e-bufio) guarda o erro e o entrega no `Flush`. O `bufio.Scanner` guarda até você chamar `Err()`.

## 3. Uma lista de passos

```go
func validarEstoque() error { return nil }
func reservar() error       { return errors.New("sem peças") }
func emitirNota() error     { return nil }

func main() {
	passos := []struct {
		nome  string
		fazer func() error
	}{
		{"validar", validarEstoque},
		{"reservar", reservar},
		{"emitir nota", emitirNota},
	}
	for _, p := range passos {
		if err := p.fazer(); err != nil {
			fmt.Println(fmt.Errorf("%s: %w", p.nome, err))
			return
		}
		fmt.Println("ok:", p.nome)
	}
}
```

```text
ok: validar
reservar: sem peças
```

Serve quando os passos têm **a mesma forma**. Se um precisa do resultado do outro, o código em linha reta é mais claro.

## 4. Must, só na partida

```go
var codigo = regexp.MustCompile(`^[A-Z]{2}\d{3}$`) // roda antes da main

func main() {
	fmt.Println(codigo.MatchString("AB123"))
}
```

```text
true
```

Uma função `Must…` troca o erro por [panic](/conceitos/panic-e-recover). Cabe em valores fixos, escritos por **você** no código. Com um dado vindo de fora, derrubaria o programa por culpa de um usuário.

## Qual usar

| Situação | Técnica |
| --- | --- |
| O mesmo tratamento, várias vezes | Função que só devolve |
| Muitas escritas ou leituras seguidas | Tipo que guarda o erro |
| Passos com a mesma forma | Lista e `for` |
| Constante que precisa ser montada | `Must` na partida |
| Dois ou três passos diferentes | O `if err != nil` de sempre |

> [!sim] Acrescente uma frase, e a linha se paga
>
> `return fmt.Errorf("abrir a config: %w", err)` diz algo que o erro original não sabia. Um `if err` que só repassa pode ser repetição. Um que [conta a história](/conceitos/embrulhar-erros-no-go) é trabalho útil.

> [!nao] Imitar try/catch com panic
>
> Lançar `panic` no meio e capturar no alto parece limpo no primeiro dia. No segundo, ninguém sabe quais funções falham, porque a assinatura não diz mais.

> [!atencao] Não espere uma sintaxe nova
>
> A equipe do Go estudou várias propostas por anos e, em 2025, anunciou no blog oficial que não pretende mudar a sintaxe de erros no futuro próximo. Vale a pena aprender estas quatro formas.
