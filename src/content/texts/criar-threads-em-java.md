> [!definicao]
>
> Para **criar uma thread**, você entrega a ela uma tarefa e chama `start`. Ela trabalha por conta própria e **termina sozinha** quando a tarefa acaba.

> [!analogia] Mandar alguém à padaria
>
> Você pede ao Rui: “compre pão”. Ele sai (**start**), e você continua arrumando a mesa. Na hora do café, você precisa do pão, então **espera** o Rui voltar (**join**). Se você mesmo fosse à padaria (**run**), a mesa ficaria parada. E o Rui não precisa ser mandado embora: comprou, entregou, acabou.

```animacao
rui-na-padaria-java
```

## Começar e esperar

```java Padaria.java
void dormir(int ms) {
    try { Thread.sleep(ms); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
}

void main() throws InterruptedException {
    Thread rui = Thread.ofPlatform().name("rui").start(() -> {
        IO.println(Thread.currentThread().getName() + ": saí para a padaria");
        dormir(300);
        IO.println(Thread.currentThread().getName() + ": voltei com o pão");
    });

    dormir(100);
    IO.println("main: arrumando a mesa");

    rui.join();
    IO.println("main: hora do café");
}
```

Rodando com `java Padaria.java`:

```text saída
rui: saí para a padaria
main: arrumando a mesa
rui: voltei com o pão
main: hora do café
```

As duas trabalharam **ao mesmo tempo**: a mesa foi arrumada enquanto o Rui estava fora. O `join` garantiu que o café só começou com o pão.

O `main` pode lançar `InterruptedException`, que é o aviso “pediram para você parar de esperar”.

## Dois tipos

| Criar com | Tipo | Use para |
| --- | --- | --- |
| `Thread.ofVirtual().start(tarefa)` | **Virtual**, leve | Esperar rede e banco |
| `Thread.ofPlatform().start(tarefa)` | **De plataforma**, uma do sistema operacional | Contas pesadas, casos especiais |
| `new Thread(tarefa).start()` | De plataforma | É o jeito antigo, ainda muito visto |

## start não é run

Este é o engano mais comum:

```java Engano.java
void main() throws InterruptedException {
    Runnable tarefa = () -> IO.println("quem fez: " + Thread.currentThread().getName());

    var t = new Thread(tarefa, "ajudante");
    t.run();

    var outra = new Thread(tarefa, "ajudante");
    outra.start();
    outra.join();
}
```

Rodando com `java Engano.java`:

```text saída
quem fez: main
quem fez: ajudante
```

`run()` é uma chamada comum de método: quem fez foi a própria `main`. Só `start()` põe outra pessoa para trabalhar. E cada thread começa **uma vez só**: chamar `start` de novo lança `IllegalThreadStateException`.

## Quando o programa termina

O programa só fecha quando **todas** as threads comuns terminam, mesmo que o `main` já tenha acabado. Uma thread **daemon** (de serviço) não segura o programa: se só restarem daemons, ele fecha e elas somem no meio do trabalho. As virtuais são sempre daemon.

```java
Thread.ofPlatform().daemon().start(() -> limparCache());
```

Não deixe em daemon algo que não pode ficar pela metade, como gravar um arquivo.

## Pegar um resultado

A tarefa pode ser de dois tipos:

- `Runnable`: faz e não devolve nada
- `Callable<T>`: faz e **devolve** um valor, e pode lançar exceção checada

Uma `Thread` só aceita `Runnable`. Para receber um valor de volta, use um `ExecutorService`, que você conhece neste mesmo módulo.

## E se der erro lá dentro?

Uma exceção em uma thread **não chega** a quem a criou. Ela derruba só aquela thread, escreve o erro na tela, e o `main` segue como se nada fosse. É mais um motivo para preferir o executor, que devolve o erro para você.

- [ ] Chamei `start`, e não `run`
- [ ] Há um `join` ou um executor que espera
- [ ] As threads têm nome, para eu achá-las no log

> [!nao] Não existe botão de matar
>
> O antigo `Thread.stop()` foi desligado: hoje ele só lança uma exceção. Cortar alguém no meio do trabalho deixava dados pela metade. O jeito certo é **pedir** para parar, com interrupção.

> [!atencao] Criar threads em um laço
>
> Mil threads de plataforma, cada uma reservando memória para a sua pilha, podem travar a máquina. Use um executor com limite, ou threads virtuais.
