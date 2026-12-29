> [!definicao]
>
> **Interromper** uma thread é levantar uma bandeira: “por favor, pare”. O Java não corta ninguém no meio. A tarefa vê a bandeira e decide parar **em um ponto seguro**.

> [!analogia] Um toque no ombro
>
> O Rui está lavando pratos, de fone. Você não arranca o prato da mão dele. Dá um **toque no ombro**: “pode parar”. Se ele está de braços cruzados esperando a água esquentar, percebe **na hora**. Se está concentrado esfregando, só percebe quando **olha para trás**. E um Rui mal-educado sente o toque, finge que não viu e continua. É esse que segura a cantina aberta a noite toda.

```animacao
toque-no-ombro-java
```

## Quem está esperando

```java Espera.java
void main() throws InterruptedException {
    var rui = Thread.ofPlatform().name("rui").start(() -> {
        try {
            IO.println("esperando a água esquentar");
            Thread.sleep(60_000);
            IO.println("nunca chega aqui");
        } catch (InterruptedException e) {
            IO.println("senti o toque, guardando a louça");
        }
    });

    Thread.sleep(200);
    rui.interrupt();
    rui.join();
    IO.println("cozinha fechada");
}
```

Rodando com `java Espera.java`:

```text saída
esperando a água esquentar
senti o toque, guardando a louça
cozinha fechada
```

`sleep`, `join`, `take`, `acquire` e outros que esperam lançam `InterruptedException` assim que a bandeira sobe.

## Quem está calculando

Um laço de contas não espera nada, então precisa **olhar**:

```java Conta.java
void main() throws InterruptedException {
    var conta = Thread.ofPlatform().start(() -> {
        long voltas = 0;
        while (!Thread.currentThread().isInterrupted()) {
            voltas++;
        }
        IO.println("parei no fim de uma volta: " + (voltas > 0));
    });

    Thread.sleep(200);
    conta.interrupt();
    conta.join();
}
```

Rodando com `java Conta.java`:

```text saída
parei no fim de uma volta: true
```

Escolha o ponto de olhar: entre um item e outro, e não no meio da gravação de um.

## O que fazer com a InterruptedException

Quando ela é lançada, a bandeira **baixa**. Se você não fizer nada, o pedido se perde. Só há duas respostas boas:

```java
// 1. Deixar passar: a melhor, quando dá
void lavar() throws InterruptedException { Thread.sleep(100); }

// 2. Se não pode declarar, levantar a bandeira de novo e sair
try {
    Thread.sleep(100);
} catch (InterruptedException e) {
    Thread.currentThread().interrupt();
    return;
}
```

E a ruim, que está em metade da internet:

```java
catch (InterruptedException e) { }   // fingiu que não viu
```

## Toda espera tem limite

Um serviço que não responde pode segurar o seu programa para sempre. Quase tudo que espera tem uma versão com tempo:

| Sem limite | Com limite |
| --- | --- |
| `futuro.get()` | `futuro.get(2, TimeUnit.SECONDS)` |
| `fila.take()` | `fila.poll(2, TimeUnit.SECONDS)` |
| `trava.lock()` | `trava.tryLock(2, TimeUnit.SECONDS)` |
| `thread.join()` | `thread.join(Duration.ofSeconds(2))` |
| Chamada HTTP | `connectTimeout` e `timeout` no pedido |

Só que desistir de **esperar** não faz a tarefa parar:

```java Limite.java
import java.util.concurrent.*;

void main() throws Exception {
    try (var equipe = Executors.newVirtualThreadPerTaskExecutor()) {
        Future<String> loja = equipe.submit(() -> {
            try {
                Thread.sleep(10_000);
                return "650";
            } catch (InterruptedException e) {
                IO.println("loja: parei de procurar");
                throw e;
            }
        });
        try {
            IO.println(loja.get(300, TimeUnit.MILLISECONDS));
        } catch (TimeoutException e) {
            IO.println("demorou demais, sigo sem o preço");
            loja.cancel(true);
        }
    }
}
```

Rodando com `java Limite.java`:

```text saída
demorou demais, sigo sem o preço
loja: parei de procurar
```

O `cancel(true)` dá o toque no ombro. Sem ele, o `try` esperaria os dez segundos.

## Encerrar o programa com calma

Quando o servidor manda o programa fechar, dê tempo para terminar o que está na mão:

```java
equipe.shutdown();                                   // não aceita mais nada
if (!equipe.awaitTermination(20, TimeUnit.SECONDS)) {
    equipe.shutdownNow();                            // interrompe quem sobrou
}
```

- [ ] Nenhum `catch (InterruptedException e)` vazio
- [ ] Laços longos olham a bandeira
- [ ] Toda chamada para fora tem um limite
- [ ] Ao desistir, cancelo a tarefa

> [!nao] Escolher o limite
>
> Olhe quanto a chamada costuma levar e dê uma folga. Se quem chama você desiste em 3 segundos, não adianta esperar 10 pelo fornecedor.

> [!atencao] Tentar de novo sem parar
>
> Passou do tempo e o código repete na hora, mil clientes juntos. O serviço que estava lento cai de vez. Repita poucas vezes, com um intervalo que cresce e um pouco de sorteio.
