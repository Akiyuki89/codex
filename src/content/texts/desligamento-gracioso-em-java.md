> [!definicao]
>
> **Desligamento gracioso** (*graceful shutdown*) é, ao receber o aviso para fechar, parar de aceitar trabalho novo, terminar o que está em andamento e só então sair.

> [!analogia] Fechar a loja
>
> Às seis, a Lia vira a placa para “fechado” e tranca a porta para **quem chega**. Quem já está na fila é atendido. Ela conta o caixa, apaga o forno e sai. Seis e dez. Compare com a loja vizinha, que às seis em ponto desliga a **luz geral**: gente no escuro com a sacola na mão, o cartão passado e sem o produto. No dia seguinte, ninguém sabe quem pagou.

```animacao
fechar-a-loja-java
```

## O aviso

Quando uma plataforma quer fechar o programa, ela manda um sinal chamado `SIGTERM`: “encerre, por favor”. Se depois de um prazo ele continua ali, vem o `SIGKILL`, que não se recusa.

A JVM recebe o primeiro e roda as despedidas registradas:

```java Despedida.java
void main() throws Exception {
    Runtime.getRuntime().addShutdownHook(new Thread(() -> IO.println("guardando o caixa…")));
    IO.println("aberto");
    Thread.sleep(60_000);
}
```

```text saída
aberto
guardando o caixa…
saiu com 143
```

143 é 128 mais 15, o número do `SIGTERM`. É uma saída normal. O 137 é a outra: morto à força.

## No Spring Boot

Já vem ligado desde a versão 3.4. Um pedido demora três segundos, porque o pagamento é lento. No primeiro segundo, mandamos fechar. Comparamos com o jeito antigo:

```yaml
server.shutdown: immediate      # o jeito antigo
```

```text saída
quem estava dentro: conexão cortada (curl 52)
quem chegou depois: recusado (curl 7)
```

```yaml
server.shutdown: graceful       # o padrão de hoje
spring.lifecycle.timeout-per-shutdown-phase: 30s
```

```text saída
quem estava dentro: pedido 7 pago
quem chegou depois: recusado (curl 7)
```

No primeiro caso, a pessoa foi **cobrada** e recebeu um erro. No segundo, saiu com a resposta. Nos dois, quem chegou depois da placa virada ficou de fora.

Os 30 segundos são o máximo de espera. Quem demorar mais é cortado.

## O que mais precisa terminar

- **Consumidores de fila**: param de buscar e terminam a mensagem na mão. O Spring já faz isso para RabbitMQ e Kafka
- **Tarefas `@Async` e agendadas**: por padrão, podem ser interrompidas. Ligue `spring.task.execution.shutdown.await-termination: true`, e o mesmo para `scheduling`
- **O pool de conexões** fecha **por último**. O Spring cuida dessa ordem

Para o que é seu, use `@PreDestroy`, rápido e sem depender da rede.

## Os prazos precisam combinar

**Cada prazo cabe no de fora**

```fluxo
o pedido mais demorado: 10 s
o Spring espera: 30 s
a plataforma espera: 40 s
depois, à força
```

O Kubernetes espera 30 segundos por padrão (`terminationGracePeriodSeconds`), e o Docker, 10. Se o de fora for menor, o gracioso nunca termina.

## E quando não dá tempo?

Falta energia, a máquina queima, acaba a memória. **Não há aviso**. Um programa correto sobrevive a isso:

- O que é uma coisa só fica em uma [transação](/conceitos/transactional-no-spring)
- Mensagem só é confirmada depois de processada
- Repetir não faz mal ([idempotência](/conceitos/idempotencia-no-spring))

O desligamento gracioso torna os erros **raros**. Quem garante os dados é isso aí.

- [ ] O processo Java recebe o `SIGTERM` (veja o `ENTRYPOINT`)
- [ ] O prazo de fora é maior que o de dentro
- [ ] Filas e tarefas também esperam
- [ ] Testei com um pedido no meio

> [!nao] `System.exit` também passa por aqui
>
> Ele roda as mesmas despedidas. Já `Runtime.halt` e o `SIGKILL`, não.

> [!atencao] Despedida demorada
>
> Mandar um relatório por e-mail no `@PreDestroy` é apostar contra o relógio. Se demorar, vem a força, e nem o resto termina.
