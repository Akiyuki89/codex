> [!definicao]
>
> **Migrar** para threads virtuais é passar as tarefas que esperam para uma thread por tarefa. O código muda pouco. O que muda é **quem segura** o excesso.

> [!analogia] A porta mais larga
>
> A cantina tinha uma porta estreita, e entravam vinte por vez. Todo mundo reclamava da porta. Trocaram por um portão. No primeiro dia entraram trezentos, e a **cozinha** parou: ela nunca deu conta de mais de vinte. A porta estreita incomodava, mas protegia. Antes de alargar, descubra **o que ela protegia** e ponha a fila ali.

```animacao
porta-mais-larga-java
```

## A troca

```java
// antes
ExecutorService equipe = Executors.newFixedThreadPool(200);

// depois
ExecutorService equipe = Executors.newVirtualThreadPerTaskExecutor();
```

No **Spring Boot**, uma linha de configuração faz cada visita ser atendida por uma thread virtual:

```properties
spring.threads.virtual.enabled=true
```

## O limite que sumiu

Com 200 threads, no máximo 200 tarefas chegavam ao fornecedor. Agora chegam todas. Veja com um fornecedor que aguenta **dez** por vez e recusa o resto:

```java Fornecedor.java
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

final AtomicInteger dentro = new AtomicInteger();

void chamar() throws InterruptedException {
    try {
        if (dentro.incrementAndGet() > 10) throw new IllegalStateException("muita gente");
        Thread.sleep(20);
    } finally {
        dentro.decrementAndGet();
    }
}

int recusas(Callable<Void> tarefa) {
    var recusadas = new AtomicInteger();
    try (var equipe = Executors.newVirtualThreadPerTaskExecutor()) {
        for (int i = 0; i < 500; i++) {
            equipe.submit(() -> {
                try { tarefa.call(); } catch (IllegalStateException e) { recusadas.incrementAndGet(); }
                return null;
            });
        }
    }
    return recusadas.get();
}

void main() {
    IO.println("sem limite, recusas: " + recusas(() -> { chamar(); return null; }));

    var vagas = new Semaphore(10);
    IO.println("com semáforo, recusas: " + recusas(() -> {
        vagas.acquire();
        try { chamar(); } finally { vagas.release(); }
        return null;
    }));
}
```

Rodando com `java Fornecedor.java`:

```text saída
sem limite, recusas: 490
com semáforo, recusas: 0
```

As quinhentas threads continuam existindo. Elas só esperam a vez **na porta certa**, e esperar custa quase nada.

## Antes de trocar, confira

| Olhe | Por quê |
| --- | --- |
| Conexões do banco | A fila vai para lá. O tamanho do grupo de conexões passa a ser o limite real |
| APIs de terceiros | Use um semáforo |
| `ThreadLocal` com objeto pesado | Um objeto **por thread** era ok com 200. Com cem mil, estoura a memória |
| Contas pesadas | Deixe em uma equipe fixa, de plataforma |
| Memória | Mais tarefas ao mesmo tempo é mais dado na memória |

Um exemplo do terceiro caso: guardar em `ThreadLocal` um formatador de data “para reaproveitar”. Em uma thread que vive uma tarefa só, ninguém reaproveita nada. Prefira objetos imutáveis, como o `DateTimeFormatter`, divididos por todos.

## Ficar preso no garçom

Às vezes uma thread virtual espera e **não consegue** descer do garçom. O nome é *pinning*. Até o Java 23, acontecia com `synchronized`. Desde o 24, sobrou para casos raros, como código nativo chamado de dentro do Java. Se algo travar, este comando registra os casos:

```bash
java -XX:StartFlightRecording:filename=gravacao.jfr -jar programa.jar
jfr print --events jdk.VirtualThreadPinned gravacao.jfr
```

## O caminho

1. Esteja no Java 25, ou pelo menos no 21
2. Atualize o driver do banco e as bibliotecas de rede
3. Liste os **limites** que a equipe antiga dava de graça e ponha cada um no lugar
4. Troque o executor
5. Teste com carga parecida com a de um dia cheio e compare

- [ ] Sei qual recurso é o mais escasso
- [ ] Ele tem um limite explícito
- [ ] Medi antes e depois

> [!nao] Achar no meio de cem mil
>
> A foto comum das threads não ajuda muito aqui. Use `jcmd 12345 Thread.dump_to_file -format=json fotos.json`, que inclui as virtuais e mostra quem criou quem.

> [!atencao] Equipe fixa de threads virtuais
>
> `newFixedThreadPool(20, fabricaDeVirtuais)` guarda para reaproveitar algo que é de graça. Se você queria limitar, o nome disso é semáforo.
