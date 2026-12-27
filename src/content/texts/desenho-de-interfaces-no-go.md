> [!definicao]
>
> Uma boa interface em Go é **pequena**, nasce **no pacote de quem usa** e só aparece quando há **necessidade real**.

> [!analogia] O anúncio de vaga
>
> Você precisa de alguém para dirigir a van. O anúncio diz: “**precisa saber dirigir**”. Se exigir também que cozinhe, cante e fale alemão, ninguém aparece. E quem escreve o anúncio é **quem contrata**, e não o candidato.

```animacao
anuncio-de-vaga-go
```

## Pequena

```go
// O relatório só precisa de uma coisa.
type BuscadorDePedidos interface {
	PedidosDoDia(dia string) ([]string, error)
}

func Relatorio(b BuscadorDePedidos, dia string) (string, error) {
	pedidos, err := b.PedidosDoDia(dia)
	if err != nil {
		return "", err
	}
	return fmt.Sprintf("%s: %d pedidos", dia, len(pedidos)), nil
}

// O banco de verdade tem muitos métodos. O relatório não quer saber.
type Banco struct{}

func (Banco) PedidosDoDia(dia string) ([]string, error) { return []string{"#1", "#2"}, nil }
func (Banco) ApagarTudo() error                         { return nil }

func main() {
	fmt.Println(Relatorio(Banco{}, "27/12"))
}
```

```text
27/12: 2 pedidos <nil>
```

Quem lê `Relatorio` sabe, só pela assinatura, que ele **não apaga nada**. Para testar, basta um tipo com um método.

## Do lado de quem usa

Em Java, a interface costuma morar com quem implementa. Em Go, é o contrário:

```arvore
loja/
  relatorio/
    relatorio.go
  banco/
    banco.go
```

- `relatorio.go` declara `BuscadorDePedidos`, do tamanho exato do que precisa.
- `banco.go` tem a struct `Banco` e **nem sabe** que a interface existe.

Isso funciona porque o encaixe é [implícito](/conceitos/interfaces-no-go). Cada pacote que usa o banco pode pedir um pedaço diferente.

## Receba interface, devolva struct

| Lugar | Use | Por quê |
| --- | --- | --- |
| Parâmetro | Interface pequena | Aceita mais coisas |
| Retorno | Tipo concreto | Quem recebe usa tudo o que ele oferece |

Uma função `NovoBanco() *Banco` deixa quem chama ver todos os métodos. Se devolvesse uma interface, esconderia o resto sem motivo.

A exceção famosa é o `error`, que é sempre interface.

## Não crie cedo demais

> [!nao] Uma interface para cada struct
>
> O par `ServicoDePedidos` e `ServicoDePedidosImpl` é hábito de outras linguagens. Em Go, ele só dobra a quantidade de nomes. Comece com a struct.

Crie a interface quando:

- já existem **dois** tipos que servem, ou
- você precisa trocar a peça num [teste](/conceitos/dubles-de-teste-no-go), ou
- dois pacotes precisam conversar sem se importar um ao outro.

## Sinais de alerta

- [ ] Tem mais de quatro ou cinco métodos.
- [ ] Só um tipo a implementa, e nenhum teste a troca.
- [ ] O nome é o da struct com um `I` na frente.
- [ ] Você precisou mexer na interface toda vez que mexeu na struct.

Um só já merece uma segunda olhada.

> [!atencao] O nome costuma terminar em -er
>
> Interface de um método leva o nome do método com `-er`: `Reader`, `Writer`, `Closer`, `Stringer`. Em português, o costume equivalente é o agente: `Buscador`, `Notificador`, `Cobrador`.
