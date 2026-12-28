> [!definicao]
>
> Uma **classe abstrata** é uma classe **incompleta de propósito**. Ela traz uma parte pronta e deixa outras em aberto. Ninguém cria um objeto dela: é preciso uma **filha** que preencha o que falta.

> [!analogia] A planta com partes em aberto
>
> A construtora tem uma **planta** padrão: paredes, telhado e encanamento já definidos. No desenho está escrito “piso: a escolher” e “cor: a escolher”. Ninguém mora numa planta. Cada família escolhe o que falta, e aí a casa sai. O encanamento, ninguém precisa redesenhar.

```animacao
planta-da-casa-kt
```

## Partes prontas e partes em aberto

```kotlin Main.kt
abstract class Servico(val cao: String) {
    abstract val nome: String
    abstract fun centavos(): Int

    fun recibo(): String = "$nome para $cao: R$ ${centavos() / 100}"
}

class Passeio(cao: String, private val minutos: Int) : Servico(cao) {
    override val nome = "Passeio"
    override fun centavos() = minutos * 80
}

class Banho(cao: String) : Servico(cao) {
    override val nome = "Banho"
    override fun centavos() = 40_00
}

fun main() {
    val servicos = listOf(Passeio("Rex", 45), Banho("Bia"))
    servicos.forEach { println(it.recibo()) }
}
```

```text
Passeio para Rex: R$ 36
Banho para Bia: R$ 40
```

`recibo()` foi escrito **uma vez**. Ele usa `nome` e `centavos()`, que ainda não existiam quando foi escrito. Cada serviço preenche do seu jeito.

Um membro `abstract` já é aberto: não precisa de `open`.

## Ninguém mora na planta

```kotlin Main.kt
abstract class Servico {
    abstract fun centavos(): Int
}

class Tosa : Servico()

fun main() {
    val s = Servico()
}
```

```text
Main.kt:5:1: error: class 'Tosa' is not abstract and does not implement abstract base class member:
fun centavos(): Int
class Tosa : Servico()
^^^^^^^^^^
Main.kt:8:13: error: cannot create an instance of an abstract class.
    val s = Servico()
            ^^^^^^^^^
```

Dois erros. `Tosa` não preencheu o que faltava, e a última linha tentou criar a planta.

## Roteiro fixo, passos que mudam

O melhor uso é este: a **ordem** é sagrada, e só alguns passos variam.

```kotlin Main.kt
abstract class Sincronizacao {
    fun executar() {
        println("1. verificar internet")
        val itens = buscar()
        println("2. ${itens.size} itens de ${this::class.simpleName}")
        salvar(itens)
        println("3. registrar horário")
    }

    protected abstract fun buscar(): List<String>
    protected open fun salvar(itens: List<String>) = println("   salvos: $itens")
}

class SincronizarCaes : Sincronizacao() {
    override fun buscar() = listOf("Rex", "Bia")
}

fun main() {
    SincronizarCaes().executar()
}
```

```text
1. verificar internet
2. 2 itens de SincronizarCaes
   salvos: [Rex, Bia]
3. registrar horário
```

- `executar` não é `open`: ninguém troca a ordem.
- `buscar` é **obrigatório**.
- `salvar` tem um padrão, e **pode** ser trocado.
- `protected` esconde os passos de quem está de fora.

Esse desenho se chama *Template Method*, método-molde.

## Interface, abstrata ou aberta

| Você precisa de | Use |
| --- | --- |
| Só promessas, talvez com um padrão curto | Interface |
| Dados guardados e construtor em comum | Classe abstrata |
| Um grupo fechado de casos | [sealed](/conceitos/sealed-class-e-sealed-interface-em-kotlin) |
| Algo que já funciona sozinho e aceita ajuste | `open class`, com parcimônia |

> [!nao] A classe base que sabe de tudo
>
> Projetos antigos de Android têm uma `BaseActivity` com carregamento, aviso, login, tema e registro. Toda tela herda tudo, até o que não usa. Mexer nela dá medo. Como só se herda de **uma**, não há como sair aos poucos. Prefira peças pequenas, [combinadas](/conceitos/composicao-no-lugar-de-heranca-em-kotlin).

> [!atencao] Função no lugar da filha
>
> Se a filha só preenche **um** passo, talvez não precise de classe nenhuma. `fun sincronizar(buscar: () -> List<String>)` recebe o passo como [lambda](/conceitos/lambdas-e-funcoes-de-ordem-superior-em-kotlin). Fica menor, e dá para testar sem criar família. Deixe a classe abstrata para quando houver dois ou mais passos **e** dados em comum.
