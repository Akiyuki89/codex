> [!definicao]
>
> Uma operação **atômica** acontece inteira ou não acontece. Ninguém a vê pela metade. As classes `AtomicInteger`, `AtomicLong` e `AtomicReference` oferecem isso para um valor só.

> [!analogia] A catraca do ônibus
>
> Quando você passa na catraca, ela gira e o número sobe **no mesmo movimento**. Não há um cobrador que lê o número, faz a conta e escreve de volta. Duas pessoas não passam no mesmo giro. O `AtomicInteger` é a catraca. O `pontos++` comum é o cobrador com papel e lápis.

```animacao
catraca-java
```

## O placar, agora certo

```java Catraca.java
import java.util.concurrent.atomic.AtomicInteger;

void main() throws InterruptedException {
    var pontos = new AtomicInteger();
    Runnable jogar = () -> { for (int i = 0; i < 100_000; i++) pontos.incrementAndGet(); };

    var bia = Thread.ofPlatform().start(jogar);
    var rui = Thread.ofPlatform().start(jogar);
    bia.join();
    rui.join();

    IO.println(pontos.get());
}
```

Rodando com `java Catraca.java`:

```text saída
200000
```

Nenhum ponto perdido, e sem `synchronized`.

## Os métodos

| Método | Faz | Devolve |
| --- | --- | --- |
| `get()` / `set(v)` | Lê / grava | |
| `incrementAndGet()` | Soma 1 | O valor **novo** |
| `getAndIncrement()` | Soma 1 | O valor **antigo** |
| `addAndGet(5)` | Soma 5 | O novo |
| `updateAndGet(x -> x * 2)` | Aplica uma função | O novo |
| `compareAndSet(a, b)` | Troca `a` por `b`, se ainda for `a` | `true` se trocou |

## Como funciona sem trava

O segredo é o `compareAndSet`: “se o valor **ainda** é 7, ponha 8”. O processador faz isso em um passo. Se alguém mudou no meio, ele devolve `false`, e você tenta de novo com o valor atual.

Dá para usar isso em regras suas. Vender o último bolo uma vez só:

```java Estoque.java
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicInteger;

final AtomicInteger estoque = new AtomicInteger(3);

boolean vender() {
    while (true) {
        int atual = estoque.get();
        if (atual == 0) return false;
        if (estoque.compareAndSet(atual, atual - 1)) return true;
    }
}

void main() {
    var vendidos = new AtomicInteger();
    try (var equipe = Executors.newVirtualThreadPerTaskExecutor()) {
        for (int i = 0; i < 100; i++) {
            equipe.submit(() -> { if (vender()) vendidos.incrementAndGet(); });
        }
    }
    IO.println("100 clientes, vendidos: " + vendidos.get() + ", restam: " + estoque.get());
}
```

Rodando com `java Estoque.java`:

```text saída
100 clientes, vendidos: 3, restam: 0
```

Cem clientes ao mesmo tempo, três bolos, três vendas. O “se tem” e o “pega” viraram um passo só.

## Contar muito: LongAdder

Se dezenas de threads somam sem parar no mesmo `AtomicLong`, elas disputam e tentam de novo várias vezes. O `LongAdder` dá uma gavetinha para cada grupo e só junta tudo no `sum()`. É ideal para estatísticas:

```java
private final LongAdder visitas = new LongAdder();

void registrar() { visitas.increment(); }
long total() { return visitas.sum(); }
```

Em troca, ele não sabe dizer “some e me diga quanto deu”.

## Até onde vai

Atômico protege **um** valor. Dois atômicos juntos não formam um conjunto:

```java
estoque.decrementAndGet();
caixa.addAndGet(650);      // alguém pode olhar aqui no meio
```

Se os dois precisam combinar sempre, há dois caminhos: uma trava, ou um record com os dois valores dentro de um `AtomicReference`, trocado inteiro.

- [ ] É um valor só
- [ ] Uso o retorno do método, sem chamar `get()` de novo em seguida
- [ ] Estatística usa `LongAdder`

> [!nao] A função pode rodar mais de uma vez
>
> Em `updateAndGet(x -> ...)`, se outra thread mudou no meio, o Java repete. A função deve só calcular, sem gravar nem imprimir.

> [!atencao] get seguido de set
>
> `pontos.set(pontos.get() + 1)` tem três passos, e a corrida volta, mesmo com a classe certa. Use o método que faz tudo de uma vez.
