> [!definicao]
>
> Um **microbenchmark** mede um pedaço minúsculo de código, repetindo-o milhões de vezes. O **JMH** (*Java Microbenchmark Harness*) é a ferramenta feita pela equipe do próprio Java para fazer isso sem se enganar.

> [!analogia] O teste cego do refrigerante
>
> “Sei distinguir os dois de olhos fechados.” Mas o primeiro copo veio gelado, e o segundo, morno. A pessoa viu o rótulo. Provou **uma** vez. Não vale. No teste sério, os copos são iguais, a temperatura é a mesma, a ordem é sorteada, a boca é enxaguada, e são **vinte** rodadas. Dá trabalho, e muitas vezes o resultado é: não havia diferença.

```animacao
teste-cego-java
```

## O cronômetro caseiro mente

```java Caseiro.java
double conta(double x) { return Math.log(x) + Math.log(x + 1); }

void main() {
    for (int rodada = 1; rodada <= 5; rodada++) {
        long inicio = System.nanoTime();
        for (int i = 1; i <= 100_000; i++) conta(i);
        IO.println("rodada " + rodada + ": " + (System.nanoTime() - inicio) / 100_000.0 + " ns por conta");
    }
}
```

Rodando com `java Caseiro.java`:

```text saída
rodada 1: 30.7396 ns por conta
rodada 2: 16.95331 ns por conta
rodada 3: 16.15771 ns por conta
rodada 4: 2.03717 ns por conta
rodada 5: 0.23007 ns por conta
```

Qual é a verdade? **Nenhuma**. Duas coisas aconteceram:

- **Aquecimento**: no começo, a JVM interpreta. Depois de muitas voltas, [traduz para código de máquina](/conceitos/interpretador-e-jit-do-java)
- **Código morto**: ninguém usa o resultado de `conta`. A JVM pode perceber e tirar a conta inteira. Você mede um laço vazio

## Com o JMH

```java src/cantina/Medida.java
package cantina;

import java.util.concurrent.TimeUnit;
import org.openjdk.jmh.annotations.*;

@State(Scope.Benchmark)
@BenchmarkMode(Mode.AverageTime)
@OutputTimeUnit(TimeUnit.NANOSECONDS)
@Warmup(iterations = 3, time = 1)
@Measurement(iterations = 5, time = 1)
@Fork(1)
public class Medida {
    double x = 42;

    @Benchmark public void vazio() { }

    @Benchmark public void errado() { Math.log(x); }              // o resultado se perde

    @Benchmark public double certo() { return Math.log(x); }      // devolver obriga a fazer
}
```

Rodando com `java src/cantina/Medida.java`:

```text saída
Benchmark      Mode  Cnt  Score   Error  Units
Medida.certo   avgt    5  4.216 ± 0.071  ns/op
Medida.errado  avgt    5  0.214 ± 0.011  ns/op
Medida.vazio   avgt    5  0.215 ± 0.007  ns/op
```

O `errado` deu o mesmo que o `vazio`: a conta foi **apagada**. Uma pessoa apressada anunciaria um logaritmo de graça.

O que as anotações fazem:

| Anotação | Contra o quê |
| --- | --- |
| `@Warmup` | Rodadas de aquecimento, jogadas fora |
| `@Measurement` | Várias medidas, e não uma |
| `@Fork` | Processo novo, para uma medida não viciar a outra |
| `@State` com campo comum | A JVM calcular tudo antes, por ser constante |

Para vários resultados no mesmo método, receba um `Blackhole` e entregue cada um: `buraco.consume(valor)`.

## Uma dúvida de verdade

Vale a pena o `StringBuilder` em um laço? Com três tamanhos:

```java src/cantina/Recibo.java
package cantina;

import java.util.concurrent.TimeUnit;
import org.openjdk.jmh.annotations.*;

@State(Scope.Benchmark)
@BenchmarkMode(Mode.AverageTime)
@OutputTimeUnit(TimeUnit.MICROSECONDS)
@Warmup(iterations = 2, time = 1)
@Measurement(iterations = 3, time = 1)
@Fork(1)
public class Recibo {
    @Param({"10", "100", "10000"}) int itens;

    @Benchmark public String comMais() {
        String s = "";
        for (int i = 0; i < itens; i++) s += "item;";
        return s;
    }

    @Benchmark public String comBuilder() {
        var s = new StringBuilder();
        for (int i = 0; i < itens; i++) s.append("item;");
        return s.toString();
    }
}
```

Rodando com `java src/cantina/Recibo.java`:

```text saída
Benchmark          (itens)  Mode  Cnt      Score      Error  Units
Recibo.comBuilder       10  avgt    3      0.032 ±    0.014  us/op
Recibo.comBuilder      100  avgt    3      0.196 ±    0.026  us/op
Recibo.comBuilder    10000  avgt    3     25.412 ±   23.995  us/op
Recibo.comMais          10  avgt    3      0.082 ±    0.014  us/op
Recibo.comMais         100  avgt    3      2.202 ±    0.506  us/op
Recibo.comMais       10000  avgt    3  19327.590 ± 7582.815  us/op
```

Com 10 itens, tanto faz: ninguém sente uma fração de microssegundo. Com 10 mil, a diferença é enorme, e **cresce** com o tamanho. `@Param` serve para enxergar isso.

## Ler o resultado

- **Score** é a nota. Com `avgt`, menor é melhor
- **Error** é a margem. Se as faixas de dois resultados se cruzam, você **não** sabe qual é mais rápido. Margem do tamanho da nota pede mais rodadas
- A sua máquina, hoje. O servidor pode dar outra ordem

Meça com o computador quieto: sem navegador, na tomada. E desconfie de resultado bom demais.

- [ ] O resultado de cada método é devolvido ou consumido
- [ ] Há aquecimento e mais de uma rodada
- [ ] Testei com mais de um tamanho
- [ ] O trecho medido pesa no programa de verdade

> [!nao] Onde colocar
>
> Em um módulo separado, com o seu próprio processador de anotações. Não rode a cada build: demora, e em máquina compartilhada o número balança.

> [!atencao] Medir o que não pesa
>
> Ganhar 20 nanossegundos em um método chamado dez vezes por pedido é ganhar nada. O JMH responde “qual é mais rápido?”, e não “isto importa?”. Para essa, use um [perfil](/conceitos/perfis-de-cpu-e-memoria-em-java).
