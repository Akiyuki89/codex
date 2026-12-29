> [!definicao]
>
> **Testar código concorrente** é difícil porque o defeito só aparece em certas ordens, que você não controla. Dá para aumentar as chances de ele aparecer e, melhor ainda, diminuir o que precisa ser testado assim.

> [!analogia] A corrida de saco
>
> Para ver se a pista aguenta trinta crianças, não adianta mandar **uma de cada vez**. Também não adianta gritar “podem ir” enquanto cada uma ainda se arruma: elas saem espalhadas. Você alinha todo mundo, espera o último ficar pronto e só então dá o **apito**. Aí sim há esbarrão. E faz isso várias vezes, porque uma largada calma não prova nada.

```animacao
apito-da-largada-java
```

## Primeiro, tire as threads do caminho

A melhor parte do teste é a que não precisa de threads. Se a regra é uma função, ela se testa como qualquer outra:

```java
int precoFinal(List<Integer> precos) { ... }   // regra: teste comum
List<Integer> buscarTodos() { ... }            // threads: poucos testes
```

## A largada

O `CountDownLatch` é o apito. Todas as threads esperam nele, e ele solta todas juntas:

```java Largada.java
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

class EstoqueInseguro {
    int bolos = 1;
    boolean vender() {
        if (bolos == 0) return false;
        Thread.yield();   // "pode passar na minha frente"
        bolos--;
        return true;
    }
}

class EstoqueSeguro extends EstoqueInseguro {
    synchronized boolean vender() { return super.vender(); }
}

int rodadasComVendaDupla(java.util.function.Supplier<EstoqueInseguro> fabrica) throws Exception {
    int ruins = 0;
    try (var equipe = Executors.newFixedThreadPool(8)) {
        for (int rodada = 0; rodada < 20_000; rodada++) {
            var estoque = fabrica.get();
            var vendidos = new AtomicInteger();
            var apito = new CountDownLatch(1);
            var chegada = new CountDownLatch(8);
            for (int i = 0; i < 8; i++) {
                equipe.submit(() -> {
                    apito.await();
                    if (estoque.vender()) vendidos.incrementAndGet();
                    chegada.countDown();
                    return null;
                });
            }
            apito.countDown();
            chegada.await();
            if (vendidos.get() != 1) ruins++;
        }
    }
    return ruins;
}

void main() throws Exception {
    IO.println("inseguro vendeu o mesmo bolo duas vezes? " + (rodadasComVendaDupla(EstoqueInseguro::new) > 0));
    IO.println("seguro, rodadas com defeito: " + rodadasComVendaDupla(EstoqueSeguro::new));
}
```

Rodando com `java Largada.java`:

```text saída
inseguro vendeu o mesmo bolo duas vezes? true
seguro, rodadas com defeito: 0
```

O `Thread.yield()` está ali de propósito. Ele oferece a vez para outra thread bem no ponto perigoso, **entre olhar e tirar**. Sem ele, o mesmo teste passou várias vezes aqui, com o defeito lá dentro. Em um sistema de verdade, esse intervalo existe sozinho: é a consulta ao banco, ou a gravação no log.

Em vinte mil largadas, o estoque sem proteção vendeu o mesmo bolo mais de uma vez em algumas. Em uma largada só, você provavelmente **não veria**.

O zero do segundo é um bom sinal, e não uma prova. Por isso, em código concorrente, a **leitura** por outra pessoa vale tanto quanto o teste.

## Esperar sem sleep

Um pedido é processado em outra thread, e o teste quer ver o resultado:

```java
// frágil: lento sempre, e falha no dia em que levar 1,1 s
Thread.sleep(1000);
assertThat(pedido.pronto()).isTrue();

// melhor: pergunta várias vezes e segue assim que der
await().atMost(Duration.ofSeconds(5)).until(pedido::pronto);
```

O `await()` é da biblioteca **Awaitility**. Se você controla o código, melhor ainda é receber algo para esperar: um `Future`, ou um `CountDownLatch` que a tarefa baixa quando termina.

## O que sempre testar

| Situação | Como |
| --- | --- |
| Muitos ao mesmo tempo | Largada com apito, muitas rodadas |
| Uma falha no meio | A tarefa lança, e o resto continua ou é cancelado? |
| Demora | Uma tarefa que dorme mais que o limite |
| Interrupção | Chame `interrupt` e veja se termina |
| Nada fica para trás | O executor fecha dentro do tempo |

E ponha `@Timeout(10)` do JUnit em cada teste assim. Um impasse deve **falhar**, e não travar o build até alguém notar.

## Testes que falham às vezes

O teste que passa nove vezes e falha uma tem nome: *flaky*, instável. A tentação é rodar de novo até ficar verde. Só que, em código concorrente, aquela uma vez pode ser o **defeito verdadeiro** aparecendo. Investigue antes de repetir.

## Ferramentas para ir além

- **jcstress**, do próprio OpenJDK: roda milhões de combinações e mostra quais resultados apareceram. Para quem escreve classes concorrentes
- **SpotBugs**: acha alguns erros só lendo, como um campo protegido em um lugar e não em outro

- [ ] A regra tem testes sem threads
- [ ] Nenhum `sleep` esperando resultado
- [ ] Todo teste com threads tem limite de tempo

> [!nao] Uma máquina não representa todas
>
> O defeito pode não aparecer no seu computador e surgir em um servidor com mais núcleos, ou com outro tipo de processador. Rode esses testes também no servidor de integração.

> [!atencao] Pôr atrasos para o teste passar
>
> Um `sleep` no código principal que “resolve” a falha só mudou a ordem mais comum. O defeito está lá, mais raro e mais difícil de achar.
