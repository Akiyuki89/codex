> [!definicao]
>
> Uma **classe** é um **molde**: diz que dados uma coisa guarda e o que ela sabe fazer. Um **objeto** é uma peça feita com esse molde. O **construtor** é a lista do que você precisa entregar para a peça nascer.

> [!analogia] A forma de biscoito
>
> Com **uma** forma de estrela você faz cinquenta biscoitos. Todos têm cinco pontas, e cada um tem a sua cobertura. Pintar um de azul não pinta os outros. A forma não se come: ela só serve para fazer biscoitos. A classe é a forma, e cada objeto é um biscoito.

```animacao
forma-de-biscoito-kt
```

## O molde do cão

```kotlin Cao.kt
class Cao(val nome: String, var minutos: Int) {
    fun passear(quanto: Int) {
        minutos += quanto
    }

    fun resumo(): String = "$nome já andou $minutos minutos"
}

fun main() {
    val rex = Cao("Rex", 0)
    val bia = Cao("Bia", 10)

    rex.passear(30)
    println(rex.resumo())
    println(bia.resumo())
}
```

```text
Rex já andou 30 minutos
Bia já andou 10 minutos
```

O passeio do Rex não mexeu na Bia: são dois objetos.

- `(val nome: String, var minutos: Int)` é o **construtor primário**.
- `Cao("Rex", 0)` **cria** um objeto. Não há `new`.
- `nome` e `minutos` são **propriedades**, os dados. `passear` e `resumo` são **métodos**, as funções que moram na classe.

## Com ou sem `val`

A palavra na frente do parâmetro muda tudo:

| Escrita | O que acontece |
| --- | --- |
| `val nome: String` | Vira propriedade, só para ler |
| `var minutos: Int` | Vira propriedade, e pode mudar |
| `private val chave: String` | Propriedade que só a classe enxerga |
| `nome: String`, sem nada | Só existe **durante a criação** |

```kotlin Tutor.kt
class Tutor(nomeCompleto: String) {
    val primeiroNome = nomeCompleto.substringBefore(" ")

    fun saudar() = "Oi, $nomeCompleto"
}
```

```text
Tutor.kt:4:26: error: unresolved reference 'nomeCompleto'.
    fun saudar() = "Oi, $nomeCompleto"
                         ^^^^^^^^^^^^
```

`nomeCompleto` serviu para calcular `primeiroNome` e acabou. Se a classe precisa dele depois, falta um `val`.

## Várias maneiras de criar

Em outras linguagens, isso pede vários construtores. Aqui, quase sempre basta o [valor padrão](/conceitos/valores-padrao-e-vararg-em-kotlin):

```kotlin Passeio.kt
class Passeio(val cao: String, val minutos: Int = 30, val rota: String = "Parque")

fun main() {
    val curto = Passeio("Rex")
    val praia = Passeio("Bia", rota = "Praia")
    println("${curto.minutos} no ${curto.rota}, ${praia.minutos} na ${praia.rota}")
}
```

```text
30 no Parque, 30 na Praia
```

Quando a entrada tem **outro formato**, existe o construtor secundário. Ele é obrigado a chamar o primário, com `this(...)`:

```kotlin Horario.kt
class Horario(val hora: Int, val minuto: Int) {
    constructor(texto: String) : this(
        texto.substringBefore(":").toInt(),
        texto.substringAfter(":").toInt(),
    )
}

fun main() {
    val h = Horario("08:30")
    println(h.hora * 60 + h.minuto)
}
```

```text
510
```

Muita gente prefere uma função com nome, como `Horario.deTexto("08:30")`, dentro do [companion object](/conceitos/object-e-companion-object-em-kotlin). O nome explica o que entra, e a função pode devolver `null` se o texto for ruim. Um construtor não pode.

## Fechada por padrão

Uma classe em Kotlin **não pode ser herdada**, a não ser que você escreva `open`. É de propósito: herdar de algo que ninguém planejou é uma fonte antiga de defeito. O assunto continua em [herança e interfaces](/conceitos/heranca-e-interfaces-em-kotlin).

> [!sim] Uma classe boa
>
> Cuida de **um** assunto, recebe pelo construtor tudo de que precisa e já nasce pronta para uso.

> [!nao] Uma classe que preocupa
>
> Nasce vazia e exige chamar `configurar()`, depois `iniciar()`, nessa ordem. Quem esquecer um passo descobre na hora errada.

> [!atencao] O construtor mostra as dependências
>
> `class Agenda(private val banco: Banco, private val relogio: Relogio)` conta, na primeira linha, do que a agenda depende. No teste, você entrega um banco de mentira. Se a classe criasse o banco **por dentro**, não haveria como trocar. Essa é a ideia inteira por trás da [injeção de dependência](/conceitos/injecao-de-dependencia-com-hilt).
