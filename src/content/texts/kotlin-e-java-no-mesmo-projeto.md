> [!definicao]
>
> Um projeto pode ter arquivos **Java** e **Kotlin** lado a lado, um chamando o outro. Os dois viram **bytecode**, as instruções da máquina virtual Java. O que muda é a aparência: algumas coisas do Kotlin chegam ao Java com um nome ou um formato estranho, e as anotações **`@Jvm…`** corrigem isso.

> [!analogia] A régua de dois lados
>
> A régua tem **centímetros** de um lado e **polegadas** do outro. A madeira é a mesma, e a medida também. O marceneiro lê pelo lado que conhece. Só que alguns pontos caem **entre dois risquinhos** do outro lado, e aí vale fazer uma marca a mais, para ninguém errar o corte.

```animacao
regua-dois-lados-kt
```

## Montar

```kotlin build.gradle.kts
plugins {
    kotlin("jvm") version "2.5.0"
}

kotlin {
    jvmToolchain(21)
}
```

Só isso. O plugin passa a olhar as duas pastas:

```arvore
passeador/
├── build.gradle.kts
└── src/
    └── main/
        ├── java/
        │   └── passeador/
        │       └── Recibo.java
        └── kotlin/
            └── passeador/
                └── Agenda.kt
```

O `Agenda.kt` pode usar o `Recibo`, e o `Recibo` pode usar a `Agenda`. O Gradle resolve o nó assim: o compilador do **Kotlin** vai primeiro e **lê** os arquivos Java, sem compilá-los. Depois vai o do **Java**, já com o Kotlin pronto.

O **`jvmToolchain`** faz os dois mirarem a mesma versão de Java. Com versões diferentes, o Gradle recusa a compilação.

## De Kotlin para Java

É o lado fácil. Uma classe Java ganha cara de Kotlin:

```java Coleira.java
import java.util.function.Consumer;

public class Coleira {
    private int bateria = 100;
    private Consumer<Integer> ouvinte = valor -> {};

    public int getBateria() { return bateria; }
    public void setBateria(int bateria) { this.bateria = bateria; ouvinte.accept(bateria); }
    public void aoMudar(Consumer<Integer> ouvinte) { this.ouvinte = ouvinte; }
}
```

```kotlin Main.kt
fun main() {
    val coleira = Coleira()
    coleira.aoMudar { println("bateria: $it") }
    coleira.bateria = 80
    coleira.bateria -= 15
}
```

```text
bateria: 80
bateria: 65
```

`getBateria` e `setBateria` viraram **propriedade**. A interface de um método só virou **lambda**. O cuidado é com `null`: o que vem do Java [não diz se pode ser nulo](/conceitos/tipos-que-vem-do-java-em-kotlin).

## De Java para Kotlin

Aqui aparecem as arestas. Veja o mesmo código sem e com ajuste:

```kotlin Agenda.kt
@file:JvmName("Datas")

import java.io.IOException

fun porExtenso(minutos: Int) = "${minutos / 60}h${"%02d".format(minutos % 60)}"

class Passeio @JvmOverloads constructor(val cao: String, val minutos: Int = 40, val chuva: Boolean = false)

class Agenda {
    @JvmField val limite = 180

    @Throws(IOException::class)
    fun exportar(caminho: String) {
        if (caminho.isBlank()) throw IOException("sem caminho")
    }

    companion object {
        @JvmStatic fun nova() = Agenda()
        const val VERSAO = 3
    }
}
```

```java Uso.java
import java.io.IOException;

public class Uso {
    public static void rodar() {
        var passeio = new Passeio("Rex");
        var agenda = Agenda.nova();
        System.out.println(passeio.getCao() + " " + Datas.porExtenso(passeio.getMinutos()));
        System.out.println(agenda.limite + " " + Agenda.VERSAO);
        try {
            agenda.exportar("");
        } catch (IOException e) {
            System.out.println("falhou: " + e.getMessage());
        }
    }
}
```

```text
Rex 0h40
180 3
falhou: sem caminho
```

O que cada ajuste mudou, para quem lê do lado do Java:

| Ajuste | Sem ele | Com ele |
| --- | --- | --- |
| `@file:JvmName("Datas")` | `AgendaKt.porExtenso(40)` | `Datas.porExtenso(40)` |
| `@JvmOverloads` | `new Passeio("Rex", 40, false)`, sempre completo | `new Passeio("Rex")` também |
| `@JvmStatic` | `Agenda.Companion.nova()` | `Agenda.nova()` |
| `@JvmField` | `agenda.getLimite()` | `agenda.limite` |
| `@Throws` | O `catch (IOException e)` **não compila** | Compila |

O último surpreende. Em Java, a função declara as falhas que pode lançar, e o compilador recusa um `catch` do que não foi declarado. Em Kotlin, ninguém declara. O `@Throws` põe a declaração.

Não saia pondo `@Jvm` em tudo. Ela só interessa na fronteira, no que o Java **de fato** chama.

## O que o Java não alcança bem

- **Função `suspend`** chega ao Java com um parâmetro a mais, um `Continuation`, que ninguém quer preencher à mão. Ofereça uma versão que devolve `CompletableFuture`, o tipo do Java para “fica pronto depois”:

```kotlin Ponte.kt
import java.util.concurrent.CompletableFuture
import kotlinx.coroutines.*
import kotlinx.coroutines.future.future

class Previsao(private val escopo: CoroutineScope) {
    suspend fun chuva(cidade: String): Boolean {
        delay(20)
        return cidade == "Belém"
    }

    fun chuvaAsync(cidade: String): CompletableFuture<Boolean> = escopo.future { chuva(cidade) }
}
```

```java Tela.java
public class Tela {
    public static void mostrar(Previsao previsao) {
        previsao.chuvaAsync("Belém")
            .thenAccept(chove -> System.out.println("levar capa? " + chove))
            .join();
    }
}
```

```text
levar capa? true
```

- **`value class`** some na compilação, e a função que a recebe ganha um nome embaralhado. Para o Java, ofereça uma função com o tipo simples.
- **Coleção somente leitura** é promessa do Kotlin. O Java enxerga uma `java.util.List` comum e pode tentar mudá-la. Se o código Java não é seu, entregue uma cópia.
- **Função de extensão** chega como função estática, com o objeto no primeiro parâmetro.

## Migrar sem parar tudo

**Uma ordem que costuma funcionar**

```fluxo
Código novo já nasce em Kotlin
Testes novos em Kotlin, sobre o Java que existe
Classes de dados e utilitários pequenos
O resto, quando houver motivo para mexer nele
```

No IntelliJ e no Android Studio, **Code → Convert Java File to Kotlin File** converte um arquivo. O resultado compila quase sempre e raramente é bonito. Leia procurando:

- **`!!`**, onde o conversor não soube se havia nulo.
- **`var` e `?`** em excesso, que um construtor bem escrito elimina.
- **Funções soltas num `companion object`**, que em Kotlin podem ficar fora da classe.

E faça **dois commits**: um só trocando o nome do arquivo para `.kt`, outro com a conversão. Num commit só, o Git costuma achar que você apagou um arquivo e criou outro, e o histórico se perde.

> [!nao] Converter o que ninguém toca
>
> Aquela classe de 2014 que funciona e nunca muda não fica melhor em Kotlin. Fica **diferente**, com chance de um defeito novo. Converta o que o time lê toda semana.

> [!atencao] Lombok no caminho
>
> O Lombok gera código **enquanto** o Java compila. O Kotlin, que vai antes, não vê os getters gerados. O plugin `kotlin("plugin.lombok")` faz o Kotlin entender as anotações mais comuns. Mas a saída melhor costuma ser converter essas classes primeiro: uma `data class` substitui boa parte do Lombok.
