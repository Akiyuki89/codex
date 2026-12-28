> [!definicao]
>
> Uma **value class** é uma classe em volta de **um único valor**, criada para dar **significado** a ele. `IdDoCao(7)` continua sendo o número 7 por baixo. Só que agora o compilador sabe que é um **id de cão**, e não um número qualquer.

> [!analogia] A etiqueta no pote de sal
>
> Dois potes iguais, dois pós brancos. Um é açúcar, e o outro é sal. Um dia alguém adoça o café com sal. A solução pesa menos de um grama: uma **etiqueta**. O pó continua o mesmo, o pote também. E ninguém mais confunde.

```animacao
etiqueta-no-pote-kt
```

## A confusão

```kotlin antes
fun vincular(idDoCao: Long, idDoTutor: Long) = "cão $idDoCao é do tutor $idDoTutor"

val cao = 7L
val tutor = 42L
println(vincular(tutor, cao))
```

```text
cão 42 é do tutor 7
```

Trocado. Os dois são `Long`, e o compilador achou ótimo. O defeito vai aparecer no banco, com o cão errado na casa errada.

## Com etiqueta

```kotlin Main.kt
@JvmInline
value class IdDoCao(val valor: Long)

@JvmInline
value class IdDoTutor(val valor: Long)

fun vincular(cao: IdDoCao, tutor: IdDoTutor) = "cão ${cao.valor} é do tutor ${tutor.valor}"

fun main() {
    val cao = IdDoCao(7)
    val tutor = IdDoTutor(42)
    println(vincular(tutor, cao))
}
```

```text
Main.kt:12:22: error: argument type mismatch: actual type is 'IdDoTutor', but 'IdDoCao' was expected.
    println(vincular(tutor, cao))
                     ^^^^^
Main.kt:12:29: error: argument type mismatch: actual type is 'IdDoCao', but 'IdDoTutor' was expected.
    println(vincular(tutor, cao))
                            ^^^
```

Agora é impossível. O engano virou erro de compilação, sem teste e sem documentação.

O `@JvmInline` é exigido na JVM. É uma promessa ao compilador: “há um valor só, pode desembrulhar”.

## Só existe se for válido

O `init` vale aqui também. Uma vez criado, o e-mail está conferido:

```kotlin Email.kt
@JvmInline
value class Email(val texto: String) {
    init {
        require("@" in texto) { "E-mail sem @: $texto" }
    }

    val dominio: String get() = texto.substringAfter("@")
}

fun convidar(email: Email) = println("Convite para ${email.dominio}")

fun main() {
    convidar(Email("ana@exemplo.com"))
}
```

```text
Convite para exemplo.com
```

`convidar` não confere nada, porque **não há como** receber um e-mail ruim. A conferência saiu de dez lugares e foi para um.

## O embrulho some

Olhe o que o compilador gerou para a função `convidar`, visto com o `javap`:

```text javap EmailKt (trecho)
public static final void convidar-_GMNm7k(java.lang.String);
```

O parâmetro é um **`String` puro**. Nenhum objeto `Email` é criado nessa chamada. Aquele final esquisito no nome evita bater com outra função `convidar(String)` que você tenha.

## Quando ele volta

O embrulho reaparece quando o valor precisa ser tratado como um objeto qualquer:

| Uso | Tem embrulho? |
| --- | --- |
| Parâmetro, retorno ou propriedade do próprio tipo | Não |
| Dentro de `List<IdDoCao>` | Sim |
| Tratado como interface ou como `Any` | Sim |
| `IdDoCao?`, com número dentro | Sim |
| `Email?`, com texto dentro | Não, o próprio `null` do texto serve |

Mesmo com embrulho, funciona igual. É só um objeto pequeno a mais. Não deixe de usar por isso.

## Onde vale a pena

- **Ids**: `IdDoCao`, `IdDoTutor`.
- **Dinheiro**: `Centavos`.
- **Unidades**: `Metros`, `Minutos`. O próprio Kotlin faz isso com `Duration`: você escreve `30.minutes`, e não um número sem unidade.
- **Textos com regra**: `Email`, `Telefone`.

> [!nao] Não embrulhe tudo
>
> `NomeDoCao`, `CorDaColeira` e `ApelidoDoTutor` somam conversão e leitura sem impedir erro nenhum. Embrulhe onde a troca é **possível e cara**.

Se são **dois ou mais** campos, use [data class](/conceitos/data-class-em-kotlin). O Kotlin 2.5.0 traz, como experimento, value classes com vários campos, a caminho do que o próprio Java prepara. Ainda não use em aplicativo de verdade.

> [!atencao] O id do banco e o do servidor
>
> Aplicativo que funciona sem internet costuma ter **dois** ids para a mesma coisa: o local, criado no celular, e o do servidor, que chega depois. Os dois são números. Trocar um pelo outro é um dos defeitos mais comuns de [sincronização](/conceitos/sincronizacao-e-conflitos-em-kotlin). `IdLocal` e `IdRemoto` acabam com ele em duas linhas.
