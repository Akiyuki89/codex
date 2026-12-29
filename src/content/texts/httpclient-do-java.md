> [!definicao]
>
> O **HttpClient** é a classe do Java que faz pedidos pela web, a mesma coisa que o navegador faz quando você abre um site. Com ela, o seu programa conversa com **APIs**, que são sites feitos para programas.

> [!analogia] Pedir pizza por telefone
>
> Você liga, diz o que quer e **para onde** entregar. Do outro lado, vem uma resposta curta: “ok”, “essa acabou”, “aqui não é a pizzaria” ou “o forno quebrou”. Repare que **todas** são respostas: o telefone funcionou. Diferente é chamar, chamar, e ninguém atender. Aí você precisa ter decidido antes quantos toques esperar.

```animacao
pizza-por-telefone-java
```

## Perguntar

```java Perguntar.java
import java.net.URI;
import java.net.http.*;

void main() throws Exception {
    try (var cliente = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(2)).build()) {

        var pedido = HttpRequest.newBuilder(URI.create("http://localhost:8080/produtos/1"))
            .timeout(Duration.ofSeconds(3))
            .header("Accept", "application/json")
            .GET()
            .build();

        HttpResponse<String> resposta = cliente.send(pedido, HttpResponse.BodyHandlers.ofString());

        IO.println(resposta.statusCode());
        IO.println(resposta.body());
    }
}
```

Rodando com `java Perguntar.java`:

```text saída
200
{"id":1,"nome":"bolo","centavos":650}
```

São três peças: o **cliente**, que é o telefone; o **pedido**, com endereço, método e cabeçalhos; e a **resposta**, com um número e um corpo.

## O número da resposta

| Começa com | Quer dizer | Exemplo |
| --- | --- | --- |
| 2 | Deu certo | 200, 201 (criado) |
| 3 | Mudou de endereço | 301 |
| 4 | **Você** pediu algo errado | 400, 401, 404 |
| 5 | **Ele** quebrou | 500, 503 |

O `HttpClient` **não lança exceção** em um 404 ou em um 500. O telefone funcionou. Quem esquece de conferir tenta ler um produto de dentro de uma mensagem de erro.

## Enviar

```java Enviar.java
import java.net.URI;
import java.net.http.*;

void main() throws Exception {
    try (var cliente = HttpClient.newHttpClient()) {
        String novo = """
            {"nome":"pão","centavos":150}""";

        var pedido = HttpRequest.newBuilder(URI.create("http://localhost:8080/produtos"))
            .timeout(Duration.ofSeconds(3))
            .header("Content-Type", "application/json")
            .POST(HttpRequest.BodyPublishers.ofString(novo))
            .build();

        var resposta = cliente.send(pedido, HttpResponse.BodyHandlers.ofString());

        if (resposta.statusCode() != 201) {
            throw new IllegalStateException("não gravou: " + resposta.statusCode());
        }
        IO.println("gravado: " + resposta.body());
    }
}
```

Rodando com `java Enviar.java`:

```text saída
gravado: {"id":4,"nome":"pão","centavos":150}
```

Na vida real, ninguém escreve JSON à mão. Use o [Jackson](/conceitos/json-com-jackson) para transformar o seu `record` em texto, e o texto em `record`.

## Quando ninguém atende

Este endereço leva três segundos, e nós só esperamos meio:

```java Demora.java
import java.net.*;
import java.net.http.*;

void main() throws Exception {
    try (var cliente = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(2)).build()) {
        tentar(cliente, "http://localhost:8080/lento");
        tentar(cliente, "http://localhost:9999/nada");
    }
}

void tentar(HttpClient cliente, String endereco) throws InterruptedException {
    var pedido = HttpRequest.newBuilder(URI.create(endereco)).timeout(Duration.ofMillis(500)).build();
    try {
        cliente.send(pedido, HttpResponse.BodyHandlers.discarding());
    } catch (HttpTimeoutException e) {
        IO.println("cansei de esperar");
    } catch (ConnectException e) {
        IO.println("ninguém nesse endereço");
    } catch (java.io.IOException e) {
        IO.println("a ligação caiu: " + e.getMessage());
    }
}
```

Rodando com `java Demora.java`:

```text saída
cansei de esperar
ninguém nesse endereço
```

São dois limites: `connectTimeout`, para **atenderem**, e `timeout`, para **responderem**. Sem eles, a espera é infinita.

## Boas maneiras

1. **Um cliente para o programa todo.** Ele guarda conexões abertas. Criar um por pedido joga isso fora
2. **Feche o que é temporário.** Desde o Java 21, ele funciona em um `try`
3. **Chave de acesso vai em cabeçalho**, vinda do ambiente, e nunca no endereço, que aparece em logs
4. **Só tente de novo o que pode repetir.** Repetir uma busca é inofensivo. Repetir uma cobrança, não

- [ ] Os dois limites de tempo estão definidos
- [ ] Confiro o número antes de ler o corpo
- [ ] A chave de acesso não está no código

> [!nao] Várias ao mesmo tempo
>
> Com threads virtuais, chame `send` em cada uma. Também existe `sendAsync`, que devolve um `CompletableFuture`. O resultado é parecido, e o primeiro é mais fácil de ler.

> [!atencao] O endereço montado com +
>
> `"/busca?q=" + texto` quebra com espaço, acento e `&`. Passe o texto por `URLEncoder.encode(texto, StandardCharsets.UTF_8)`.
