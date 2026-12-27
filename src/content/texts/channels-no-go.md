> [!definicao]
>
> Um **channel** é um canal por onde uma [goroutine](/conceitos/goroutines) **envia** valores e outra **recebe**. Ele entrega o dado e também **combina o momento**.

> [!analogia] A passagem do prato
>
> O cozinheiro termina o prato e o estende por cima do balcão. Ele **não solta** até o garçom pegar. Se o garçom chega antes, fica de mão estendida até o prato vir. Os dois se encontram, e o prato nunca cai.

```animacao
passagem-do-prato-go
```

## Enviar e receber

```go
balcao := make(chan string)

go func() {
	balcao <- "macarrão" // envia
}()

prato := <-balcao // recebe
fmt.Println("servindo", prato)
```

```text
servindo macarrão
```

A **seta** `<-` aponta para onde o valor vai. Apontando para o channel, envia. Saindo dele, recebe. O tipo `chan string` diz que por ali só passam textos.

Não há `Sleep` nem `WaitGroup` aqui. Receber já **espera**. Essa é a graça.

## Receber resultados

```go
func buscarPreco(loja string, saida chan<- string) {
	time.Sleep(time.Duration(len(loja)) * time.Millisecond)
	saida <- loja + ": R$ " + fmt.Sprint(len(loja)*10)
}

func main() {
	respostas := make(chan string)
	lojas := []string{"Ferragens Sol", "Zé", "Casa Lar"}

	for _, l := range lojas {
		go buscarPreco(l, respostas)
	}
	for range lojas { // três perguntas, três respostas
		fmt.Println(<-respostas)
	}
}
```

```text
Zé: R$ 30
Casa Lar: R$ 80
Ferragens Sol: R$ 130
```

Três consultas ao mesmo tempo, e as respostas chegam **na ordem em que ficam prontas**.

## Só envia ou só recebe

Na função acima, o parâmetro é `chan<- string`: ela **só pode enviar**. O compilador garante.

| Tipo | Pode |
| --- | --- |
| `chan T` | Enviar e receber |
| `chan<- T` | Só enviar |
| `<-chan T` | Só receber |

Escreva a direção nos parâmetros. Quem lê a assinatura já sabe de que lado do balcão a função está.

## Channel como sinal

Às vezes, só interessa o “pronto”, sem valor nenhum:

```go
pronto := make(chan struct{})

go func() {
	fmt.Println("lavando a louça")
	close(pronto) // fechar também avisa quem espera
}()

<-pronto
fmt.Println("pode apagar a luz")
```

```text
lavando a louça
pode apagar a luz
```

## O que acontece se ninguém pegar

```go
balcao := make(chan string)
balcao <- "macarrão" // não há garçom
```

```text
fatal error: all goroutines are asleep - deadlock!
…
```

O cozinheiro ficou com o braço esticado para sempre. Quando **todas** as goroutines estão paradas assim, o Go percebe e encerra. Veja mais em [deadlock](/conceitos/deadlock-no-go).

> [!sim] A frase que resume o Go
>
> “Não se comuniquem dividindo memória. Dividam memória se comunicando.” Em vez de dois ajudantes mexerem na mesma ficha, um a entrega ao outro. Depois de entregar, não toque mais nela.

> [!atencao] Channel não é sempre a resposta
>
> Para proteger um contador ou um map que todos usam, um [Mutex](/conceitos/mutex-e-rwmutex) é mais direto. Channel brilha quando o dado **muda de mão** ou quando é preciso **avisar**.
