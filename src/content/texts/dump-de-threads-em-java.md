> [!definicao]
>
> Um **dump de threads** é uma lista com todas as threads do programa **naquele instante**: o nome, o estado e a linha de código em que cada uma está.

> [!analogia] Estátua!
>
> A turma corre pelo pátio, e alguém grita “**estátua!**”. Todo mundo congela, e dá para olhar com calma. Cinco na fila do bebedouro. A Bia com a mão na corda, esperando o Rui soltar. O Rui com a mão na bola, esperando a Bia. Uma vez só pode enganar: talvez a fila fosse andar. Grite três vezes. Se os **mesmos cinco** estão no mesmo lugar, o bebedouro quebrou.

```animacao
estatua-java
```

## Um programa travado

A Lia pega a farinha e quer o forno. O Rui pega o forno e quer a farinha:

```java Travado.java
final Object farinha = new Object();
final Object forno = new Object();

void pegar(Object primeiro, Object segundo) {
    synchronized (primeiro) {
        try { Thread.sleep(300); } catch (InterruptedException e) { return; }
        synchronized (segundo) { IO.println("nunca chega aqui"); }
    }
}

void main() {
    Thread.ofPlatform().name("lia").start(() -> pegar(farinha, forno));
    Thread.ofPlatform().name("rui").start(() -> pegar(forno, farinha));
}
```

Na tela, silêncio. Nenhum erro. Descubra o número do processo com `jps` e tire a foto:

```bash
jps -l
jcmd 12345 Thread.print > foto-1.txt
```

## Ler uma thread

```text saída
"lia" #34 [42596] prio=5 … waiting for monitor entry
   java.lang.Thread.State: BLOCKED (on object monitor)
	at Travado.pegar(Travado.java:7)
	- waiting to lock <0x717e188f8> (a java.lang.Object)
	- locked <0x717e188e8> (a java.lang.Object)
	at Travado.lambda$main$0(Travado.java:12)
```

1. **`"lia"`** é o nome. Por isso vale a pena dar nomes
2. **`BLOCKED`** é o estado: parada, esperando uma trava
3. **`at Travado.pegar`** é onde ela está. O rastro se lê de cima para baixo
4. **`waiting to lock`** é o que ela quer. **`locked`** é o que já tem na mão

## O veredito

Para esse caso, a JVM faz o trabalho de detetive e escreve no fim da foto:

```text saída
Found one Java-level deadlock:
=============================
"lia":
  waiting to lock monitor de um Object,
  which is held by "rui"

"rui":
  waiting to lock monitor de um Object,
  which is held by "lia"
```

Lia espera Rui, e Rui espera Lia. A cura está em pegar as travas **sempre na mesma ordem**.

## Os estados

| Estado | Quer dizer | Preocupa? |
| --- | --- | --- |
| `RUNNABLE` | Trabalhando, ou lendo da rede | Muitas no mesmo método, sim |
| `BLOCKED` | Quer entrar em um `synchronized` | Várias, sim |
| `WAITING` | Espera outra avisar | Depende: ociosa na equipe é normal |
| `TIMED_WAITING` | O mesmo, com prazo | Quase nunca |

Trinta threads em `WAITING` com `LinkedBlockingQueue.take` no topo estão só **de folga**, esperando serviço. Trinta em `getConnection` contam outra história: acabaram as conexões do banco.

## O roteiro

1. Tire **três** fotos, com cinco a dez segundos entre elas
2. Ignore as threads da própria JVM e as de folga
3. Procure o pacote da **sua** empresa
4. Agrupe: quantas estão na mesma linha?
5. A que não saiu do lugar nas três é a suspeita

```bash
grep -A 1 'java.lang.Thread.State' foto-1.txt | grep 'at ' | sort | uniq -c | sort -rn | head
```

- [ ] Tirei antes de reiniciar o programa
- [ ] Comparei mais de uma
- [ ] Minhas equipes de threads têm nome

> [!nao] Com threads virtuais
>
> Elas não aparecem nessa foto. Use `jcmd 12345 Thread.dump_to_file -format=json fotos.json`.

> [!atencao] Reiniciar primeiro
>
> Reiniciar resolve em um minuto e **apaga a prova**. Tirar três fotos leva trinta segundos. Combine isso com o time antes do próximo incidente, porque na hora do aperto ninguém lembra.
