> [!definicao]
>
> Uma **tarefa agendada** é um método que o próprio programa chama em horários marcados. No Spring, isso se faz com **@Scheduled**, por intervalo ou por uma expressão **cron**.

> [!analogia] O despertador da casa
>
> Ele toca às seis. Você não precisa lembrar. Mas há **dois** despertadores na casa, no seu quarto e no do seu irmão, e os dois foram programados para “dar comida ao cachorro às seis”. O cachorro come duas vezes, todo dia, e engorda sem ninguém entender. Ou vocês combinam quem dá, ou deixam um **bilhete na tigela**: “já comeu hoje”.

```animacao
despertador-da-casa-java
```

## A etiqueta

```java src/main/java/cantina/Tarefas.java
package cantina;

import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.scheduling.annotation.*;
import org.springframework.stereotype.Component;

@Component
@EnableScheduling
class Tarefas {
    private final AtomicInteger vezes = new AtomicInteger();

    @Scheduled(fixedDelay = 200)
    void olharAFila() {
        int n = vezes.incrementAndGet();
        if (n > 4) return;
        System.out.println("> volta " + n + " em " + Thread.currentThread().getName());
        if (n == 2) throw new IllegalStateException("a impressora travou");
    }

    @Scheduled(cron = "0 0 6 * * MON-FRI", zone = "America/Sao_Paulo")
    void abrirOCaixa() { System.out.println("> bom dia"); }
}
```

Rodando com `java src/main/java/cantina/Tarefas.java`:

```text saída
> volta 1 em scheduling-1
> volta 2 em scheduling-1
  Unexpected error occurred in scheduled task
> volta 3 em scheduling-1
> volta 4 em scheduling-1
```

Na volta 2, houve um erro. Ele foi para o log, e a volta 3 aconteceu **mesmo assim**.

Sem o `@EnableScheduling`, em qualquer classe de configuração, nada roda, e não há aviso.

## Três jeitos de marcar

| Jeito | Quer dizer |
| --- | --- |
| `fixedDelay = 5000` | 5 segundos **depois que terminar** |
| `fixedRate = 5000` | A cada 5 segundos, contados do **início** |
| `cron = "0 0 6 * * MON-FRI"` | Às 6h, de segunda a sexta |

Na dúvida, `fixedDelay`: se uma volta demorar, a próxima espera.

O cron do Spring tem **seis** campos: segundo, minuto, hora, dia, mês, dia da semana. O do Linux tem cinco. Copiar de um para o outro muda tudo de lugar.

Escreva o `zone` sempre. O servidor costuma estar em UTC, e o seu “seis da manhã” sairia às três.

## Dois servidores

O programa roda em dois servidores, para não cair. A tarefa de cobrar as mensalidades, marcada para a meia-noite, roda **nos dois**.

A saída mais usada é a biblioteca **ShedLock**: um bilhete no banco, com o nome da tarefa e até quando ela está reservada.

```java
@Scheduled(cron = "0 0 0 1 * *", zone = "America/Sao_Paulo")
@SchedulerLock(name = "mensalidades", lockAtMostFor = "30m", lockAtLeastFor = "1m")
void cobrarMensalidades() { ... }
```

Quem grava o bilhete primeiro, roda. O outro desiste. O `lockAtMostFor` solta o bilhete se o servidor cair no meio.

Outra saída é tirar o relógio de dentro do programa: o Kubernetes tem o **CronJob**, que abre um contêiner, roda a tarefa e fecha.

## Uma tarefa que pode repetir

O servidor cai às 00h03, com metade das cobranças feitas. O que acontece quando ele volta? Escreva a tarefa para **continuar**, e não para recomeçar:

```sql
select id from mensalidade where mes = '2027-01' and cobrada = false
```

Quem já foi cobrado não aparece na lista. Rodar duas vezes não faz mal. É a mesma [idempotência](/conceitos/idempotencia-no-spring) das APIs.

- [ ] O fuso está escrito
- [ ] Sei o que acontece com dois servidores
- [ ] Rodar duas vezes não estraga nada
- [ ] Um alerta avisa quando a tarefa **não** rodou
- [ ] Tarefa longa tem limite de tempo

> [!nao] Quantas ao mesmo tempo
>
> Por padrão, há **uma** thread para todas as tarefas. Uma lenta atrasa as outras. Aumente com `spring.task.scheduling.pool.size`, ou ligue as threads virtuais.

> [!atencao] Ninguém sabe que parou
>
> Uma tarefa que falha todo dia às três da manhã pode passar meses sem ser notada. Grave a hora da **última vez que deu certo** e avise quando ela ficar velha.
