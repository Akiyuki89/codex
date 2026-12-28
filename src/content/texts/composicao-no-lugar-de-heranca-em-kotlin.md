> [!definicao]
>
> **Composição** é montar uma classe **com outras dentro**: ela **tem** peças e pede o trabalho a elas. Na herança, a classe **é** um caso da outra, e recebe tudo o que vem junto.

> [!analogia] A mochila com itens trocáveis
>
> O passeador leva uma mochila: garrafa, guia, saquinho. Hoje choveu? Sai o boné e entra a capa. Cada item é uma coisa separada. Herança seria uma roupa **costurada** com tudo dentro: para trocar o bolso, é preciso refazer a roupa.

```animacao
mochila-trocavel-kt
```

## A árvore que não fecha

Começa inocente:

```text
Passeio
├── PasseioComFoto
├── PasseioComAviso
└── PasseioComDesconto
```

E no dia em que um passeio tem foto **e** aviso? `PasseioComFotoEAviso`. Com desconto também? Três opções geram **oito** combinações, e a cada opção nova o número dobra. Como só existe **uma** mãe por classe, nada se aproveita direito.

## Peças

Cada assunto vira uma interface pequena. O passeio **recebe** as que vai usar:

```kotlin Pecas.kt
interface AoTerminar {
    fun executar(cao: String, minutos: Int)
}

class EnviarFoto : AoTerminar {
    override fun executar(cao: String, minutos: Int) = println("Foto do $cao enviada")
}

class AvisarTutor(private val tutor: String) : AoTerminar {
    override fun executar(cao: String, minutos: Int) =
        println("$tutor, o $cao voltou depois de $minutos min")
}

class Passeio(private val cao: String, private val aoTerminar: List<AoTerminar>) {
    fun concluir(minutos: Int) = aoTerminar.forEach { it.executar(cao, minutos) }
}
```

```kotlin Main.kt
fun main() {
    val completo = Passeio("Rex", listOf(EnviarFoto(), AvisarTutor("Ana")))
    val discreto = Passeio("Bia", emptyList())

    completo.concluir(30)
    discreto.concluir(45)
}
```

```text
Foto do Rex enviada
Ana, o Rex voltou depois de 30 min
```

- Nova opção? Uma classe nova, e `Passeio` **não muda**.
- As oito combinações viraram uma **lista**.
- Dá para decidir durante o uso, conforme a preferência do tutor.

## Testar fica curto

```kotlin PasseioTest.kt
class Anotador : AoTerminar {
    val chamadas = mutableListOf<String>()
    override fun executar(cao: String, minutos: Int) { chamadas.add("$cao/$minutos") }
}

fun main() {
    val anotador = Anotador()
    Passeio("Rex", listOf(anotador)).concluir(30)
    check(anotador.chamadas == listOf("Rex/30"))
    println("ok")
}
```

```text
ok
```

Nenhuma foto foi enviada, e nenhum tutor recebeu mensagem. A peça de mentira só anotou.

## Pergunte antes de herdar

| Pergunta | Resposta | Caminho |
| --- | --- | --- |
| É **mesmo** um caso daquele tipo, sempre? | Sim | Herança pode servir |
| Só quero usar uma função de lá | Sim | Composição |
| Pode mudar enquanto o programa roda? | Sim | Composição |
| Preciso de duas famílias ao mesmo tempo | Sim | Composição |
| São três ou quatro casos fechados | Sim | [sealed](/conceitos/sealed-class-e-sealed-interface-em-kotlin) |

> [!sim] Onde a herança continua certa
>
> Quando a biblioteca pede: uma tela **é** uma `ComponentActivity`. Em famílias seladas. E em exceções, que precisam ter `Exception` como mãe.

> [!nao] Compor sem necessidade
>
> Uma classe com doze peças no construtor também está errada, só que de outro jeito. Se ela precisa de doze ajudantes, faz coisas demais. Divida.

## O preço da composição

Se a classe precisa oferecer as mesmas funções da peça, você acaba escrevendo uma porção de repasses: `fun abrir() = porta.abrir()`. É chato, e o Kotlin tem uma palavra que faz isso por você: [`by`](/conceitos/delegacao-com-by-em-kotlin).

> [!atencao] O Compose inteiro é composição
>
> No Android antigo, um botão com ícone herdava de `Button`, que herdava de `TextView`, que herdava de `View`, com dezenas de milhares de linhas no caminho. No Jetpack Compose não há herança de telas: um botão é uma função que recebe **conteúdo**, e você põe dentro o que quiser. Por isso o nome.
