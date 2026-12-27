> [!definicao]
>
> Um **sinal** é um aviso do sistema operacional para um programa que está rodando. O mais conhecido é o **Ctrl+C**. O pacote **`os/signal`** deixa o seu programa **ouvir** o aviso e se despedir direito.

> [!analogia] O tapinha no ombro
>
> Você está lendo na biblioteca. O funcionário dá um **tapinha no ombro**: “vamos fechar”. Você termina a frase, marca a página, devolve o livro e sai. Se ficar ali fingindo que não sentiu, daqui a pouco alguém **apaga a luz**, com você no meio da página.

```animacao
tapinha-no-ombro-go
```

## Os que importam

| Sinal | Quem manda | O padrão do Go |
| --- | --- | --- |
| `SIGINT` | Você, com Ctrl+C | Encerra na hora |
| `SIGTERM` | O sistema, o Docker e o Kubernetes, ao parar um serviço | Encerra na hora |
| `SIGQUIT` | Você, com Ctrl+\\ | Encerra e mostra onde [cada goroutine](/conceitos/deadlock-no-go) estava |
| `SIGHUP` | O terminal, ao fechar | Encerra. Por costume, serviços usam para **reler a configuração** |
| `SIGKILL` | `kill -9`, ou o sistema sem paciência | Não dá para ouvir |

“Encerra na hora” quer dizer: **nenhum [`defer`](/conceitos/defer-no-go) roda**. O arquivo pela metade fica pela metade.

## Ouvir e terminar bem

```go main.go
package main

import (
	"context"
	"fmt"
	"os/signal"
	"syscall"
	"time"
)

func main() {
	ctx, parar := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer parar()

	fmt.Println("trabalhando")
	for n := 1; ; n++ {
		select {
		case <-ctx.Done():
			fmt.Println("motivo:", context.Cause(ctx))
			parar() // um segundo Ctrl+C, agora, encerra na hora
			fmt.Println("guardando o que faltava")
			return
		case <-time.After(10 * time.Millisecond):
			// mais um pedacinho do trabalho
		}
	}
}
```

Rode, espere um instante e mande o sinal, como o Docker faria:

```bash
go build -o app .
./app &
sleep 0.5
kill -TERM $!   # $! é o número do último programa posto em segundo plano
wait $!
```

```text
trabalhando
motivo: terminated signal received
guardando o que faltava
```

O sinal virou um [cancelamento](/conceitos/context-no-go). Todo o resto do programa já sabe lidar com isso: o banco, o HTTP, as goroutines. E o `context.Cause` diz **qual** sinal chegou.

## Por que chamar parar() ali

Enquanto o programa está ouvindo, um segundo Ctrl+C não faz nada. Se a arrumação travar, a pessoa aperta, aperta, e nada. Chamar `parar()` logo no começo da despedida devolve o comportamento normal: o próximo encerra.

## Reler a configuração

Aqui o sinal chega **várias** vezes, então um context não serve. Use um channel:

```go
sinais := make(chan os.Signal, 1) // com uma vaga, para não perder o aviso
signal.Notify(sinais, syscall.SIGHUP)
defer signal.Stop(sinais)

syscall.Kill(os.Getpid(), syscall.SIGHUP) // mando para mim mesmo

select {
case s := <-sinais:
	fmt.Println("chegou", s, "- relendo a configuração")
case <-time.After(time.Second):
	fmt.Println("nada")
}
```

```text
chegou hangup - relendo a configuração
```

O pacote **não espera** por você: se o channel não tem vaga, o sinal se perde. Por isso o buffer de tamanho 1.

## Quanto tempo você tem

**O que o Docker faz ao parar um contêiner**

```fluxo
Manda SIGTERM
Espera 10 segundos
Ainda rodando? Manda SIGKILL, e acabou
```

O Kubernetes espera 30 segundos por padrão. A sua arrumação precisa caber nisso, com folga. O roteiro completo para um servidor está em [encerramento gracioso](/conceitos/timeouts-e-encerramento-gracioso).

> [!sim] Um lugar só ouve o sinal
>
> Crie o context na `main` e passe adiante. Se três pacotes chamarem `signal.Notify`, os três recebem, e ninguém sabe quem decide a hora de sair.

> [!nao] Chamar os.Exit na despedida
>
> `os.Exit` termina **sem** rodar os defers, exatamente o que você queria evitar. Volte da `main` com `return`. Se precisa de um código de saída, deixe a `main` chamar uma função `rodar() error` e use `os.Exit` só na última linha.

> [!atencao] O sinal que não chega no contêiner
>
> Com `CMD meuapp` no Dockerfile, sem colchetes, quem roda é um shell, e ele não repassa o `SIGTERM`. O seu programa nunca ouve e morre depois de 10 segundos, em toda publicação. Escreva `CMD ["/meuapp"]`.
