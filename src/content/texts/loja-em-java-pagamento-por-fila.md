> [!definicao]
>
> **Outbox** (caixa de saída) é gravar o aviso em uma tabela, junto com o pedido, e deixar outro processo entregá-lo à fila. Assim não existe pedido salvo sem aviso.

> [!analogia] O malote do escritório
>
> Ninguém sai para o correio a cada carta. Ela fica na **bandeja**, e o rapaz do malote passa de tempos em tempos e leva o que houver. Se ele tropeçar na escada, as cartas continuam na bandeja, e ele sai outra vez. Uma pode chegar **repetida**. Nenhuma se perde.

```animacao
malote-do-escritorio-java
```

## O problema de fazer direto

| Se você... | E cair no meio | Resultado |
| --- | --- | --- |
| Salva o pedido, depois avisa a fila | Entre os dois | Pedido que ninguém cobra |
| Avisa a fila, depois salva | Entre os dois | Cobra um pedido que não existe |
| Grava os dois no banco | Em qualquer ponto | Os dois, ou nenhum |

## A caixa e o carteiro

```java src/main/java/loja/adaptador/banco/CaixaDeSaida.java
package loja.adaptador.banco;

import java.util.List;
import java.util.UUID;
import loja.aplicacao.Avisos;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class CaixaDeSaida implements Avisos {
    public record Aviso(long id, UUID pedido) { }
    private final JdbcClient banco;
    CaixaDeSaida(JdbcClient banco) { this.banco = banco; }

    @Override public void pedidoFeito(UUID pedido) {
        banco.sql("insert into caixa_de_saida (pedido_id) values (?)").param(pedido).update();
    }

    /** Pega e tranca. Outra cópia da loja pula estes e pega os seguintes. */
    public List<Aviso> pegar(int quantos) {
        return banco.sql("""
            select id, pedido_id from caixa_de_saida where enviado_em is null
            order by id limit ? for update skip locked""").param(quantos)
            .query((r, n) -> new Aviso(r.getLong(1), r.getObject(2, UUID.class))).list();
    }

    public void marcarEnviados(List<Aviso> avisos) {
        banco.sql("update caixa_de_saida set enviado_em = now() where id = any(?)")
            .param(avisos.stream().map(Aviso::id).toArray(Long[]::new)).update();
    }

    public long pendentes() {
        return banco.sql("select count(*) from caixa_de_saida where enviado_em is null").query(Long.class).single();
    }
}
```

```java src/main/java/loja/adaptador/fila/Carteiro.java
package loja.adaptador.fila;

import loja.adaptador.banco.CaixaDeSaida;
import loja.aplicacao.TudoOuNada;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
class Carteiro {
    static final int LOTE = 200;
    private final CaixaDeSaida caixa;
    private final RabbitTemplate fila;
    private final TudoOuNada tudoOuNada;

    Carteiro(CaixaDeSaida caixa, RabbitTemplate fila, TudoOuNada tudoOuNada) {
        this.caixa = caixa;
        this.fila = fila;
        this.tudoOuNada = tudoOuNada;
    }

    @Scheduled(fixedDelayString = "${loja.carteiro.intervalo:100ms}")
    void entregar() {
        while (tudoOuNada.fazer(this::umLote) == LOTE) { }     // encheu o lote? pode haver mais
    }

    private int umLote() {
        var avisos = caixa.pegar(LOTE);
        if (avisos.isEmpty()) return 0;
        fila.invoke(canal -> {
            avisos.forEach(a -> canal.convertAndSend(Filas.COBRANCA, a.pedido().toString()));
            canal.waitForConfirmsOrDie(5_000);                 // a fila disse que guardou todos
            return null;
        });
        caixa.marcarEnviados(avisos);
        return avisos.size();
    }
}
```

- `for update skip locked`: tranca os avisos que pegou. Outra cópia da loja **pula** esses e leva os seguintes
- `waitForConfirmsOrDie`: só marca como enviado depois que o RabbitMQ disse “guardei”
- Caiu entre enviar e marcar? O aviso sai **de novo**. É por isso que a cobrança precisa aguentar repetição

## A cobrança

```java src/main/java/loja/adaptador/fila/Filas.java
package loja.adaptador.fila;

import org.springframework.amqp.core.*;
import org.springframework.context.annotation.*;

@Configuration
class Filas {
    static final String COBRANCA = "loja.cobranca", ERROS = "loja.cobranca.erros";

    @Bean Queue cobranca() {
        return QueueBuilder.durable(COBRANCA).quorum().deadLetterExchange("").deadLetterRoutingKey(ERROS).build();
    }
    @Bean Queue errosDeCobranca() { return QueueBuilder.durable(ERROS).quorum().build(); }
}
```

```java src/main/java/loja/adaptador/fila/CobrancaPelaFila.java
package loja.adaptador.fila;

import io.micrometer.core.instrument.MeterRegistry;
import java.time.*;
import java.util.UUID;
import loja.aplicacao.CobrarPedido;
import org.slf4j.*;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
class CobrancaPelaFila {
    private static final Logger log = LoggerFactory.getLogger(CobrancaPelaFila.class);
    private final CobrarPedido cobrarPedido;
    private final MeterRegistry medidas;

    CobrancaPelaFila(CobrarPedido cobrarPedido, MeterRegistry medidas) {
        this.cobrarPedido = cobrarPedido;
        this.medidas = medidas;
    }

    @RabbitListener(queues = Filas.COBRANCA)
    void chegou(String id) {
        cobrarPedido.cobrar(UUID.fromString(id)).ifPresentOrElse(pedido -> {
            medidas.timer("loja.pedido.concluido", "situacao", pedido.situacao().name())
                .record(Duration.between(pedido.criadoEm(), Instant.now()));
            log.info("pedido {} {}", id, pedido.situacao());
        }, () -> log.info("pedido {} já estava concluído: mensagem repetida", id));
    }
}
```

```java src/main/java/loja/adaptador/pagamento/Maquininha.java
package loja.adaptador.pagamento;

import java.util.Map;
import java.util.UUID;
import loja.aplicacao.MeioDePagamento;
import loja.dominio.Dinheiro;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
class Maquininha implements MeioDePagamento {
    record Resposta(boolean aprovado) { }
    private final RestClient http;
    Maquininha(RestClient maquininhaHttp) { this.http = maquininhaHttp; }

    @Override public boolean cobrar(UUID pedido, Dinheiro total) {
        return http.post().uri("/cobrancas")
            .header("Idempotency-Key", pedido.toString())          // repetiu? é a mesma cobrança
            .body(Map.of("centavos", total.centavos()))
            .retrieve().body(Resposta.class).aprovado();
    }
}
```

O cliente HTTP tem **limite de tempo**: 1 segundo para conectar e 3 para responder. No `application.yml`, a fila tenta mais 3 vezes, com pausas de 200, 400 e 800 milésimos. Depois, a mensagem vai para `loja.cobranca.erros`.

## A prova

Para testar, escrevemos uma **maquininha de mentira**, que demora 50 ms e, a pedido, falha em 30% das vezes. Com 200 compras por segundo, derrubamos a loja com `kill -9`, que não dá tempo de arrumar nada. Oito segundos depois do começo, ela já estava abrindo de novo:

```text saída
kill -9 na loja, no meio da venda
com ela morta:  AGUARDANDO_PAGAMENTO 958, PAGO 429; avisos por enviar: 20
depois de voltar: AGUARDANDO_PAGAMENTO 24, PAGO 2136; avisos por enviar: 0
na fila de erros: "messages":24
-- a maquininha voltou; os parados saem de novo da caixa
no fim:          PAGO 2160; avisos por enviar: 0
chamadas 3101, pedidos cobrados 2160
pedidos 2160, estoque que saiu 2160
```

Leia com calma:

1. No momento da queda, 20 avisos estavam na caixa e centenas de mensagens na fila
2. A loja voltou e retomou sozinha
3. 24 pedidos falharam quatro vezes seguidas e foram para a fila de erros. Eles continuavam **aguardando**: nada se perdeu
4. Com a maquininha boa, um comando pôs os avisos de volta na caixa
5. Foram 3.101 chamadas à maquininha, e **2.160 cobranças** para 2.160 pedidos

Quem tentou comprar com a loja morta recebeu erro na hora. Isso o outbox não resolve: para isso existem **duas cópias**. Testamos também: 4.383 pedidos divididos entre duas, e cada um cobrado uma única vez.

- [ ] Derrubei o programa à força, e contei depois
- [ ] A maquininha recebe o número do pedido como chave
- [ ] Alguém é avisado quando a fila de erros cresce

> [!nao] E apagar os avisos velhos?
>
> A tabela cresce. Uma tarefa por dia que apague os enviados há mais de 30 dias resolve. Aqui ela ficou de fora.

> [!atencao] “A mensagem chega exatamente uma vez”
>
> Entre dois sistemas, conte com **pelo menos uma**. Quem faz a conta fechar é o seu código, ao reconhecer a repetida.
