> [!definicao]
>
> Um **teste de ponta a ponta** abre o programa **inteiro**, com servidor e banco, e faz pedidos como um cliente faria. No Spring Boot, a etiqueta é **@SpringBootTest**.

> [!analogia] O ensaio geral da peça
>
> Cada ator já decorou a sua fala. A luz foi testada, e o figurino, provado. Falta juntar. No **ensaio geral**, descobre-se que a porta do cenário abre para o lado errado e que a troca de roupa demora mais que a música. Nada disso aparece com cada um em casa. Mas ninguém faz ensaio geral para decorar fala. É caro, e por isso são **poucos**.

```animacao
ensaio-geral-java
```

## Subir tudo

```java src/test/java/cantina/PedidoDePontaAPontaTest.java
package cantina;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.resttestclient.autoconfigure.AutoConfigureRestTestClient;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.web.servlet.client.RestTestClient;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@AutoConfigureRestTestClient
class PedidoDePontaAPontaTest {
    @Autowired RestTestClient cliente;
    @Autowired JdbcClient banco;

    @BeforeEach
    void limpar() { banco.sql("truncate pedido restart identity").update(); }

    @Test
    @DisplayName("do pedido ao pagamento, e só uma vez")
    void caminhoInteiro() {
        var pedido = cliente.post().uri("/pedidos").body(new NovoPedido("Bia")).exchange()
            .expectStatus().isCreated()
            .expectBody(Pedido.class).returnResult().getResponseBody();
        assertThat(pedido.pago()).isFalse();

        cliente.put().uri("/pedidos/{id}/pagamento", pedido.id()).exchange().expectStatus().isNoContent();
        cliente.put().uri("/pedidos/{id}/pagamento", pedido.id()).exchange().expectStatus().isEqualTo(409);

        cliente.get().uri("/pedidos/{id}", pedido.id()).exchange()
            .expectStatus().isOk()
            .expectBody().jsonPath("$.pago").isEqualTo(true);
    }

    @Test
    @DisplayName("um pedido que não existe responde 404")
    void naoExiste() {
        cliente.get().uri("/pedidos/99").exchange().expectStatus().isNotFound();
    }
}
```

`RANDOM_PORT` escolhe uma porta livre, para dois testes não brigarem. O **RestTestClient** já sabe qual é.

```text saída
Running cantina.PedidoDePontaAPontaTest
Tests run: 2, Failures: 0, Errors: 0, Skipped: 0 -- in cantina.PedidoDePontaAPontaTest
Tests run: 2, Failures: 0, Errors: 0, Skipped: 0
BUILD SUCCESS
```

O primeiro teste conta uma **história**, do começo ao fim. É para isso que ele serve.

## O banco

Aqui usamos um PostgreSQL já aberto. No seu projeto, deixe o teste abrir o dele, com o [Testcontainers](/conceitos/testcontainers-em-java). O Boot faz a ligação sozinho:

```java
@TestConfiguration(proxyBeanMethods = false)
class BancoDeTeste {
    @Bean
    @ServiceConnection
    PostgreSQLContainer banco() { return new PostgreSQLContainer("postgres:17-alpine"); }
}
```

Com `@Import(BancoDeTeste.class)` no teste, nenhum endereço ou senha precisa ser escrito. O `@ServiceConnection` lê do contêiner.

## Por que limpar à mão

Na [fatia do banco](/conceitos/testes-por-fatias-no-spring), a transação do teste era desfeita. Aqui, não: o pedido passa por uma porta de verdade e é atendido por **outra thread**, com outra transação, que já confirmou. `@Transactional` no teste não desfaz nada. Por isso o `truncate` no `@BeforeEach`.

Limpe **antes**, e não depois. Se um teste quebrar, os dados ficam lá para você olhar.

## Os outros sistemas

A cobrança e o e-mail não são de verdade no teste. Ponha um [servidor falso](/conceitos/wiremock) no lugar, e teste também o que acontece quando ele **demora**.

## Quantos?

Um para cada caminho que, se quebrar, liga alguém no domingo: comprar, pagar, entrar no sistema. O resto fica nos testes menores, que são rápidos e dizem **onde** está o erro. Quando um teste de ponta a ponta falha, você sabe só que *algo* quebrou.

- [ ] São poucos, e cada um conta uma história
- [ ] O banco é o mesmo da produção, e começa limpo
- [ ] Nenhum depende da ordem dos outros
- [ ] Nenhum usa `Thread.sleep` para esperar
- [ ] Rodam na esteira antes de publicar

> [!nao] Os nomes antigos
>
> Em projetos mais velhos, você verá o `TestRestTemplate`. O `RestTestClient` é o atual, e funciona também sem servidor, ligado ao `MockMvc`.

> [!atencao] Conferir tudo pelo banco
>
> Se cada teste termina com cinco `select`, ele conhece as tabelas por dentro e quebra a cada mudança. Pergunte pela porta da frente, como o cliente faria. Use o banco só para preparar e limpar.
