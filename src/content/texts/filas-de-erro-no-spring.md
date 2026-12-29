> [!definicao]
>
> Um **consumidor idempotente** reconhece uma mensagem que já tratou e a ignora. Uma **fila de erros** (*dead letter queue*, ou DLQ) recebe as mensagens que falharam várias vezes, para não travarem as outras.

> [!analogia] O pedágio
>
> Os carros passam um a um. Vem um com o cartão que não lê. O atendente tenta três vezes. Se insistisse para sempre, a fila daria a volta na cidade. Então ele aponta: “**encoste ali**, por favor”. A fila anda, e alguém resolve com calma. E se o mesmo carro, por engano, passa duas vezes na leitura? O sistema vê a placa e **não cobra** de novo.

```animacao
encoste-no-pedagio-java
```

## As duas filas

```java src/main/java/cantina/Filas.java
package cantina;

import org.springframework.amqp.core.*;
import org.springframework.context.annotation.*;

@Configuration
class Filas {
    @Bean
    Queue filaDePagamentos() {
        return QueueBuilder.durable("cantina.pagamentos")
            .deadLetterExchange("").deadLetterRoutingKey("cantina.pagamentos.erros").build();
    }

    @Bean
    Queue filaDeErros() { return QueueBuilder.durable("cantina.pagamentos.erros").build(); }
}
```

O `deadLetter` diz: “o que for recusado aqui vai para lá”.

```yaml src/main/resources/application.yml
spring:
  datasource:
    url: jdbc:postgresql://localhost/cantina
    username: lia
    password: ${BANCO_SENHA}
  rabbitmq:
    listener:
      simple:
        default-requeue-rejected: false
        retry:
          enabled: true
          max-retries: 2
          initial-interval: 100ms
          multiplier: 2
```

Duas novas tentativas, com pausa crescente. Falhou nelas, a mensagem é recusada, e o RabbitMQ a manda para a fila de erros.

## Reconhecer a repetida

```sql t.sql
create table mensagem_feita (id text primary key, quando timestamptz not null default now());
create table conta (cliente text primary key, centavos int not null);
insert into conta values ('Bia', 0);
```

```java src/main/java/cantina/Pagamentos.java
package cantina;

import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.amqp.support.AmqpHeaders;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.messaging.handler.annotation.*;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
class Pagamentos {
    private final JdbcClient banco;
    Pagamentos(JdbcClient banco) { this.banco = banco; }

    @RabbitListener(queues = "cantina.pagamentos")
    @Transactional
    public void receber(@Payload String valor, @Header(AmqpHeaders.MESSAGE_ID) String id) {
        int nova = banco.sql("insert into mensagem_feita (id) values (?) on conflict do nothing").param(id).update();
        if (nova == 0) {
            System.out.println("> " + id + ": já fiz, ignoro");
            return;
        }
        System.out.println("> " + id + ": tentando");
        int centavos = Integer.parseInt(valor);
        banco.sql("update conta set centavos = centavos + ? where cliente = 'Bia'").param(centavos).update();
        System.out.println("> " + id + ": somei " + centavos);
    }

    @RabbitListener(queues = "cantina.pagamentos.erros")
    void separar(@Payload String valor, @Header(AmqpHeaders.MESSAGE_ID) String id) {
        System.out.println("> FILA DE ERROS: " + id + " com \"" + valor + "\"");
    }
}
```

A anotação e o trabalho estão na **mesma transação**. Se o trabalho falhar, a anotação some junto, e a próxima tentativa não é confundida com repetição.

Mandamos quatro mensagens: a `m1`, a `m1` **de novo**, a `m2`, que tem um valor escrito por extenso, e a `m3`:

```text saída
> m1: tentando
> m1: somei 500
> m1: já fiz, ignoro
> m2: tentando
> m2: tentando
> m2: tentando
> m3: tentando
> m3: somei 300
> FILA DE ERROS: m2 com "quinhentos"

 cliente | centavos 
---------+----------
 Bia     |      800
```

A Bia tem 800, e não 1.300. A `m2` foi tentada três vezes, saiu do caminho, e a `m3` passou.

## Falha passageira ou para sempre?

| Falha | O que fazer |
| --- | --- |
| Banco fora por um segundo | Tentar de novo resolve |
| Outro sistema fora por uma hora | Uma fila de **espera**, com pausa longa |
| O texto não vira número | Nunca vai resolver: direto para a fila de erros |

Para a terceira, lance `AmqpRejectAndDontRequeueException`, e evite as tentativas inúteis.

Repare que, durante as tentativas, a `m3` ficou **esperando**. Com pausas de minutos, a fila inteira pararia. Pausas longas pedem outra fila.

## A fila que ninguém olha

Uma fila de erros sem dono é um lixo com nome bonito. Ela precisa de:

- [ ] Um alerta assim que chegar a **primeira** mensagem
- [ ] O motivo do erro junto com a mensagem
- [ ] Um jeito simples de devolver à fila original, depois da correção
- [ ] Uma pessoa responsável
- [ ] Limpeza da tabela `mensagem_feita` depois de alguns dias

> [!nao] No Kafka
>
> O Spring Kafka faz o mesmo com o `DefaultErrorHandler` e o `DeadLetterPublishingRecoverer`, que mandam a mensagem ruim para um tópico terminado em `-dlt`.

> [!atencao] Descobrir a repetida pelo conteúdo
>
> Dois pagamentos de R$ 5 da mesma pessoa podem ser **dois** pagamentos. O que identifica é o `id` da mensagem, dado por quem a criou, e não o que está escrito nela.
