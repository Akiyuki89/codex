> [!definicao]
>
> Em Go, um **erro** é um **valor comum**, devolvido pela função junto com o resultado. Se ele é `nil`, deu certo. Se não é, ele conta o que houve. Não existe `try` nem `catch`.

> [!analogia] O entregador na sua porta
>
> Em outras linguagens, o erro é um **alarme de incêndio**: toca em algum lugar do prédio, e alguém, em outro andar, talvez escute. Em Go, é um **entregador na porta**: entrega o pacote ou um bilhete “não consegui, o endereço não existe”. Está na sua mão, agora.

```animacao
entregador-na-porta-go
```

## O desenho de sempre

```go
func buscarPreco(peca string) (int, error) {
	precos := map[string]int{"cola": 5, "fita": 3}

	preco, ok := precos[peca]
	if !ok {
		return 0, errors.New("peça não encontrada")
	}
	return preco, nil
}

func main() {
	preco, err := buscarPreco("cola")
	if err != nil {
		fmt.Println("erro:", err)
		return
	}
	fmt.Println("preço:", preco)

	if _, err := buscarPreco("serrote"); err != nil {
		fmt.Println("erro:", err)
	}
}
```

```text
preço: 5
erro: peça não encontrada
```

O caminho é sempre este: **chama, confere, usa**. Só use o `preco` depois de saber que `err` é `nil`.

## O que é um error

É uma [interface](/conceitos/interfaces-no-go) de um método:

```go
type error interface {
	Error() string
}
```

Qualquer tipo com `Error() string` é um erro. Há dois jeitos prontos de criar:

```go
e1 := errors.New("caixa fechada")
e2 := fmt.Errorf("pedido %d não existe", 77)
fmt.Println(e1)
fmt.Println(e2)
```

```text
caixa fechada
pedido 77 não existe
```

## Por que tanto if err != nil?

A repetição incomoda no começo. Ela compra uma coisa: **cada ponto que pode falhar está visível**. Lendo a função de cima a baixo, você sabe onde ela pode parar e o que acontece em cada caso.

| Exceção | Erro como valor |
| --- | --- |
| Pula para longe | Fica na linha seguinte |
| Pode passar sem ninguém ver | Aparece na assinatura da função |
| Quem lê não sabe o que pode estourar | Quem lê vê cada caso |

## O que fazer com ele

- **Devolver**, com [contexto](/conceitos/embrulhar-erros-no-go): é o mais comum.
- **Resolver**: usar um valor padrão, tentar de novo, pedir outro dado.
- **Encerrar**: na `main`, mostrar e sair com `os.Exit(1)`.

> [!nao] Engolir o erro
>
> `preco, _ := buscarPreco(x)` joga o bilhete no lixo. O programa segue com `preco` zero, e alguém compra um martelo de graça. Use o `_` só quando a falha não importa mesmo, e deixe um comentário dizendo por quê.

## Escrever boas mensagens

| Assim | Em vez de | Porque |
| --- | --- | --- |
| `peça não encontrada` | `Peça não encontrada.` | Sem maiúscula nem ponto: ela vai aparecer no meio de outra frase |
| `abrir caixa.txt: permissão negada` | `erro` | Diz o que tentava fazer |
| `pedido 77 não existe` | `pedido inválido` | Diz qual |

> [!atencao] O zero que acompanha o erro
>
> Quando devolver um erro, devolva o valor zero no outro retorno: `return 0, err`. Quem chama não deve olhar para ele. A exceção é a leitura de dados: `Read` pode entregar bytes válidos **e** um `io.EOF` na mesma chamada.
