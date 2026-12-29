> [!definicao]
>
> O **Kafka** guarda mensagens em **tópicos**, na ordem em que chegam, por dias ou para sempre. Quem lê **não apaga**: só anota até onde leu. No Spring, você usa o `KafkaTemplate` e o **@KafkaListener**.

> [!analogia] O diário de bordo do navio
>
> Tudo o que acontece vai para o diário, uma linha embaixo da outra. Ninguém arranca páginas. O capitão lê toda manhã, e o **marcador** dele está na página 40. O cozinheiro só lê sobre comida, e está na 12. Um não atrapalha o outro. Chegou um marinheiro novo? Ele começa da página **1** e fica sabendo de tudo. Em uma fila comum, as notícias velhas já teriam ido embora.

```animacao
diario-de-bordo-java
```

## Escrever e ler

```java src/main/java/cantina/Diario.java
package cantina;

import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.*;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.config.TopicBuilder;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

record Venda(String mesa, String produto) { }

@Configuration
class Topicos {
    @Bean
    NewTopic vendas() { return TopicBuilder.name("cantina-vendas").partitions(3).replicas(1).build(); }
}

@Component
class Caixa implements CommandLineRunner {
    private final KafkaTemplate<String, Venda> kafka;
    Caixa(KafkaTemplate<String, Venda> kafka) { this.kafka = kafka; }

    public void run(String... args) throws Exception {
        for (String p : new String[] {"café", "bolo", "conta"}) {
            for (String mesa : new String[] {"mesa-1", "mesa-2"}) {
                var ficha = kafka.send("cantina-vendas", mesa, new Venda(mesa, p)).get().getRecordMetadata();
                System.out.println("> " + mesa + " " + p + " -> partição " + ficha.partition() + ", linha " + ficha.offset());
            }
        }
    }
}

@Component
class Leitores {
    @KafkaListener(topics = "cantina-vendas", groupId = "estoque")
    void estoque(Venda v) { System.out.println("> estoque leu " + v.mesa() + " " + v.produto()); }

    @KafkaListener(topics = "cantina-vendas", groupId = "relatorio")
    void relatorio(Venda v) { System.out.println("> relatório leu " + v.mesa() + " " + v.produto()); }
}
```

```yaml src/main/resources/application.yml
spring:
  kafka:
    bootstrap-servers: localhost:9092
    producer:
      value-serializer: org.springframework.kafka.support.serializer.JacksonJsonSerializer
    consumer:
      auto-offset-reset: earliest
      value-deserializer: org.springframework.kafka.support.serializer.JacksonJsonDeserializer
      properties:
        spring.json.trusted.packages: cantina
```

O `trusted.packages` diz de quais pacotes ele aceita criar objetos. Nunca ponha `*`: a mensagem diria ao seu programa qual classe montar.

```text saída
> mesa-1 café -> partição 2, linha 0
> mesa-2 café -> partição 1, linha 0
> mesa-1 bolo -> partição 2, linha 1
> mesa-2 bolo -> partição 1, linha 1
> mesa-1 conta -> partição 2, linha 2
> mesa-2 conta -> partição 1, linha 2

estoque leu 6
relatório leu 6

> estoque leu mesa-1 café
> estoque leu mesa-1 bolo
> estoque leu mesa-1 conta
```

Os dois leram **tudo**. São dois grupos, dois marcadores.

## A chave e a ordem

O tópico é dividido em **partições**, que são como três diários lado a lado. O segundo parâmetro do `send`, a **chave**, decide em qual escrever. A mesma chave cai sempre na mesma.

Olhe a mesa 1: todas as linhas dela estão em uma partição só, e saíram em ordem: café, bolo, conta. **Entre** mesas diferentes, a ordem não é garantida. Escolha como chave aquilo que precisa ficar em ordem: o pedido, a conta, o cliente.

## Quantos leitores

Dentro de um grupo, cada partição tem **um** leitor. Com 3 partições, o quarto programa aberto fica parado. Aumentar as partições depois é possível, mas muda onde cada chave cai. Comece com um pouco de folga.

## Kafka ou RabbitMQ?

| | RabbitMQ | Kafka |
| --- | --- | --- |
| Pense em | Lista de **tarefas** | **Histórico** do que aconteceu |
| Depois de lida | Some | Fica |
| Ler de novo desde o começo | Não | **Sim** |
| Repetir só uma que falhou | **Fácil** | Trabalhoso |
| Volume | Alto | **Enorme** |
| Cuidar dele | Mais simples | Mais trabalho |

Mandar e-mails e gerar notas são tarefas: RabbitMQ. Vendas que o estoque, o relatório e o time de dados querem ler são história: Kafka.

- [ ] A chave é o que precisa ficar em ordem
- [ ] Cada finalidade tem o seu `groupId`
- [ ] O leitor aguenta a mesma mensagem duas vezes
- [ ] Acompanho o **atraso** de cada grupo (*lag*)
- [ ] O formato da mensagem é combinado, e só cresce

> [!nao] Share groups
>
> Desde o Kafka 4.2, há um tipo de grupo em que vários leitores dividem a mesma partição, com confirmação por mensagem, como em uma fila. É útil quando a ordem não importa.

> [!atencao] Trabalho lento no leitor
>
> Se o seu método demora mais que o `max.poll.interval.ms`, de 5 minutos, o Kafka acha que você morreu, entrega as mensagens a outro, e o trabalho sai **em dobro**. Leia menos de cada vez, com `max-poll-records`.
