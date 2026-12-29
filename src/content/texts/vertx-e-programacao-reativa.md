> [!definicao]
>
> O **Vert.x** é um conjunto de bibliotecas para programas que lidam com muitas conexões ao mesmo tempo. Poucas threads rodam um **laço de eventos** (*event loop*): pegam um acontecimento, reagem depressa e vão ao próximo.

> [!analogia] O carteiro que não espera
>
> O carteiro tem trezentas casas. Ele toca, entrega e **anda**. Se ninguém atende, deixa um aviso e segue; a pessoa busca depois. Assim, um só dá conta do bairro. Um dia, uma senhora o convida para um café “rapidinho”. Foram vinte minutos. As outras 280 casas ficaram sem carta, e ninguém nelas entende por quê.

```animacao
carteiro-que-nao-espera-java
```

## Um servidor

```java src/Cantina.java
import io.vertx.core.*;
import io.vertx.ext.web.Router;
import java.util.concurrent.TimeUnit;

public class Cantina extends VerticleBase {
    @Override
    public Future<?> start() {
        var rotas = Router.router(vertx);

        rotas.get("/cardapio").handler(c -> c.response().end("bolo, suco"));

        rotas.get("/bom").handler(c ->
            vertx.timer(1000).onSuccess(x -> c.response().end("pronto")));   // “me chame daqui a 1 s”

        rotas.get("/ruim").handler(c -> {
            esperarParado(1000);                                             // segura a thread
            c.response().end("pronto");
        });

        return vertx.createHttpServer().requestHandler(rotas).listen(8080);
    }

    static void esperarParado(int ms) {
        try { Thread.sleep(ms); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }

    public static void main(String[] args) {
        var vertx = Vertx.vertx(new VertxOptions()
            .setMaxEventLoopExecuteTimeUnit(TimeUnit.MILLISECONDS)
            .setMaxEventLoopExecuteTime(500)             // avise acima de meio segundo
            .setBlockedThreadCheckInterval(200));
        vertx.deployVerticle(new Cantina()).onSuccess(id -> System.out.println("aberto"));
    }
}
```

O **verticle** é a unidade do Vert.x: um pedaço do programa que mora em **uma** thread do laço. Nada nele roda ao mesmo tempo que outra parte dele. Por isso, não precisa de trava.

`Future` é a promessa de uma resposta. `onSuccess` diz o que fazer quando ela chegar.

## A regra única

Vinte pessoas ao mesmo tempo, em cada endereço. Os dois demoram um segundo:

```text saída
/bom: as vinte em 1025 ms; o cardápio, no meio, levou 8 ms
/ruim: as vinte em 20045 ms; o cardápio, no meio, levou 19831 ms
```

No `/bom`, a thread anotou “me chame depois” vinte vezes e continuou livre. No `/ruim`, ela tomou café em cada casa. E o pior é a última conta: o **cardápio**, que não tem nada com isso, ficou esperando junto.

O Vert.x vigia e reclama no log. Por padrão, só acima de dois segundos; aqui, pedimos meio:

```text saída
Thread vert.x-eventloop-thread-0 has been blocked for 521 ms, time limit is 500 ms
avisos: 60
```

Bloqueia a thread: JDBC, ler arquivo do jeito comum, `Thread.sleep`, uma conta pesada, um `synchronized` disputado.

## O que fazer com o que bloqueia

```java
vertx.executeBlocking(() -> relatorioPesado())          // vai para outro grupo de threads
     .onSuccess(r -> c.response().end(r));
```

Ou use os clientes próprios, que não bloqueiam: há para PostgreSQL, MySQL, Redis, HTTP e Kafka.

E há um meio-termo moderno: publicar o verticle em **threads virtuais**. Aí você escreve `await(...)` e o código volta a ler de cima para baixo, sem recados.

```java
vertx.deployVerticle(new Cantina(), new DeploymentOptions().setThreadingModel(ThreadingModel.VIRTUAL_THREAD));
```

## Ainda faz sentido?

Antes do Java 21, laços de eventos eram **o** jeito de atender dezenas de milhares de conexões. Hoje, as [threads virtuais](/conceitos/threads-virtuais) fazem isso com código comum. Sobra para o Vert.x:

- Conexões que ficam abertas e trocam mensagens curtas: chat, jogos, aparelhos
- Portões e intermediários, que só repassam dados
- **Fluxo contínuo**, em que quem recebe precisa dizer “mais devagar”
- A base de outras ferramentas. O Quarkus usa o Vert.x por baixo

Para uma API que consulta um banco e responde, comece pelo simples.

- [ ] Sei o que bloqueia no meu código
- [ ] O aviso de thread bloqueada vira alerta
- [ ] Cada `Future` tem o que fazer quando **falha**
- [ ] Comparei com threads virtuais antes de escolher

> [!nao] Reativo
>
> É a palavra para esse estilo: reagir a acontecimentos, sem esperar parado. O [WebFlux](/conceitos/webflux) é a versão do Spring, e a regra é a mesma.

> [!atencao] O erro que some
>
> Sem um `onFailure`, a falha fica na promessa, ninguém a lê e a pessoa espera para sempre. Trate as duas pontas, ou use uma rota de erro para todas.
