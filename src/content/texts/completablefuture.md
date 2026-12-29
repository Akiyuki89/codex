> [!definicao]
>
> Um **CompletableFuture** é um valor que ainda vai chegar. Diferente do `Future`, você já diz **o que fazer com ele** quando chegar, sem ficar esperando parado.

> [!analogia] Os bilhetes grudados no pacote
>
> Você encomenda tecido e deixa um bilhete: “quando chegar, **corte**; quando cortar, **costure**; se vier errado, **use o azul**”. Vai fazer outra coisa. O pacote chega, e quem recebe segue os bilhetes, um por um. Você não ficou na porta esperando o carteiro. Cada `then...` é um bilhete grudado no pacote.

```animacao
bilhetes-no-pacote-java
```

## Encadear

```java Encomenda.java
import java.util.concurrent.*;

int preco(String loja) {
    try { Thread.sleep(300); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    return loja.equals("feira") ? 500 : 650;
}

void main() {
    try (var equipe = Executors.newVirtualThreadPerTaskExecutor()) {
        long inicio = System.nanoTime();

        CompletableFuture<Integer> feira = CompletableFuture.supplyAsync(() -> preco("feira"), equipe);
        CompletableFuture<Integer> mercado = CompletableFuture.supplyAsync(() -> preco("mercado"), equipe);

        String resposta = feira
            .thenCombine(mercado, Math::min)
            .thenApply(menor -> "menor preço: " + menor)
            .join();

        IO.println(resposta);
        IO.println("levou menos de meio segundo: " + (System.nanoTime() - inicio < 500_000_000L));
    }
}
```

Rodando com `java Encomenda.java`:

```text saída
menor preço: 500
levou menos de meio segundo: true
```

As duas consultas de 300 ms correram juntas. O `join()` no fim espera a corrente toda.

## Os bilhetes mais usados

| Método | O bilhete diz |
| --- | --- |
| `thenApply(f)` | Transforme o resultado |
| `thenAccept(f)` | Use o resultado e não devolva nada |
| `thenCompose(f)` | Comece **outra** encomenda com este resultado |
| `thenCombine(outro, f)` | Quando os **dois** chegarem, junte |
| `CompletableFuture.allOf(a, b, c)` | Quando **todos** chegarem |
| `CompletableFuture.anyOf(a, b)` | Quando o **primeiro** chegar |

`thenApply` e `thenCompose` se parecem. Se a sua função devolve um valor comum, é `thenApply`. Se devolve outro `CompletableFuture`, é `thenCompose`, senão você acaba com um pacote dentro do outro.

## Quando dá errado

```java Erro.java
import java.util.concurrent.*;

void main() {
    String resposta = CompletableFuture
        .<Integer>supplyAsync(() -> { throw new IllegalStateException("loja fechada"); })
        .thenApply(preco -> "custa " + preco)
        .exceptionally(erro -> "sem preço hoje: " + erro.getCause().getMessage())
        .join();
    IO.println(resposta);
}
```

Rodando com `java Erro.java`:

```text saída
sem preço hoje: loja fechada
```

O erro **pula** todos os `thenApply` até achar um `exceptionally` ou um `handle`. Sem nenhum dos dois, ele aparece no `join()`, embrulhado em `CompletionException`.

Para não esperar para sempre:

```java
feira.completeOnTimeout(0, 2, TimeUnit.SECONDS)   // desiste e usa zero
feira.orTimeout(2, TimeUnit.SECONDS)              // desiste e vira erro
```

## Passe a sua equipe

Sem o segundo argumento, `supplyAsync` usa uma equipe **comum ao programa inteiro**, com cerca de uma thread por núcleo. Ela foi feita para contas. Se você a enche de chamadas de rede, todo mundo espera. Para rede e banco, passe um executor seu, como no primeiro exemplo.

## Ainda vale aprender?

Sim, porque muitas bibliotecas devolvem `CompletableFuture`, inclusive o cliente HTTP do Java. Mas para código **seu**, as threads virtuais deixaram a escrita mais simples:

| | Corrente de `then` | Threads virtuais |
| --- | --- | --- |
| Leitura | De cima para baixo, em pedaços | Linhas comuns |
| Erro | `exceptionally` | `try` e `catch` |
| Depurar | Difícil | Normal |
| Juntar resultados soltos | Muito bom | Bom |

- [ ] Toda corrente tem tratamento de erro
- [ ] Toda espera tem um tempo limite
- [ ] Rede e banco usam um executor próprio

> [!nao] join ou get
>
> Os dois esperam. `get` lança exceções checadas, e `join`, não. Dentro de lambdas, `join` atrapalha menos.

> [!atencao] Corrente de quinze elos
>
> Se ninguém consegue dizer em que elo está o defeito, a corrente passou do ponto. Dê nome aos pedaços, com variáveis ou métodos, ou escreva em sequência com uma thread virtual.
