> [!definicao]
>
> Atender um pedido é, quase sempre, **esperar**: o banco, outra API, um arquivo. No modelo **bloqueante**, uma thread fica parada nessa espera. No **reativo**, ninguém para: você diz o que fazer **quando** a resposta chegar. Com **threads virtuais**, você escreve como no primeiro e paga como no segundo.

> [!analogia] A praça de alimentação
>
> **Um:** você pede e fica **em pé no balcão** até sair. Com vinte lugares no balcão, o vigésimo primeiro não consegue nem pedir. **Dois:** você recebe um **aparelhinho que vibra** e vai se sentar. Ninguém trava o balcão. Só que agora tudo gira em volta do aparelhinho: onde está, de quem é, o que fazer quando vibrar. **Três:** o balcão ficou **enorme**. Você volta a esperar em pé, sem aparelho nenhum, e cabe todo mundo.

```animacao
praca-de-alimentacao-java
```

## Os três, medidos

Mil pedidos chegam juntos. Cada um espera 200 milésimos, como uma consulta ao banco:

```java Praca.java
import java.util.concurrent.*;

void esperar() {
    try { Thread.sleep(200); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
}

long medir(Runnable tudo) {
    long inicio = System.nanoTime();
    tudo.run();
    return (System.nanoTime() - inicio) / 1_000_000;
}

void comEquipe(ExecutorService equipe) {
    try (equipe) { for (int i = 0; i < 1000; i++) equipe.submit(this::esperar); }
}

void reativo() {
    var depois = CompletableFuture.delayedExecutor(200, TimeUnit.MILLISECONDS);
    var todos = new CompletableFuture<?>[1000];
    for (int i = 0; i < 1000; i++) todos[i] = CompletableFuture.runAsync(() -> { }, depois);
    CompletableFuture.allOf(todos).join();
}

void main() {
    comEquipe(Executors.newVirtualThreadPerTaskExecutor());   // aquecer
    IO.println("bloqueante, 100 threads: " + medir(() -> comEquipe(Executors.newFixedThreadPool(100))) + " ms");
    IO.println("reativo:                 " + medir(this::reativo) + " ms");
    IO.println("threads virtuais:        " + medir(() -> comEquipe(Executors.newVirtualThreadPerTaskExecutor())) + " ms");
}
```

Rodando com `java Praca.java`:

```text saída
bloqueante, 100 threads: 2017 ms
reativo:                 203 ms
threads virtuais:        203 ms
```

No primeiro, cabem cem por vez, e há dez rodadas de espera. Nos outros dois, todos esperam **juntos**.

## O preço está no código

Buscar o cliente, depois os pedidos dele, e tratar a falha. Bloqueante, ou com threads virtuais:

```java
Cliente cliente = clientes.buscar(id);
if (cliente == null) return Resposta.naoAchei();
List<Pedido> pedidos = loja.pedidosDe(cliente);
return Resposta.ok(cliente, pedidos);
```

Reativo, com o Reactor, a biblioteca do Spring WebFlux:

```java
return clientes.buscar(id)
    .flatMap(cliente -> loja.pedidosDe(cliente)
        .collectList()
        .map(pedidos -> Resposta.ok(cliente, pedidos)))
    .switchIfEmpty(Mono.just(Resposta.naoAchei()));
```

Os dois fazem o mesmo. No segundo, o `if` virou um operador, o rastro de erro fica difícil de ler, e **tudo** em volta precisa ser reativo também: uma chamada bloqueante no meio trava o sistema inteiro.

## Lado a lado

| | Bloqueante | Reativo | Threads virtuais |
| --- | --- | --- | --- |
| Ler o código | Fácil | Difícil no começo | Fácil |
| Depurar | Fácil | Difícil | Fácil |
| Milhares esperando | Não | Sim | Sim |
| Bibliotecas comuns, como JDBC | Sim | Precisa de outras | Sim |
| Controlar a pressa de quem envia | Não | **Sim** | Com semáforos |

## Quando o reativo ainda é a escolha

- **Fluxos sem fim**: cotações, posições no mapa, eventos chegando sempre
- **Contrapressão**: quem recebe diz “mais devagar”, e quem envia obedece. Está pronto na biblioteca
- O sistema **já é** reativo e funciona

Para uma API comum, que busca no banco e responde, use Spring MVC com threads virtuais. É a recomendação que mais simplifica a vida hoje.

## O que nenhum deles resolve

Se o banco aguenta vinte consultas por vez, mil pedidos vão esperar pelos mesmos vinte lugares. Mudar o modelo mudou **onde** é a fila. Vale conferir o tamanho do pool, os índices e o que dá para guardar em cache.

- [ ] Medi quanto tempo é espera e quanto é cálculo
- [ ] Sei qual recurso é o mais escasso
- [ ] Não misturei chamada bloqueante em código reativo

> [!nao] No Spring
>
> `spring.threads.virtual.enabled=true` faz cada pedido ser atendido por uma thread virtual. O seu código não muda.

> [!atencao] Reativo “para ficar rápido”
>
> Um pedido sozinho leva o mesmo tempo nos três. O ganho aparece só com **muita gente ao mesmo tempo**. Com cem usuários, você teria apenas a parte difícil.
