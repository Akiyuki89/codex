> [!definicao]
>
> O **outbox**, ou *caixa de saída*, é uma tabela onde você grava os avisos que precisa mandar, **na mesma transação** dos dados. Outro pedaço do programa lê essa tabela e publica.

> [!analogia] A bandejinha “para o correio”
>
> A diretora assina o contrato e quer avisar o cliente. Se sair correndo para o correio com a caneta na mão, o contrato fica sem carimbo. Se carimbar primeiro e esquecer da carta, ninguém é avisado. Então há uma **bandeja** na mesa. O contrato e a carta saem da mão dela **juntos**. Quando o carteiro passa, leva o que estiver ali. Faltou carteiro hoje? A carta continua na bandeja.

```animacao
bandeja-do-correio-java
```

## O problema

```java
@Transactional
void fechar(Pedido p) {
    pedidos.save(p);
    rabbit.convertAndSend("pedidos", p);     // e se cair aqui?
}
```

- Publicou, e o `commit` **falhou**: a cozinha prepara um pedido que não existe
- Se inverter, confirmou e **caiu** antes de publicar: o pedido existe, e ninguém o prepara

Não há ordem que resolva. São dois sistemas, e nenhuma transação cobre os dois.

## A bandeja

```sql t.sql
create table pedido (id int primary key, cliente text not null);
create table caixa_de_saida (
    id      bigint generated always as identity primary key,
    destino text  not null,
    corpo   text  not null,
    enviado timestamptz
);
create index a_enviar on caixa_de_saida (id) where enviado is null;
```

```java src/main/java/cantina/Pedidos.java
package cantina;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
class Pedidos {
    private final JdbcClient banco;
    Pedidos(JdbcClient banco) { this.banco = banco; }

    @Transactional
    public void fechar(int id, String cliente) {
        banco.sql("insert into caixa_de_saida (destino, corpo) values ('cantina.saida', ?)")
            .param("{\"pedido\":" + id + "}").update();
        banco.sql("insert into pedido values (?, ?)").params(id, cliente).update();
    }
}
```

São duas gravações no **mesmo** banco. Ou entram as duas, ou nenhuma.

## O carteiro

```java src/main/java/cantina/Carteiro.java
package cantina;

import org.springframework.amqp.core.Queue;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.context.annotation.Bean;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.scheduling.annotation.*;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@EnableScheduling
class Carteiro {
    record Carta(long id, String destino, String corpo) { }
    private final JdbcClient banco;
    private final RabbitTemplate rabbit;
    Carteiro(JdbcClient banco, RabbitTemplate rabbit) { this.banco = banco; this.rabbit = rabbit; }

    @Bean
    static Queue saida() { return new Queue("cantina.saida"); }

    @Scheduled(fixedDelay = 300)
    @Transactional
    public void passar() {
        var cartas = banco.sql("""
                select id, destino, corpo from caixa_de_saida
                where enviado is null order by id limit 100
                for update skip locked""").query(Carta.class).list();
        for (var c : cartas) {
            rabbit.invoke(canal -> {
                canal.convertAndSend(c.destino(), (Object) c.corpo(), m -> {
                    m.getMessageProperties().setMessageId("carta-" + c.id());
                    return m;
                });
                canal.waitForConfirmsOrDie(2_000);          // o RabbitMQ confirmou?
                return null;
            });
            banco.sql("update caixa_de_saida set enviado = now() where id = ?").param(c.id()).update();
            System.out.println("> carteiro entregou a carta " + c.id() + ": " + c.corpo());
        }
    }
}
```

O `for update skip locked` deixa dois carteiros trabalharem juntos: cada um pula as cartas que o outro já pegou. O `waitForConfirmsOrDie` espera o RabbitMQ dizer que **guardou**, e precisa de `publisher-confirm-type: simple` na configuração.

Fechamos o 41, tentamos fechar o 41 de novo, e depois o 42:

```text saída
> pedido 41 fechado
> pedido 41 repetido: o banco recusou, e nada foi gravado
> pedido 42 fechado
> carteiro entregou a carta 1: {"pedido":41}
> carteiro entregou a carta 3: {"pedido":42}

 id |     corpo     | enviada 
----+---------------+---------
  1 | {"pedido":41} | t
  3 | {"pedido":42} | t
```

O pedido repetido gravou a carta **antes** de falhar, e mesmo assim ela não está lá: foi desfeita com o resto. O número que faltou na coluna `id` é o rastro dela.

## Pode chegar duas vezes

Se o carteiro cair depois de entregar e antes de marcar, a carta será entregue de novo. É uma escolha: **pelo menos uma vez**. Quem recebe precisa reconhecer repetidas, e para isso serve o `messageId`. É o assunto do próximo artigo.

## Pronto para usar

| Opção | Como funciona |
| --- | --- |
| **Spring Modulith** | Grava os eventos da aplicação em uma tabela e repete os que falharam |
| Debezium | Lê o registro de mudanças do banco, sem carteiro |
| Feito à mão | O deste artigo: poucas linhas, e você entende todas |

Com o Modulith, um `@ApplicationModuleListener` faz o papel do carteiro, e o `publishEvent` comum grava a carta.

- [ ] A carta e o dado estão na mesma transação
- [ ] O carteiro só marca depois da confirmação
- [ ] Cartas enviadas são apagadas depois de alguns dias
- [ ] Há um alerta para carta parada há mais de alguns minutos

> [!nao] E o Kafka?
>
> É igual. Troque o `RabbitTemplate` pelo `KafkaTemplate` e espere o `send(...).get()`.

> [!atencao] Montar o JSON com +
>
> Aqui há só um número. Com um nome no meio, uma aspa quebraria a mensagem. Use o `JsonMapper` do Jackson para transformar um record em texto.
