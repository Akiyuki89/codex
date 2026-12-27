> [!definicao]
>
> O pacote **`net`** fala direto com a rede. Com **TCP**, dois programas mantêm uma **conexão**. Com **UDP**, mandam pacotes soltos. O HTTP, o banco e o gRPC são construídos por cima disso.

> [!analogia] A conversa e o bilhete por cima do muro
>
> Na **conversa** com o vizinho, você espera ele responder “sim?”, fala, e, se ele não ouviu, repete. No **bilhete**, você escreve, joga por cima do muro e segue a vida. É mais rápido. Pode cair na piscina. E, se jogar três, podem chegar fora de ordem.

```animacao
conversa-e-bilhete-go
```

## Um servidor TCP

```go
func atender(c net.Conn) {
	defer c.Close()
	linhas := bufio.NewScanner(c) // cada mensagem é uma linha
	for {
		c.SetReadDeadline(time.Now().Add(30 * time.Second)) // renovado a cada volta
		if !linhas.Scan() {
			return // desligou, ou passou do prazo
		}
		fmt.Fprintf(c, "eco: %s\n", linhas.Text())
	}
}

func servir(l net.Listener) {
	for {
		c, err := l.Accept() // espera alguém bater
		if err != nil {
			return // a porta foi fechada
		}
		go atender(c) // e volta logo para a porta
	}
}
```

A `net.Conn` é um [`io.Reader` e um `io.Writer`](/conceitos/io-reader-e-io-writer). Por isso o `bufio.Scanner` e o `Fprintf` funcionam nela sem saber que existe uma rede.

## Um cliente

```go
l, err := net.Listen("tcp", "127.0.0.1:0") // porta 0: qualquer uma livre
if err != nil {
	fmt.Println(err)
	return
}
defer l.Close()
go servir(l)

c, err := net.DialTimeout("tcp", l.Addr().String(), 2*time.Second)
if err != nil {
	fmt.Println(err)
	return
}
defer c.Close()

fmt.Fprintln(c, "bom dia")
fmt.Fprintln(c, "tem cola?")

r := bufio.NewReader(c)
for range 2 {
	linha, _ := r.ReadString('\n')
	fmt.Print(linha)
}
```

```text
eco: bom dia
eco: tem cola?
```

## Onde a mensagem termina

O TCP garante os **bytes**, na ordem. Não garante o **corte**. Você manda “bom dia” e “tem cola?”, e o outro lado pode ler “bom diatem” e depois “ cola?”. Escolha uma regra:

| Regra | Como | Usada por |
| --- | --- | --- |
| Uma marca no fim | Uma linha por mensagem | Redis, SMTP |
| O tamanho antes | 4 bytes com o tamanho, depois o conteúdo | gRPC, PostgreSQL |

Um `Read` solto não respeita nenhuma das duas: ele devolve **o que já chegou**, que pode ser metade.

## UDP

```go
ouvinte, err := net.ListenPacket("udp", "127.0.0.1:0")
if err != nil {
	fmt.Println(err)
	return
}
defer ouvinte.Close()

c, err := net.Dial("udp", ouvinte.LocalAddr().String()) // não conecta: só anota o endereço
if err != nil {
	fmt.Println(err)
	return
}
defer c.Close()
fmt.Fprint(c, "temperatura=31")

caixa := make([]byte, 1500)
ouvinte.SetReadDeadline(time.Now().Add(time.Second)) // pode nunca chegar
n, _, err := ouvinte.ReadFrom(caixa)
fmt.Println(string(caixa[:n]), err)
```

```text
temperatura=31 <nil>
```

Aqui cada pacote é **uma mensagem inteira**, sem juntar nem cortar. Em troca, pode sumir.

| | TCP | UDP |
| --- | --- | --- |
| Chega? | Sim, ou dá erro | Talvez |
| Em ordem? | Sim | Não garante |
| Bom para | Quase tudo: web, banco, arquivos | Voz, jogo, DNS, medições em que a próxima já vem |

## Endereços

Monte com **`net.JoinHostPort(host, porta)`**. Ele põe os colchetes que um endereço IPv6 pede, como em `[::1]:8080`. Para guardar e comparar IPs, use o pacote `net/netip`.

> [!sim] Prazo em toda conexão
>
> Sem `SetReadDeadline`, um celular que perdeu o sinal deixa uma goroutine esperando por horas. O prazo é um **horário**, e não uma duração: renove antes de cada leitura.

> [!nao] Descer a este nível sem motivo
>
> Quase todo serviço fica melhor em [HTTP](/conceitos/handlers-no-go), [WebSocket](/conceitos/websocket-no-go) ou [gRPC](/conceitos/grpc-em-go). Eles já resolvem o corte das mensagens, a criptografia e o reuso de conexões.

> [!atencao] Com TLS, muda uma linha
>
> `tls.Dial` no lugar de `net.Dial`, e `tls.Listen` no lugar de `net.Listen`. O que volta é uma `net.Conn` como as outras, e o resto do código nem percebe que agora está cifrado.
