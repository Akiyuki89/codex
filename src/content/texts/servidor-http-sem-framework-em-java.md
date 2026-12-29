> [!definicao]
>
> Um **servidor web** é um programa que fica **esperando pedidos** em uma porta e responde a cada um. O Java traz um pequeno, o `HttpServer`, que basta para entender a ideia.

> [!analogia] A barraquinha de limonada
>
> A Bia põe uma mesa na calçada, no número **80**. E espera. Chega alguém: “uma limonada”. Ela serve. “Um hambúrguer?” Não tem. Alguém pede sem dizer o quê, e ela não entende. A barraca é só isso: um **lugar**, uma **lista do que há** e alguém que responde. O restaurante grande faz o mesmo, com cozinha, caixa, segurança e extintor.

```animacao
barraca-de-limonada-java
```

## A barraca em pé

```java Barraca.java
import com.sun.net.httpserver.*;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.Executors;

final Map<String, Integer> cardapio = new java.util.concurrent.ConcurrentHashMap<>(Map.of("limonada", 500));

void main() throws IOException {
    var servidor = HttpServer.create(new InetSocketAddress("localhost", 8080), 0);
    servidor.createContext("/cardapio", this::atender);
    servidor.setExecutor(Executors.newVirtualThreadPerTaskExecutor());
    servidor.start();
    IO.println("aberta em http://localhost:8080/cardapio");
}

void atender(HttpExchange troca) throws IOException {
    String item = troca.getRequestURI().getPath().replaceFirst("^/cardapio/?", "");

    switch (troca.getRequestMethod()) {
        case "GET" -> {
            if (item.isEmpty()) responder(troca, 200, cardapio.keySet().toString());
            else if (cardapio.containsKey(item)) responder(troca, 200, item + ": " + cardapio.get(item));
            else responder(troca, 404, "não temos " + item);
        }
        default -> responder(troca, 405, "aqui só dá para perguntar");
    }
}

void responder(HttpExchange troca, int numero, String texto) throws IOException {
    byte[] corpo = texto.getBytes(StandardCharsets.UTF_8);
    troca.getResponseHeaders().set("Content-Type", "text/plain; charset=utf-8");
    troca.sendResponseHeaders(numero, corpo.length);
    try (var saida = troca.getResponseBody()) { saida.write(corpo); }
}
```

Com ela aberta, em outro terminal:

```bash
curl -i localhost:8080/cardapio/limonada
```

```text saída
HTTP/1.1 200 OK
Date: Tue, 29 Dec 2026 11:48:02 GMT
Content-type: text/plain; charset=utf-8
Content-length: 13

limonada: 500
```

E os outros casos:

```text saída
GET /cardapio -> [limonada] [200]
GET /cardapio/hamburguer -> não temos hamburguer [404]
DELETE /cardapio/limonada -> aqui só dá para perguntar [405]
```

## O que aconteceu

**A vida de um pedido**

```fluxo
chega na porta 8080 -> acha a função do endereço -> lê método e caminho -> decide -> escreve número, cabeçalhos e corpo
```

- **A porta** é um número que separa programas na mesma máquina. Dois não podem usar a mesma
- **`createContext`** liga um começo de endereço a uma função
- **O executor** decide quantos são atendidos juntos. Sem essa linha, seria **um por vez**

## O que ainda falta

Agora pense no que uma barraca de verdade precisa. Cada linha é algo que um framework já traz:

| Falta | Hoje faríamos |
| --- | --- |
| Entender JSON | À mão, em cada função |
| Endereços como `/pedidos/{id}/itens` | Cortando texto |
| Conferir se o dado veio certo | Um `if` por campo |
| Login e permissões | Do zero, com risco |
| Limite de tamanho do corpo | Alguém manda 2 GB e derruba tudo |
| Log, medidas, desligar com calma | Do zero |

Nada disso é impossível. É só muito, e já foi feito por gente que errou antes de nós.

## Onde serve de verdade

- Um endereço de saúde em um programa de linha de comando
- Um servidor falso em um teste
- Uma ferramenta interna, na sua máquina
- **Aprender**

Para servir uma pasta de arquivos, nem código precisa:

```bash
jwebserver --port 8000 --directory /caminho/da/pasta
```

- [ ] Escuta em `localhost` se é só para mim
- [ ] Todo caminho termina em uma resposta
- [ ] Há um executor com threads virtuais

> [!nao] Só para dentro
>
> Com `localhost`, só a sua máquina alcança. Trocar por `0.0.0.0` abre para a rede inteira. Faça isso só quando souber quem pode chegar.

> [!atencao] Colocar na internet assim
>
> Ele foi feito para testes e usos simples, e a própria documentação diz isso. Para o público, use um servidor preparado, como Tomcat, Jetty ou Netty. Os frameworks já trazem um.
