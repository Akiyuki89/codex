> [!definicao]
>
> O que digitar quando um programa Java está **lento, travado ou sem memória**. Quase tudo vem do `jcmd`, que já está no JDK.

> [!analogia] Os números ao lado do telefone
>
> Um papel preso junto do telefone: bombeiros, 193; ambulância, 192; a vizinha. Ninguém procura isso quando a panela **já pegou fogo**. O papel é escrito em um dia calmo. Na hora, a mão treme, e ele diz **para quem ligar primeiro**. Faça o seu antes de precisar.

```animacao
numeros-do-telefone-java
```

## Primeiro minuto

1. Quando começou, e **o que mudou** antes?
2. CPU alta, ou CPU baixa e tudo parado?
3. A memória sobe sem descer?
4. **Guarde as provas** (abaixo). Só depois reinicie

```bash
jcmd                                    # quais programas Java estão abertos, e o número de cada um
P=12345                                 # o número do seu
jcmd $P Thread.print > threads-1.txt    # espere 10 s e repita: threads-2, threads-3
jcmd $P GC.class_histogram > classes.txt
jcmd $P JFR.dump filename=/tmp/gravacao.jfr      # se o gravador já estava ligado
```

## Pelo sintoma

| Sintoma | Comando | O que procurar |
| --- | --- | --- |
| CPU em 100% | `top -H -p $P` | O número da thread que mais gasta, para achar no dump |
| Travado, CPU baixa | `jcmd $P Thread.print` | Muitas em `BLOCKED` ou `WAITING` no **mesmo lugar** |
| Travado de vez | idem | `Found one Java-level deadlock` |
| Milhares de threads virtuais | `jcmd $P Thread.dump_to_file t.txt` | O `Thread.print` não as mostra |
| Memória subindo | `jcmd $P GC.class_histogram` | A classe que cresce entre duas leituras |
| Pausas | `-Xlog:gc*:file=gc.log` | `Pause Full`, e pausas longas |
| Lento, sem motivo claro | `jcmd $P JFR.start duration=2m filename=/tmp/a.jfr` | Onde o tempo vai |
| Morto pelo contêiner | `kubectl describe pod` | `OOMKilled`: passou do limite do contêiner |

## Na prática

Este programa trava de propósito: duas threads, e cada uma espera a caneta que está com a outra.

```java Trava.java
public class Trava {
    static void pegar(Object primeiro, Object segundo) {
        synchronized (primeiro) {
            try { Thread.sleep(200); } catch (InterruptedException e) { return; }
            synchronized (segundo) { IO.println("consegui"); }
        }
    }
    public static void main(String[] a) {
        Object azul = new Object(), preta = new Object();
        Thread.ofPlatform().name("lia").start(() -> pegar(azul, preta));
        Thread.ofPlatform().name("rui").start(() -> pegar(preta, azul));
    }
}
```

Rodando com `java Trava.java`:

```text saída
Found one Java-level deadlock:
=============================
"lia":
  waiting to lock monitor 0x00007980840020b0 (object 0x00000000ffd17a08, a java.lang.Object),
  which is held by "rui"

"rui":
  waiting to lock monitor 0x0000798088000f40 (object 0x00000000ffd179f8, a java.lang.Object),
...
61160:
 num     #instances         #bytes  class name (module)
-------------------------------------------------------
   1:          8773         390576  [B (java.base@25.0.5.1)
   2:          1700         224928  java.lang.Class (java.base@25.0.5.1)
...
2 s
```

## Outros úteis

| Quero saber | Comando |
| --- | --- |
| Com que opções ele abriu | `jcmd $P VM.command_line` |
| Todas as opções em uso | `jcmd $P VM.flags` |
| Como está o heap | `jcmd $P GC.heap_info` |
| Memória fora do heap | `jcmd $P VM.native_memory` (abra com `-XX:NativeMemoryTracking=summary`) |
| Foto da memória inteira | `jcmd $P GC.heap_dump /tmp/heap.hprof` |
| O que mais ele aceita | `jcmd $P help` |

## Deixe ligado antes

```bash
java -XX:MaxRAMPercentage=70 \
     -XX:+ExitOnOutOfMemoryError \
     -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dados \
     -XX:StartFlightRecording:maxage=1h,maxsize=200m \
     -Xlog:gc*:file=/dados/gc.log:time,uptime:filecount=5,filesize=20m \
     -jar cantina.jar
```

## O que cada erro diz

| Erro | Quer dizer |
| --- | --- |
| `OutOfMemoryError: Java heap space` | Encheu o heap: vazamento, ou pouco espaço |
| `OutOfMemoryError: Metaspace` | Classes demais, quase sempre carregadas em repetição |
| `unable to create native thread` | Threads demais, ou limite do sistema |
| `StackOverflowError` | Um método chama a si mesmo sem parar |
| `Connection is not available` | O pool de conexões acabou: procure quem não devolve |

- [ ] Sei entrar no servidor e rodar `jcmd` hoje
- [ ] O dump tem para onde ir, e quem pode lê-lo

> [!nao] Dentro do contêiner
>
> O programa costuma ser o número 1: `kubectl exec pod -- jcmd 1 Thread.print`. Se a imagem só tem o JRE, o `jcmd` não vem. Planeje isso **antes**.

> [!atencao] Reiniciar primeiro
>
> Volta a funcionar, e a causa vai embora junto. Trinta segundos para guardar três arquivos evitam a mesma ligação amanhã.
