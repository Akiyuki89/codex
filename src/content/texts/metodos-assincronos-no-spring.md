> [!definicao]
>
> Um método com **@Async** é executado em **outra thread**. Quem chamou recebe o controle de volta na hora, sem esperar o fim.

> [!analogia] O sapateiro
>
> Você deixa o sapato no balcão e **vai embora**. Não fica sentado olhando o conserto. Ele dá um papelzinho com um número, e você volta na quinta. É ótimo, com duas condições. Você precisa do papelzinho, ou nunca vai saber se ficou pronto. E se a sapataria pegar fogo na quarta, o sapato **já era**.

```animacao
sapateiro-java
```

## Sem esperar

```java src/main/java/cantina/Avisos.java
package cantina;

import java.util.concurrent.CompletableFuture;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
class Avisos {

    @Async
    public void mandarEmail(String quem) throws InterruptedException {
        Thread.sleep(300);
        System.out.println("> e-mail para " + quem);
    }

    @Async
    public CompletableFuture<Integer> somarPontos(String quem) throws InterruptedException {
        Thread.sleep(300);
        return CompletableFuture.completedFuture(120);       // o papelzinho
    }

    @Async
    public void quebrar() { throw new IllegalStateException("servidor de e-mail fora"); }
}
```

```java src/main/java/cantina/AoAbrir.java
package cantina;

import org.springframework.boot.CommandLineRunner;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.stereotype.Component;

@Component
@EnableAsync
class AoAbrir implements CommandLineRunner {
    private final Avisos avisos;
    AoAbrir(Avisos avisos) { this.avisos = avisos; }

    public void run(String... args) throws Exception {
        avisos.mandarEmail("Bia");
        System.out.println("> já voltei");
        var pontos = avisos.somarPontos("Bia");
        System.out.println("> pontos: " + pontos.get());
        avisos.quebrar();
        System.out.println("> nem percebi o erro");
    }
}
```

Rodando com `java src/main/java/cantina/AoAbrir.java`:

```text saída
> já voltei
> e-mail para Bia
> pontos: 120
> nem percebi o erro
  Unexpected exception occurred invoking async method: public void cantina.Avisos.quebrar()
```

O `quebrar` lançou uma exceção, e quem chamou **seguiu em frente**. Com retorno `void`, o erro só aparece no log. Com `CompletableFuture`, ele volta para você quando chamar o `get`.

## O que não vai junto

A outra thread não herda quase nada:

| Coisa | Vai junto? |
| --- | --- |
| Transação aberta | **Não** |
| Usuário logado | **Não**, por padrão |
| Código de rastreio do log | Só com configuração |
| Parâmetros do método | Sim |

O engano mais comum: gravar um pedido e chamar um `@Async` com o `id`, **dentro** da transação. A outra thread busca o pedido antes do `commit`, e ele “não existe”. Chame depois de confirmar, com um [evento](/conceitos/eventos-no-spring) do tipo `@TransactionalEventListener`.

## Quantas ao mesmo tempo

```yaml
spring:
  task:
    execution:
      pool:
        core-size: 8
        max-size: 8
        queue-capacity: 100
```

O padrão do Boot são 8 threads, com uma fila **sem fim**. Se o servidor de e-mail travar, a fila cresce até faltar memória. Ponha um limite. Com `spring.threads.virtual.enabled=true`, cada tarefa ganha uma thread virtual, e aí quem limita é o `@ConcurrencyLimit`.

## Quando não usar

O trabalho que está na fila mora na **memória**. Um deploy no meio da tarde fecha o programa, e os e-mails que esperavam nunca saem.

| O que é | Use |
| --- | --- |
| Pode se perder: estatística, aquecer cache | `@Async` |
| Não pode se perder: nota fiscal, cobrança | Uma [fila](/conceitos/rabbitmq-com-spring), ou o [outbox](/conceitos/outbox-no-spring) |
| Precisa do resultado agora | `CompletableFuture`, e espere |

Para perder menos, peça ao Boot que espere ao fechar: `spring.task.execution.shutdown.await-termination=true`, com um prazo.

- [ ] O que está em `@Async` pode se perder
- [ ] A fila tem tamanho máximo
- [ ] Os erros chegam a algum lugar que alguém olha
- [ ] Nada depende da transação de quem chamou

> [!nao] O nome da thread
>
> Nos logs, as threads do `@Async` se chamam `task-1`, `task-2`. Dê um prefixo com `spring.task.execution.thread-name-prefix`, e a leitura fica mais fácil.

> [!atencao] @Async para ficar mais rápido
>
> Se a tela precisa do resultado, jogar o trabalho para outra thread e esperar não economiza nada. Só ajuda quando há **dois** trabalhos que podem andar juntos.
