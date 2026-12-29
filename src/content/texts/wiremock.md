> [!definicao]
>
> O **WireMock** é um servidor HTTP de mentira para testes. Você diz “se pedirem este endereço, responda isto”, e o seu código conversa com ele como se fosse o serviço real.

> [!analogia] O treino de emergência
>
> Os bombeiros ligam para um número de **treino**. Do outro lado, alguém segue um roteiro: atende, demora, desliga na cara, diz “não entendi”. Os bombeiros usam o telefone **de verdade** e falam **de verdade**. Só quem atende é combinado. Assim dá para treinar o dia em que a central não responde, sem derrubar a central.

```animacao
telefone-de-treino-java
```

## O que o mock não pega

A cantina consulta o preço da farinha em um site do fornecedor. Dá para simular a classe com o Mockito, mas aí ninguém testa o endereço, os cabeçalhos, a leitura do JSON e o que acontece quando o site cai. É justamente onde essas coisas falham.

```xml
<dependency>
  <groupId>org.wiremock</groupId>
  <artifactId>wiremock-standalone</artifactId>
  <version>3.13.3</version>
  <scope>test</scope>
</dependency>
```

O código que chama o fornecedor, com o cliente HTTP do próprio Java:

```java src/main/java/cantina/Fornecedor.java
package cantina;

import java.io.IOException;
import java.net.URI;
import java.net.http.*;
import java.time.Duration;
import java.util.OptionalInt;

class Fornecedor {
    private final HttpClient http = HttpClient.newHttpClient();
    private final String endereco;

    Fornecedor(String endereco) { this.endereco = endereco; }

    OptionalInt preco(String produto) throws InterruptedException {
        var pedido = HttpRequest.newBuilder(URI.create(endereco + "/precos/" + produto))
            .timeout(Duration.ofMillis(500))
            .build();
        try {
            var resposta = http.send(pedido, HttpResponse.BodyHandlers.ofString());
            return resposta.statusCode() == 200
                ? OptionalInt.of(Integer.parseInt(resposta.body().trim()))
                : OptionalInt.empty();
        } catch (IOException semResposta) {
            return OptionalInt.empty();
        }
    }
}
```

O endereço **entra pelo construtor**. Se estivesse fixo no código, não haveria como apontar para o servidor falso.

## O teste

```java src/test/java/cantina/FornecedorTest.java
package cantina;

import static com.github.tomakehurst.wiremock.client.WireMock.*;
import static org.assertj.core.api.Assertions.assertThat;

import com.github.tomakehurst.wiremock.junit5.*;
import org.junit.jupiter.api.*;

@WireMockTest
class FornecedorTest {

    Fornecedor fornecedor;

    @BeforeEach
    void apontarParaOFalso(WireMockRuntimeInfo servidor) {
        fornecedor = new Fornecedor(servidor.getHttpBaseUrl());
    }

    @Test
    void leOPreco() throws Exception {
        stubFor(get("/precos/farinha").willReturn(ok("790")));

        assertThat(fornecedor.preco("farinha")).hasValue(790);
        verify(getRequestedFor(urlEqualTo("/precos/farinha")));
    }

    @Test
    void siteComErro() throws Exception {
        stubFor(get("/precos/farinha").willReturn(serverError()));

        assertThat(fornecedor.preco("farinha")).isEmpty();
    }

    @Test
    void siteLento() throws Exception {
        stubFor(get("/precos/farinha").willReturn(ok("790").withFixedDelay(2000)));

        assertThat(fornecedor.preco("farinha")).isEmpty();
    }
}
```

Rodando com `java src/test/java/cantina/FornecedorTest.java`:

```text saída
Running cantina.FornecedorTest
Tests run: 3, Failures: 0, Errors: 0, Skipped: 0 -- in cantina.FornecedorTest
Tests run: 3, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

O terceiro teste vale o esforço. O servidor falso esperou dois segundos, o código desistiu em meio segundo, e a cantina seguiu. Tente provocar isso com o site de verdade.

## O que dá para combinar

| Você quer | Escreva |
| --- | --- |
| Responder JSON | `okJson("{...}")` |
| Não encontrado | `notFound()` |
| Exigir um cabeçalho | `get(...).withHeader("Authorization", containing("Bearer"))` |
| Demorar | `.withFixedDelay(2000)` |
| Cortar a conexão | `aResponse().withFault(Fault.CONNECTION_RESET_BY_PEER)` |
| Conferir o que foi enviado | `verify(postRequestedFor(...).withRequestBody(...))` |

## Casos que quase ninguém testa

- [ ] Resposta 200 com corpo vazio
- [ ] Resposta 200 com uma página HTML de erro no lugar do dado
- [ ] Erro 500 uma vez e sucesso na segunda
- [ ] Demora maior que o limite
- [ ] Um campo a mais que você não conhecia

O segundo derrubaria o código acima: `Integer.parseInt` não lê uma página. Escrever o caso mostra o buraco.

> [!nao] O falso envelhece
>
> O servidor de mentira responde o que você acha que o fornecedor responde. Se ele mudar, os seus testes continuam verdes. Para isso existem os testes de contrato.

> [!atencao] Testar chamando o site real
>
> O teste passa a depender da internet, do humor do fornecedor e da ordem em que as pessoas testam. Deixe uma verificação separada, fora do build, para checar se o serviço real está de pé.
