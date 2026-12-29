> [!definicao]
>
> O **Java Flight Recorder** (**JFR**) é um gravador dentro da JVM. Ele anota eventos, como método em execução, limpeza de memória e espera por trava. O **JDK Mission Control** é o programa, baixado à parte, que mostra a gravação em gráficos.

> [!analogia] A caixa-preta do avião
>
> O avião grava **o tempo todo**: altura, velocidade, a conversa da cabine. Quase nunca alguém ouve. No dia em que algo estranho acontece, ninguém precisa perguntar “o que você lembra?”. A gravação já existe. Ligar o gravador **depois** do susto não conta o que houve antes. E ele é leve: nenhum avião voa mais devagar por causa dele.

```animacao
caixa-preta-java
```

## Gravar

Um programa lento de propósito, juntando texto com `+` dentro de um laço:

```java Lento.java
String recibo(int itens) {
    String texto = "";
    for (int i = 0; i < itens; i++) texto += i;
    return texto;
}

void main() {
    long fim = System.nanoTime() + 4_000_000_000L;
    long letras = 0;
    while (System.nanoTime() < fim) letras += recibo(3000).length();
    IO.println("terminei: " + (letras > 0));
}
```

```bash
java -XX:StartFlightRecording:filename=voo.jfr -jar programa.jar
```

Quando o programa termina, o arquivo `voo.jfr` está pronto.

## Perguntar

O comando `jfr view` traz perguntas prontas. **Onde o processador passou o tempo?**

```text saída
                      Java Methods that Execute the Most
Method                                                        Samples Percent
------------------------------------------------------------- ------- -------
Lento.recibo(int)                                                 267  76.29%
jdk.internal.util.DecimalDigits.uncheckedGetCharsLatin1(...)       72  20.57%
```

O culpado aparece em primeiro, com nome e sobrenome. **E o que mais encheu a memória?**

```text saída
                    Allocation by Class
Object Type                             Allocation Pressure
--------------------------------------- -------------------
byte[]                                               99.89%
java.lang.String                                      0.11%
```

`byte[]` é o miolo dos textos. As duas respostas contam a mesma história: cada `+` do laço cria um texto novo e joga fora o anterior. A solução é o [StringBuilder](/conceitos/stringbuilder-em-java).

## Outras perguntas úteis

| Visão | Responde |
| --- | --- |
| `hot-methods` | Onde o processador trabalha |
| `allocation-by-site` | Que **linha** cria mais objetos |
| `gc-pauses` | Quanto tempo se parou para limpar |
| `contention-by-site` | Onde as threads brigam por uma trava |
| `exception-by-type` | Que erros são lançados em silêncio |

A última surpreende: às vezes há milhares de exceções por minuto engolidas por um `catch`.

## Em um programa que já está no ar

Não precisa reiniciar:

```bash
jcmd 12345 JFR.start name=almoco duration=5m filename=/tmp/almoco.jfr
```

Ou deixe um gravador contínuo, que guarda só a **última hora**, e peça a cópia quando algo acontecer:

```bash
java -XX:StartFlightRecording:maxage=1h,maxsize=200m -jar programa.jar
jcmd 12345 JFR.dump filename=/tmp/ultima-hora.jfr
```

Com a configuração padrão, o custo costuma ficar perto de 1%. A `settings=profile` anota mais e custa um pouco mais.

## Lento parado e lento trabalhando

Se o processador está **alto**, veja `hot-methods`. Se está **baixo** e mesmo assim demora, ninguém trabalha: todos **esperam** o banco, a rede ou uma trava. Nesse caso `hot-methods` não mostra nada de útil. Olhe as esperas, ou tire um dump de threads.

- [ ] Gravei **durante** a lentidão
- [ ] Mexi no primeiro da lista, e não no que eu desconfiava
- [ ] Gravei de novo e comparei

> [!nao] Anotar as suas coisas
>
> Você pode criar um evento, estendendo `jdk.jfr.Event`, com o número do pedido e o tempo que levou. Ele aparece na mesma linha do tempo das limpezas e das travas.

> [!atencao] Mandar o arquivo para qualquer um
>
> A gravação guarda opções do comando, variáveis de ambiente e caminhos de arquivos. Pode haver uma senha ali. O comando `jfr scrub` tira eventos antes de você compartilhar.
