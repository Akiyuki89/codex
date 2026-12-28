> [!definicao]
>
> Uma **função** é um bloco de ordens com **nome**. Ela recebe dados pelos **parâmetros**, faz o trabalho e pode **devolver** um resultado. Os **parâmetros com nome** deixam a chamada dizer qual valor é qual.

> [!analogia] O pedido de pizza por telefone
>
> “Quero duas, uma, cinco, trinta e oito.” Quem atende não entende nada. Agora: “**quantidade**: duas. **Bordas** recheadas: uma. **Endereço**: rua Cinco, 38”. Os mesmos dados, com **nome**. E o pedido, qualquer que seja a ordem, chega certo.

```animacao
pedido-de-pizza-kt
```

## Anatomia

```kotlin Main.kt
fun preco(minutos: Int, caes: Int): Int {
    val base = if (minutos <= 30) 25 else 40
    return base * caes
}

fun main() {
    val total = preco(45, 2)
    println("Total: R$ $total")
}
```

```text
Total: R$ 80
```

- `fun preco` dá o nome.
- `minutos: Int, caes: Int` são os **parâmetros**: o que ela precisa receber, com o tipo de cada um.
- `: Int` depois dos parênteses é o que ela **devolve**.
- `return` entrega o resultado e encerra a função.

Escrever `preco(45, 2)` é **chamar** a função. Os valores `45` e `2` são os **argumentos**.

## Numa linha só

Se o corpo é uma conta, troque as chaves por `=`:

```kotlin Main.kt
fun horas(minutos: Int): Double = minutos / 60.0

fun main() {
    println(horas(45))
}
```

```text
0.75
```

Aqui o tipo de volta pode ser [deduzido](/conceitos/inferencia-de-tipos-em-kotlin). Escreva mesmo assim nas funções que outras partes do projeto usam.

## Chamar com nome

Esta chamada compila, e está errada:

```kotlin Main.kt
fun agendar(cao: String, minutos: Int, hora: Int, comChuva: Boolean): String =
    "$cao às ${hora}h, $minutos min, chuva: $comChuva"

fun main() {
    println(agendar("Rex", 9, 30, true))
}
```

```text
Rex às 30h, 9 min, chuva: true
```

Passeio às 30 horas. Os dois números são `Int`, então o compilador não tem como saber que foram trocados. Com nomes, a troca fica impossível de não ver:

```kotlin Main.kt
fun agendar(cao: String, minutos: Int, hora: Int, comChuva: Boolean): String =
    "$cao às ${hora}h, $minutos min, chuva: $comChuva"

fun main() {
    println(agendar("Rex", hora = 9, minutos = 30, comChuva = true))
}
```

```text
Rex às 9h, 30 min, chuva: true
```

Com nome, a **ordem** deixa de importar. E `comChuva = true` diz o que um `true` solto não dizia.

| Use nomes quando | Exemplo |
| --- | --- |
| Há dois parâmetros do mesmo tipo | `hora = 9, minutos = 30` |
| O valor é `true`, `false` ou `null` | `comChuva = true` |
| A função tem quatro parâmetros ou mais | |

Numa função de um parâmetro óbvio, como `println("oi")`, o nome só atrapalha. E ele não funciona ao chamar código **Java**: os nomes não ficam gravados de forma garantida no arquivo compilado.

## Sem nada para devolver

```kotlin Main.kt
fun latir(vezes: Int) {
    repeat(vezes) { print("Au! ") }
    println()
}

fun main() {
    latir(3)
}
```

```text
Au! Au! Au! 
```

Quem não declara retorno devolve **`Unit`**, um valor que quer dizer “terminei, e não há nada para contar”. Não precisa escrever.

Existe também o **`Nothing`**, para funções que **nunca** voltam, como as que sempre lançam erro. Ele aparece em [require, check e error](/conceitos/require-check-e-error-em-kotlin).

## Uma boa função

- Faz **uma** coisa, e o nome conta qual é: `calcularPreco`, e não `processar`.
- **Recebe** o que precisa, em vez de buscar numa variável distante.
- Cabe na tela sem rolar.
- **Calcula ou mexe no mundo**, e não os dois. `preco()` devolver o número e outra função mostrar na tela permite testar a conta sem tela nenhuma.

Esse último hábito é o que separa um aplicativo testável de um que só se confere com o dedo.

> [!atencao] O parâmetro não muda
>
> Um parâmetro funciona como um `val`: `minutos = 60` dentro da função não compila. Precisa de um valor ajustado? Crie outro nome: `val cobrados = minutos.coerceAtLeast(30)`. Assim, quem lê sabe o que chegou **e** o que foi usado.
