> [!definicao]
>
> Um **ExecutorService** é uma equipe de threads com uma fila de tarefas. Você entrega o trabalho, e quem estiver livre pega. Um **Future** é o comprovante para buscar o resultado depois.

> [!analogia] A lavanderia
>
> Você deixa a roupa no balcão e recebe um **recibo**. Lá dentro há três máquinas e uma fila de cestos. Você não escolhe a máquina nem fica olhando. Mais tarde, mostra o recibo: se está pronta, leva; se não, espera. E, se a camisa rasgou, é **nessa hora** que você fica sabendo. O executor é a lavanderia. O `Future` é o recibo.

```animacao
lavanderia-java
```

## Entregar e buscar

```java Lavanderia.java
import java.util.concurrent.*;

int lavar(String peca) throws InterruptedException {
    Thread.sleep(300);
    return peca.length();
}

void main() throws Exception {
    try (ExecutorService equipe = Executors.newFixedThreadPool(3)) {
        Future<Integer> camisa = equipe.submit(() -> lavar("camisa"));
        Future<Integer> toalha = equipe.submit(() -> lavar("toalha de mesa"));

        IO.println("deixei as duas, vou ao mercado");

        IO.println("camisa: " + camisa.get());
        IO.println("toalha: " + toalha.get());
    }
}
```

Rodando com `java Lavanderia.java`:

```text saída
deixei as duas, vou ao mercado
camisa: 6
toalha: 14
```

- `newFixedThreadPool(3)`: três máquinas. A quarta tarefa espera na fila
- `submit`: deixa a tarefa e recebe o recibo **na hora**
- `get`: espera se for preciso e devolve o valor
- O `try` fecha a equipe no fim, depois de terminar o que está na fila

Sem fechar, as threads ficam de pé esperando mais trabalho, e o programa **não termina**.

## O erro volta no recibo

```java Rasgou.java
import java.util.concurrent.*;

void main() throws InterruptedException {
    try (var equipe = Executors.newFixedThreadPool(2)) {
        Future<String> camisa = equipe.submit(() -> {
            if (true) throw new IllegalStateException("a camisa rasgou");
            return "limpa";
        });
        try {
            IO.println(camisa.get());
        } catch (ExecutionException e) {
            IO.println("problema: " + e.getCause().getMessage());
        }
    }
}
```

Rodando com `java Rasgou.java`:

```text saída
problema: a camisa rasgou
```

A exceção original vem embrulhada em `ExecutionException`, e `getCause()` a tira de lá. Se você **nunca** chama `get`, o erro some sem deixar rastro. É o defeito mais silencioso do assunto.

## Várias de uma vez

```java
List<Callable<Integer>> tarefas = List.of(() -> lavar("a"), () -> lavar("b"));

for (Future<Integer> pronto : equipe.invokeAll(tarefas)) {
    IO.println(pronto.get());
}
```

`invokeAll` entrega tudo e só volta quando a última acabar. `invokeAny` devolve a **primeira** que der certo e cancela as outras.

## Que equipe escolher

| Criar com | Como é | Para |
| --- | --- | --- |
| `newVirtualThreadPerTaskExecutor()` | Uma thread virtual por tarefa, sem limite | Rede, banco, disco |
| `newFixedThreadPool(n)` | `n` threads, fila à vontade | Contas pesadas, com `n` igual ao número de núcleos |
| `newSingleThreadExecutor()` | Uma só, na ordem | Quando a ordem importa |
| `newScheduledThreadPool(n)` | Com hora marcada | Repetir a cada minuto |

`Runtime.getRuntime().availableProcessors()` diz quantos núcleos há.

## A fila que não acaba

A fila do `newFixedThreadPool` não tem limite. Se chega mais tarefa do que a equipe dá conta, ela cresce até acabar a memória. Em um servidor, prefira uma fila com tamanho e uma decisão para quando encher:

```java
new ThreadPoolExecutor(4, 4, 0, TimeUnit.SECONDS,
    new ArrayBlockingQueue<>(100),
    new ThreadPoolExecutor.CallerRunsPolicy());
```

`CallerRunsPolicy` faz quem está entregando lavar a própria roupa. Isso freia a chegada.

- [ ] Todo executor é fechado
- [ ] Todo `Future` tem o seu `get`, ou alguém trata o erro
- [ ] O tamanho da equipe tem um motivo

> [!nao] Crie um e reaproveite
>
> Montar uma equipe para cada pedido joga fora a vantagem dela. Em um servidor, a equipe nasce com o programa. A exceção é a de threads virtuais, que é barata de criar.

> [!atencao] get logo depois do submit
>
> `equipe.submit(tarefa).get()` entrega e fica esperando no balcão. Uma por vez, com mais trabalho. Entregue **todas** primeiro, depois busque.
