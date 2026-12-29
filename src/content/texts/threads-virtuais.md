> [!definicao]
>
> Uma **thread virtual** é uma thread administrada pelo Java, e não pelo sistema operacional. Ela custa tão pouco que você pode criar **uma para cada tarefa**, mesmo que sejam milhares.

> [!analogia] Os garçons e as mesas
>
> No restaurante antigo, cada mesa tinha um garçom **só dela**. Enquanto o casal lia o cardápio, ele ficava ali, de pé, parado. Para cem mesas, cem garçons. No novo, há **oito** garçons. A mesa está lendo? O garçom vai atender outra, e volta quando chamarem. Cabem mil mesas. A mesa é a thread virtual. O garçom é a thread de verdade.

```animacao
garcons-e-mesas-java
```

## Cem mil de uma vez

Cada tarefa espera um segundo, como se consultasse um site:

```java CemMil.java
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

void main() {
    var prontas = new AtomicInteger();
    long inicio = System.nanoTime();

    try (var equipe = Executors.newVirtualThreadPerTaskExecutor()) {
        for (int i = 0; i < 100_000; i++) {
            equipe.submit(() -> {
                Thread.sleep(1000);
                return prontas.incrementAndGet();
            });
        }
    }

    double segundos = (System.nanoTime() - inicio) / 1e9;
    IO.println("%d tarefas de 1 s em %.1f s".formatted(prontas.get(), segundos));
}
```

Rodando com `java CemMil.java`:

```text saída
100000 tarefas de 1 s em 1,5 s
```

Uma por vez, levaria mais de um **dia**. Com duzentas threads comuns, mais de oito minutos. Threads comuns pedem ao sistema operacional uma pilha própria, em geral de até 1 MB cada, e cem mil delas não caberiam na maioria das máquinas.

## Como o truque funciona

**A vida de uma thread virtual**

```fluxo
sobe em um garçom -> trabalha -> vai esperar -> desce do garçom -> a resposta chega -> sobe em outro
```

O garçom se chama *carrier*, a thread que carrega. Há poucos, mais ou menos um por núcleo. Quando a thread virtual chama algo que espera (rede, banco, `sleep`, fila), o Java **guarda** o ponto em que ela estava e solta o garçom. Tudo isso sem você escrever nada.

## Criar

```java
Thread.ofVirtual().name("consulta").start(tarefa);

try (var equipe = Executors.newVirtualThreadPerTaskExecutor()) {
    equipe.submit(tarefa);
}
```

O segundo é o mais usado. Repare no nome: uma thread **por tarefa**. Não existe equipe de tamanho fixo, porque não há por que economizar algo barato.

## Virtual ou de plataforma

| | Virtual | De plataforma |
| --- | --- | --- |
| Quem cuida | O Java | O sistema operacional |
| Quantas cabem | Centenas de milhares | Alguns milhares |
| Custa para criar | Quase nada | Bastante |
| Boa para | Esperar | Calcular |
| Reaproveitar em equipe | Não | Sim |
| É daemon | Sempre | Você escolhe |

## O que elas não fazem

**Não aceleram contas.** Quem está calculando não desce do garçom. Com oito garçons e mil contas pesadas, oito andam por vez. É igual a antes.

**Não criam vaga no banco.** Se o seu banco aceita vinte conexões, cem mil threads virtuais vão formar fila nas mesmas vinte. O limite só mudou de lugar. Proteja o que é escasso com um semáforo.

- [ ] A tarefa passa a maior parte do tempo **esperando**
- [ ] O que é escasso (conexões, API de terceiros) tem limite próprio
- [ ] Não coloquei threads virtuais em uma equipe fixa

> [!nao] Desde quando
>
> Elas ficaram prontas no Java 21. No Java 24 caiu a maior restrição que tinham: esperar dentro de um `synchronized` prendia o garçom. No 25, você pode usá-las sem esse cuidado na maior parte dos casos.

> [!atencao] É mais rápido, vou usar em tudo
>
> Cada tarefa leva **o mesmo tempo** de antes. O que aumenta é **quantas** cabem ao mesmo tempo. Se o seu programa faz uma coisa por vez, nada muda.
