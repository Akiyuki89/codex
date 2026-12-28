> [!definicao]
>
> Um **tipo de plataforma** é um valor que veio de código **Java**, onde não existe a marca `?`. O compilador do Kotlin não sabe se pode ser nulo, então **não obriga nem proíbe** nada. A IDE o mostra como `String!`, com uma exclamação.

> [!analogia] A caixa sem etiqueta
>
> Na mudança, as suas caixas vêm marcadas: “frágil”, “vazia”. Aí chega uma caixa de outra casa, **sem etiqueta nenhuma**. Pode ser louça. Pode ser almofada. Pode estar vazia. O carregador não vai abrir por você. Quem é cuidadoso **abre na porta**, olha e cola a etiqueta. Dali para dentro, ela é igual às outras.

```animacao
caixa-sem-etiqueta-kt
```

## O buraco na cerca

Uma classe Java antiga, daquelas que ninguém mais mexe:

```java CadastroAntigo.java
public class CadastroAntigo {
    public String telefoneDe(String tutor) {
        return tutor.equals("Ana") ? "99999-1111" : null;
    }
}
```

Em Kotlin, isto compila **sem nenhum aviso**:

```kotlin Main.kt
fun main() {
    val cadastro = CadastroAntigo()

    println(cadastro.telefoneDe("Ana").length)
    println(cadastro.telefoneDe("Beto").length)
}
```

```text
10
Exception in thread "main" java.lang.NullPointerException: Cannot invoke "String.length()" because the return value of "CadastroAntigo.telefoneDe(String)" is null
	at MainKt.main(Main.kt:5)
	at MainKt.main(Main.kt)
```

Toda a proteção contra `null` sumiu, porque a informação nunca existiu do lado de lá. A mensagem ao menos é boa: diz qual chamada devolveu `null`.

## Por que não tratar tudo como `?`

Os criadores do Kotlin tentaram. Obrigar a conferir **cada** valor vindo do Java enchia o código de `?.` e `!!` em coisas que nunca eram nulas. As pessoas passavam a pôr `!!` no automático, e a proteção virava enfeite. Escolheram deixar **a decisão com você**.

## Abra a caixa na porta

Escreva o tipo ao receber. Essa é a etiqueta:

```kotlin Main.kt
fun telefone(cadastro: CadastroAntigo, tutor: String): String? {
    val numero: String? = cadastro.telefoneDe(tutor)
    return numero
}

fun main() {
    val cadastro = CadastroAntigo()
    println(telefone(cadastro, "Ana")?.length ?: "sem telefone")
    println(telefone(cadastro, "Beto")?.length ?: "sem telefone")
}
```

```text
10
sem telefone
```

O resto do aplicativo chama a **sua** função, que devolve `String?`, e o compilador volta a trabalhar.

E se você tem certeza de que nunca é nulo? Escreva `val numero: String = ...`. Se vier `null`, a queda acontece **nessa linha**, na entrada, e não três telas depois.

> [!nao] Não deixe o tipo deduzido escapar
>
> `fun telefone(t: String) = cadastro.telefoneDe(t)` parece prático. O retorno fica como `String!`, e o buraco se espalha por todos os que chamarem a função. Em função que toca Java, o tipo de volta é **obrigatório por hábito**.

## Quando o Java colabora

Muitas bibliotecas Java usam **anotações**, que são etiquetas no código. O Kotlin entende as mais conhecidas:

```java Cadastro.java
import org.jetbrains.annotations.NotNull;
import org.jetbrains.annotations.Nullable;

public class Cadastro {
    public @Nullable String telefoneDe(@NotNull String tutor) {
        return tutor.equals("Ana") ? "99999-1111" : null;
    }
}
```

```kotlin Main.kt
fun main() {
    println(Cadastro().telefoneDe("Beto").length)
}
```

```text
Main.kt:2:42: error: unsafe call on receiver of nullable type 'String?'. Consider using a safe call '?.' or non-null asserted call '!!.'.
    println(Cadastro().telefoneDe("Beto").length)
                                         ^
```

Agora ele **barra**. O Android inteiro foi anotado assim, e por isso você sente pouco esse problema nas bibliotecas do Google. As da própria empresa, escritas anos atrás, costumam ser o lugar perigoso.

| O Java diz | O Kotlin entende |
| --- | --- |
| Nada | `String!`: por sua conta |
| `@Nullable` | `String?` |
| `@NonNull`, `@NotNull` | `String` |

Além das anotações da JetBrains e do Android, ele reconhece as da **JSpecify**, o padrão mais recente, adotado por várias bibliotecas Java.

## Listas do Java

O mesmo vale para coleções, com uma dúvida extra: uma `List` do Java pode ser nula, ter itens nulos **e** ser mutável. Esta traz um buraco no meio, e a cópia limpa sai na entrada:

```java Relatorio.java
import java.util.Arrays;
import java.util.List;

public class Relatorio {
    public List<String> nomes() {
        return Arrays.asList("Rex", null, "Bia");
    }
}
```

```kotlin Main.kt
fun main() {
    val nomes: List<String> = Relatorio().nomes().orEmpty().filterNotNull()
    println(nomes)
}
```

```text
[Rex, Bia]
```

`orEmpty()` troca a lista nula por uma vazia, e `filterNotNull()` tira os buracos.

> [!atencao] A outra direção também importa
>
> Quando o **Java** chama a sua função Kotlin e passa `null` num parâmetro `String`, o Kotlin confere na entrada e lança `NullPointerException` com o nome do parâmetro. Essa conferência existe em função pública. Se você está dividindo um projeto entre as duas linguagens, comece convertendo as classes **mais chamadas**: cada uma fecha um pedaço do buraco.
