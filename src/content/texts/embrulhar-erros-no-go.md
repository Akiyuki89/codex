> [!definicao]
>
> **Embrulhar** um erro (*wrap*) é criar um novo que traz uma explicação **e guarda o original dentro**. Em Go, isso é feito com `fmt.Errorf` e o verbo **`%w`**.

> [!analogia] A encomenda que volta
>
> O pacote não chegou. O entregador anota “rua interditada”. A agência anota “rota 12, ” na frente. A loja anota “pedido 77, ”. No fim, a etiqueta conta a **história inteira**: pedido 77, rota 12, rua interditada. E o bilhete original ainda está lá.

```animacao
encomenda-que-volta-go
```

## O erro sem história

`permission denied`. Permissão de quê? Em qual arquivo? Fazendo o quê? Uma mensagem assim, às três da manhã, não ajuda ninguém.

## Contando a história

```go
func lerConfig(caminho string) ([]byte, error) {
	dados, err := os.ReadFile(caminho)
	if err != nil {
		return nil, fmt.Errorf("ler configuração: %w", err)
	}
	return dados, nil
}

func iniciar() error {
	if _, err := lerConfig("/loja/config.json"); err != nil {
		return fmt.Errorf("iniciar servidor: %w", err)
	}
	return nil
}

func main() {
	fmt.Println(iniciar())
}
```

```text
iniciar servidor: ler configuração: open /loja/config.json: no such file or directory
```

Leia da esquerda para a direita: do mais **geral** ao mais **específico**. Cada função contou só a sua parte.

## %w ou %v

```go
original := os.ErrNotExist

comW := fmt.Errorf("abrir caixa: %w", original)
comV := fmt.Errorf("abrir caixa: %v", original)

fmt.Println(comW)
fmt.Println(comV)
fmt.Println(errors.Is(comW, os.ErrNotExist), errors.Is(comV, os.ErrNotExist))
```

```text
abrir caixa: file does not exist
abrir caixa: file does not exist
true false
```

O texto é igual. A diferença é o que há **dentro**. Com `%w`, quem recebe ainda consegue [perguntar pelo original](/conceitos/errors-is-as-e-astype). Com `%v`, sobrou uma foto dele.

| Use | Quando |
| --- | --- |
| `%w` | Quem chama pode querer reagir a esse erro |
| `%v` | O detalhe é interno, e você não quer que dependam dele |

## Escrever um bom contexto

- Diga **o que estava tentando**: `gravar pedido 77`, `abrir caixa.txt`.
- Não escreva “erro ao” nem “falha ao”: com três andares, vira “erro ao falha ao erro ao”.
- Inclua o dado que ajuda a achar: número do pedido, nome do arquivo.
- Não repita o que quem chamou já sabe. Ele passou o número, e ele mesmo o acrescenta.
- Nunca ponha senha, token ou dado pessoal.

## Uma vez só

> [!nao] Registrar e devolver
>
> Se cada andar faz `log.Println(err)` **e** `return err`, o mesmo problema aparece cinco vezes no registro, e parece que foram cinco problemas. Escolha: **ou** você trata (registra, tenta de novo, responde ao usuário), **ou** devolve com contexto.

**O caminho de um erro**

```fluxo
A função mais funda devolve o erro
As do meio acrescentam contexto e devolvem
A de cima, uma só, registra e responde
```

Num servidor, a “de cima” é o tratador da rota. Num programa de terminal, é a `main`. Para o caso de um serviço web, veja [erros em APIs](/conceitos/erros-em-apis-no-go).

> [!atencao] Go não traz o rastro completo
>
> Um erro em Go não guarda a lista de funções por onde passou, como faz uma exceção. Os contextos bem escritos fazem esse papel, e em português claro. Por isso vale o capricho na frase.
