> [!definicao]
>
> As **funções de escopo** recebem um objeto e um bloco `{ }`, e executam o bloco com aquele objeto **à mão**. São cinco: `let`, `run`, `with`, `apply` e `also`. Elas não fazem nada que você não faria sem elas. Só encurtam.

> [!analogia] A oficina
>
> Você deixa o carro. Algumas oficinas devolvem **o carro**, consertado: `apply` e `also`. Outras ficam com o carro e entregam **a nota**, com o resultado do exame: `let`, `run` e `with`. Antes de escolher a oficina, pergunte: “no fim eu quero o carro ou a nota?”.

```animacao
carro-ou-nota-kt
```

## As duas perguntas

| | Lá dentro é `this` | Lá dentro é `it` |
| --- | --- | --- |
| Devolve **o próprio objeto** | `apply` | `also` |
| Devolve **o resultado do bloco** | `run`, `with` | `let` |

Com **`this`**, você usa as coisas do objeto **sem prefixo**: `nome = "Rex"`. Com **`it`**, o objeto tem um nome, e você pode trocá-lo por outro melhor.

## `apply`: montar um objeto

```kotlin Main.kt
class Lembrete {
    var titulo = ""
    var hora = 0
    var repete = false
}

fun main() {
    val lembrete = Lembrete().apply {
        titulo = "Passear com o Rex"
        hora = 8
        repete = true
    }
    println("${lembrete.hora}h: ${lembrete.titulo}")
}
```

```text
8h: Passear com o Rex
```

“Crie o lembrete e **aplique** isto nele.” Volta o próprio lembrete. É muito comum no Android, onde várias classes antigas nascem vazias e são preenchidas depois.

## `also`: e, de passagem, faça isto

```kotlin Main.kt
fun main() {
    val agenda = mutableListOf("Rex", "Bia")
        .also { println("Antes: $it") }
        .apply { add("Thor") }
        .also { println("Depois: $it") }

    println(agenda.size)
}
```

```text
Antes: [Rex, Bia]
Depois: [Rex, Bia, Thor]
3
```

O `also` olha sem mexer no caminho. Serve para registrar ou conferir algo no meio de uma corrente. Se você o apagar, o resultado é o mesmo.

## `let`: só se existir, ou transformar

```kotlin Main.kt
fun buscarTelefone(tutor: String): String? =
    if (tutor == "Ana") "81 99999-1111" else null

fun main() {
    val aviso = buscarTelefone("Ana")?.let { numero -> "Ligar para $numero" }
    println(aviso)
    println(buscarTelefone("Beto")?.let { numero -> "Ligar para $numero" })
}
```

```text
Ligar para 81 99999-1111
null
```

O `?.let` roda o bloco **só se** houver valor. Repare no nome `numero` no lugar de `it`: com um nome, ninguém precisa adivinhar.

## `run` e `with`: várias coisas de um objeto

```kotlin Main.kt
data class Passeio(val cao: String, val minutos: Int, val metros: Int)

fun main() {
    val passeio = Passeio("Rex", 30, 2400)

    val resumo = with(passeio) {
        val porMinuto = metros / minutos
        "$cao andou $metros m, a $porMinuto m por minuto"
    }
    println(resumo)
}
```

```text
Rex andou 2400 m, a 80 m por minuto
```

`with(x) { }` e `x.run { }` fazem o mesmo. Use `run` quando o objeto pode ser nulo, pois dá para escrever `x?.run { }`.

## Escolha rápida

**O caminho da decisão**

```fluxo
Vou configurar um objeto novo? apply
Quero só espiar ou registrar? also
O valor pode ser nulo? ?.let
Vou calcular algo com várias partes do objeto? with
Nenhum desses? variável comum
```

## O exagero

```kotlin antes
data class Cao(val nome: String, val minutos: Int)
val cao: Cao? = Cao("Rex", 45)
cao?.let { it.minutos.let { it / 15 }.also { println("${cao.nome}: $it blocos") } }
```

```text
Rex: 3 blocos
```

Há dois `it` diferentes na mesma linha, e quem lê precisa parar para descobrir qual é qual. A versão sem truque:

```kotlin depois
data class Cao(val nome: String, val minutos: Int)
val cao: Cao? = Cao("Rex", 45)
if (cao != null) {
    val blocos = cao.minutos / 15
    println("${cao.nome}: $blocos blocos")
}
```

```text
Rex: 3 blocos
```

> [!nao] Uma dentro da outra
>
> Duas funções de escopo aninhadas já é o limite. Com `this` trocando de dono a cada bloco, `nome` pode ser do cão, do tutor ou da tela, e o compilador escolhe o **mais de dentro** sem avisar.

> [!atencao] Não custam nada para rodar
>
> As cinco são [inline](/conceitos/inline-e-reified-em-kotlin): o compilador copia o bloco no lugar da chamada, sem criar objeto. A escolha entre elas é só de **leitura**. Se a equipe discute qual usar, a resposta é a que o próximo entender sem perguntar.
