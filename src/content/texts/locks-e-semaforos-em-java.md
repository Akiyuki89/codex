> [!definicao]
>
> Um **Lock** faz o mesmo que o `synchronized`, com recursos a mais, como desistir depois de um tempo. Um **Semaphore** (semáforo) controla **quantas** threads entram, em vez de só uma.

> [!analogia] O estacionamento
>
> O estacionamento tem **três vagas** e um painel que conta. Entrou um carro, o número baixa. Chegou a zero, a cancela não sobe até alguém **sair**. Isso é o semáforo. Já a **lavagem**, com um box só, é o Lock. E o motorista pode dizer: “espero cinco minutos, se não abrir, vou embora”. Com `synchronized`, ele teria de esperar para sempre.

```animacao
estacionamento-java
```

## Semáforo: três por vez

```java Vagas.java
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

void main() {
    var vagas = new Semaphore(3);
    var dentro = new AtomicInteger();
    var maximo = new AtomicInteger();

    try (var equipe = Executors.newVirtualThreadPerTaskExecutor()) {
        for (int carro = 1; carro <= 20; carro++) {
            equipe.submit(() -> {
                vagas.acquire();
                try {
                    maximo.accumulateAndGet(dentro.incrementAndGet(), Math::max);
                    Thread.sleep(50);
                } finally {
                    dentro.decrementAndGet();
                    vagas.release();
                }
                return null;
            });
        }
    }
    IO.println("passaram 20 carros, no máximo " + maximo.get() + " ao mesmo tempo");
}
```

Rodando com `java Vagas.java`:

```text saída
passaram 20 carros, no máximo 3 ao mesmo tempo
```

- `acquire`: pega uma vaga, ou espera
- `release`: devolve. No `finally`, para devolver mesmo com erro

O uso mais comum é **proteger os outros**. O fornecedor aceita cinco chamadas por vez? Um `new Semaphore(5)` em volta da chamada, e você nunca passa disso, mesmo com mil threads.

## Lock: a trava que aceita desistência

```java Box.java
import java.util.concurrent.TimeUnit;
import java.util.concurrent.locks.*;

final Lock box = new ReentrantLock();

void main() throws InterruptedException {
    var bia = Thread.ofPlatform().start(() -> {
        box.lock();
        try {
            Thread.sleep(1000);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } finally {
            box.unlock();
        }
    });
    Thread.sleep(100);

    if (box.tryLock(300, TimeUnit.MILLISECONDS)) {
        try {
            IO.println("rui: lavei o carro");
        } finally {
            box.unlock();
        }
    } else {
        IO.println("rui: esperei 0,3 s e fui embora");
    }
    bia.join();
}
```

Rodando com `java Box.java`:

```text saída
rui: esperei 0,3 s e fui embora
```

O formato é sempre este: `lock()`, depois `try`, e `unlock()` no `finally`. Se uma exceção pular o `unlock`, a trava fica presa **para sempre**. Com `synchronized` isso não acontece, porque ele devolve sozinho.

## Comparar

| | `synchronized` | `ReentrantLock` |
| --- | --- | --- |
| Devolver | Automático | Você, no `finally` |
| Desistir depois de um tempo | Não | `tryLock(tempo)` |
| Ser interrompido enquanto espera | Não | `lockInterruptibly()` |
| Fila por ordem de chegada | Não | `new ReentrantLock(true)` |
| Leitura | Mais simples | Mais código |

*Reentrant* quer dizer que quem já tem a chave pode entrar de novo. O `synchronized` também é assim.

## Muitos leem, poucos escrevem

O `ReentrantReadWriteLock` tem **duas** chaves. Várias threads leem juntas. Quem escreve entra sozinho:

```java
private final ReadWriteLock trava = new ReentrantReadWriteLock();

int preco(String produto) {
    trava.readLock().lock();
    try { return tabela.get(produto); } finally { trava.readLock().unlock(); }
}
```

Antes de usar, veja se uma coleção concorrente ou um record trocado inteiro não resolve. Quase sempre resolvem, com menos código.

- [ ] Todo `lock` tem `unlock` no `finally`
- [ ] Todo `acquire` tem `release` no `finally`
- [ ] Preciso mesmo de um recurso que o `synchronized` não tem

> [!nao] O semáforo não é uma trava
>
> Ele não sabe quem pegou a vaga. Uma thread pode devolver a que outra pegou, e um `release` a mais **cria** uma vaga. Mantenha o par sempre junto.

> [!atencao] lock dentro do try
>
> Se `lock()` está dentro do `try` e falha, o `finally` tenta soltar uma trava que você não tem, e o erro verdadeiro some atrás de outro. `lock()` vem **antes** do `try`.
