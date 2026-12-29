> [!definicao]
>
> Um **impasse** (*deadlock*) é quando duas ou mais threads ficam esperando umas pelas outras, para sempre. O programa não cai e não avisa. Só para.

> [!analogia] A tesoura e a cola
>
> A Bia pega a **tesoura** e estica a mão para a cola. O Rui pega a **cola** e estica a mão para a tesoura. A Bia pensa: “quando ele largar, eu solto”. O Rui pensa igual. A professora volta uma hora depois, e os dois estão parados, educadíssimos. Se a regra fosse “**primeiro a tesoura, depois a cola**”, o segundo teria esperado de mãos vazias.

```animacao
tesoura-e-cola-java
```

## Provocar um

```java Tesoura.java
final Object tesoura = new Object();
final Object cola = new Object();

void recortar(String quem, Object primeiro, Object segundo) {
    synchronized (primeiro) {
        try { Thread.sleep(100); } catch (InterruptedException e) { return; }
        synchronized (segundo) {
            IO.println(quem + ": terminei");
        }
    }
}

void main() throws Exception {
    var bia = Thread.ofPlatform().name("bia").daemon().start(() -> recortar("bia", tesoura, cola));
    var rui = Thread.ofPlatform().name("rui").daemon().start(() -> recortar("rui", cola, tesoura));

    bia.join(1000);
    rui.join(1000);
    IO.println("bia: " + bia.getState() + ", rui: " + rui.getState());

    var travadas = java.lang.management.ManagementFactory.getThreadMXBean().findDeadlockedThreads();
    IO.println("em impasse: " + (travadas == null ? 0 : travadas.length));
}
```

Rodando com `java Tesoura.java`:

```text saída
bia: BLOCKED, rui: BLOCKED
em impasse: 2
```

`BLOCKED` quer dizer “parada na porta, esperando uma trava”. O próprio Java consegue detectar o círculo, mas ele **não desfaz**.

## O conserto: mesma ordem

Troque só a chamada do Rui para `recortar("rui", tesoura, cola)`:

```text saída
bia: terminei
rui: terminei
bia: TERMINATED, rui: TERMINATED
em impasse: 0
```

Os dois pedem a tesoura primeiro. Um consegue, o outro espera **de mãos vazias**, e a cola fica livre para quem está trabalhando.

## Quando a ordem não é óbvia

Transferir pontos entre dois clientes trava os dois. Se a Bia manda para o Rui **e** o Rui manda para a Bia, no mesmo instante, a ordem se inverte. Escolha um critério fixo, como o número do cadastro:

```java
void transferir(Conta de, Conta para, int pontos) {
    Conta primeiro = de.id() < para.id() ? de : para;
    Conta segundo = primeiro == de ? para : de;
    synchronized (primeiro) {
        synchronized (segundo) {
            de.tirar(pontos);
            para.colocar(pontos);
        }
    }
}
```

## Descobrir em um programa parado

O sistema congelou, sem erro no log. Tire uma foto das threads:

```bash
jcmd                      # lista os programas Java abertos e seus números
jcmd 12345 Thread.print   # a foto do programa 12345
```

Procure `Found one Java-level deadlock`. Logo abaixo ele diz quem segura o quê e em que linha.

## Evitar

- [ ] Prefiro **uma** trava a duas
- [ ] Se há duas, todo mundo as pega na mesma ordem
- [ ] Não chamo código de fora com uma trava na mão: ele pode pegar outra
- [ ] Uso `tryLock` com tempo quando a ordem não é garantida

> [!nao] Parentes do impasse
>
> *Livelock*: os dois cedem ao mesmo tempo, sem parar, como duas pessoas em um corredor. *Fome* (*starvation*): uma thread nunca consegue a vez, porque sempre passam na frente.

> [!atencao] Reiniciar e seguir a vida
>
> Reiniciar destrava, e amanhã acontece de novo. Antes de reiniciar, **tire a foto** das threads. Ela é a única prova.
