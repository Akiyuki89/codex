> [!definicao]
>
> O **RabbitMQ** é um programa que guarda mensagens em **filas**. Um lado publica, e o outro, chamado de **consumidor**, retira e trabalha. O Spring conversa com ele pelo `RabbitTemplate` e pelo **@RabbitListener**.

> [!analogia] As comandas no varal
>
> O garçom prende a comanda no varal e volta para o salão. Ele **não espera** o prato. O cozinheiro puxa a próxima quando termina a anterior. Encheu o restaurante? O varal enche, e ninguém se perde. O cozinheiro saiu cinco minutos? As comandas continuam lá. E ele só amassa o papel **depois** que o prato saiu: se passar mal no meio, outro vê a comanda e faz.

```animacao
comandas-no-varal-java
```

## Montar o varal

```java src/main/java/cantina/Filas.java
package cantina;

import org.springframework.amqp.core.*;
import org.springframework.amqp.support.converter.*;
import org.springframework.context.annotation.*;

@Configuration
class Filas {
    static final String COZINHA = "cantina.cozinha";

    @Bean
    Queue cozinha() { return QueueBuilder.durable(COZINHA).quorum().build(); }

    @Bean
    MessageConverter emJson() { return new JacksonJsonMessageConverter(); }
}
```

O Spring cria a fila ao conectar, se ela não existir. `durable` e `quorum` fazem as mensagens sobreviverem a uma queda. O conversor transforma o record em JSON.

## Quem pede e quem faz

```java src/main/java/cantina/Balcao.java
package cantina;

import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

record Comanda(int mesa, String prato) { }

@Component
class Balcao implements CommandLineRunner {
    private final RabbitTemplate rabbit;
    Balcao(RabbitTemplate rabbit) { this.rabbit = rabbit; }

    public void run(String... args) {
        for (int mesa = 1; mesa <= 3; mesa++) {
            rabbit.convertAndSend(Filas.COZINHA, new Comanda(mesa, "sopa"));
        }
        System.out.println("> garçom: três comandas penduradas");
    }
}

@Component
class Cozinheiro {
    @RabbitListener(queues = Filas.COZINHA)
    void preparar(Comanda c) throws InterruptedException {
        Thread.sleep(200);
        System.out.println("> cozinha: " + c.prato() + " da mesa " + c.mesa());
    }
}
```

```yaml src/main/resources/application.yml
spring:
  rabbitmq:
    host: localhost
    username: guest
    password: guest
    listener:
      simple:
        prefetch: 10
```

O usuário `guest` só entra a partir da própria máquina. Em produção, crie outro.

```text saída
> garçom: três comandas penduradas
> cozinha: sopa da mesa 1
> cozinha: sopa da mesa 2
> cozinha: sopa da mesa 3
```

O garçom terminou **antes** da primeira sopa.

## Quando a comanda sai do varal

O Spring avisa o RabbitMQ que terminou (*ack*) quando o método **acaba sem erro**. Se o programa cair no meio, a mensagem volta para a fila, e outro a pega.

Se o método lançar uma exceção, a mensagem também volta. E é pega de novo. E falha de novo, **sem parar**, a mil vezes por minuto. O artigo sobre [fila de erros](/conceitos/filas-de-erro-no-spring) ensina a evitar isso.

O `prefetch` diz quantas comandas cada cozinheiro pode ter **na mão**. O padrão do Spring é 250, demais para trabalhos lentos: um cozinheiro seguraria tudo, e o colega ficaria parado.

## Mais cozinheiros

```yaml
spring.rabbitmq.listener.simple:
  concurrency: 4
  max-concurrency: 8
```

Ou abra o programa em mais servidores. A fila reparte o trabalho sozinha. O preço: com vários, a **ordem** não é garantida.

## Um aviso para vários

Para que a cozinha **e** o caixa recebam a mesma notícia, publique em uma *exchange*, e não na fila. Cada um tem a sua fila ligada a ela, e recebe uma cópia. O módulo de RabbitMQ do CODEX explica [cada tipo](/conceitos/pub-sub-no-rabbitmq).

- [ ] A fila é durável
- [ ] O consumidor aguenta receber a mesma mensagem duas vezes
- [ ] Mensagem que falha sempre vai para uma fila de erros
- [ ] Há um alerta para fila crescendo
- [ ] A mensagem leva só o necessário, sem objetos do banco

> [!nao] Rodar na sua máquina
>
> `docker run --rm -p 5672:5672 -p 15672:15672 rabbitmq:4-management` abre o RabbitMQ e um painel no navegador, na porta 15672.

> [!atencao] Publicar dentro da transação
>
> Se você publica e a transação do banco é desfeita, a cozinha prepara um pedido que não existe. Veja o [outbox](/conceitos/outbox-no-spring).
