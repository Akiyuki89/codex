> [!definicao]
>
> **Delegar** é passar a tarefa para outro. Em Kotlin, `class A(b: Interface) : Interface by b` quer dizer: “eu cumpro essa interface, e quem faz o trabalho é o `b`”. O compilador escreve todos os repasses.

> [!analogia] A secretária que atende por você
>
> No cartão está o **seu** nome e o seu telefone. Quem liga fala com a **secretária**, que marca, desmarca e confirma. Quem ligou nem percebe a diferença. De vez em quando você diz: “consulta de urgência, passe para **mim**”. O resto continua com ela.

```animacao
secretaria-que-atende-kt
```

## Sem a palavra

Queremos contar quantas buscas são feitas no repositório de cães, sem mexer nele:

```kotlin antes
interface RepositorioDeCaes {
    fun buscar(id: Int): String?
    fun todos(): List<String>
    fun salvar(nome: String)
}

class RepositorioEmMemoria : RepositorioDeCaes {
    private val caes = mutableListOf("Rex", "Bia")
    override fun buscar(id: Int) = caes.getOrNull(id)
    override fun todos() = caes.toList()
    override fun salvar(nome: String) { caes.add(nome) }
}

class ContadorNaMao(private val dentro: RepositorioDeCaes) : RepositorioDeCaes {
    var buscas = 0
        private set

    override fun buscar(id: Int): String? {
        buscas++
        return dentro.buscar(id)
    }
    override fun todos() = dentro.todos()
    override fun salvar(nome: String) = dentro.salvar(nome)
}
```

As duas últimas funções só repassam. Com uma interface de quinze funções, seriam quatorze repasses para mudar uma.

## Com `by`

```kotlin depois
class Contador(private val dentro: RepositorioDeCaes) : RepositorioDeCaes by dentro {
    var buscas = 0
        private set

    override fun buscar(id: Int): String? {
        buscas++
        return dentro.buscar(id)
    }
}

fun main() {
    val repositorio = Contador(RepositorioEmMemoria())
    repositorio.salvar("Thor")
    println(repositorio.buscar(2))
    println(repositorio.todos())
    println("Buscas: ${repositorio.buscas}")
}
```

```text
Thor
[Rex, Bia, Thor]
Buscas: 1
```

`salvar` e `todos` não aparecem, e funcionam. O que você escreve com `override` ganha do repasse.

Quem recebe um `RepositorioDeCaes` não sabe se há um contador no meio. Esse desenho se chama [Decorator](/conceitos/decorator): pôr uma camada em volta, sem abrir o original. Serve para registro, cache, permissão e medição de tempo.

## Juntar várias

```kotlin Main.kt
interface Alerta { fun avisar(texto: String) }
interface Relogio { fun hora(): Int }

class AlertaNoTerminal : Alerta {
    override fun avisar(texto: String) = println("[!] $texto")
}

class RelogioFixo(private val h: Int) : Relogio {
    override fun hora() = h
}

class Central(alerta: Alerta, relogio: Relogio) : Alerta by alerta, Relogio by relogio {
    fun conferir() {
        if (hora() >= 18) avisar("Passeio noturno: leve a lanterna")
    }
}

fun main() {
    Central(AlertaNoTerminal(), RelogioFixo(19)).conferir()
}
```

```text
[!] Passeio noturno: leve a lanterna
```

`Central` ganhou as duas habilidades, sem herdar de ninguém. É [composição](/conceitos/composicao-no-lugar-de-heranca-em-kotlin) sem o trabalho braçal.

## O objeto de dentro não sabe de nada

Aqui a delegação se separa da herança:

```kotlin Main.kt
interface Saudacao {
    fun nome(): String
    fun dizer(): String
}

class Padrao : Saudacao {
    override fun nome() = "alguém"
    override fun dizer() = "Oi, ${nome()}"
}

class Minha(dentro: Saudacao) : Saudacao by dentro {
    override fun nome() = "Rex"
}

fun main() {
    println(Minha(Padrao()).dizer())
}
```

```text
Oi, alguém
```

Você trocou `nome()`, e a saudação continuou com “alguém”. `dizer()` foi repassado ao `Padrao`, e **lá dentro** o `nome()` que existe é o dele. Com herança, sairia “Oi, Rex”. A secretária segue a agenda **dela**.

## Limites

- Só funciona com **interface**. Não dá para delegar uma classe.
- A escolha do objeto é feita na criação. Trocar a variável depois não muda para quem vai o repasse.

> [!nao] Interface enorme com by
>
> `class MinhaLista : MutableList<Cao> by lista` parece ótimo, e expõe dezenas de funções que você nem pensou: qualquer um pode chamar `clear()`. Mostre só o que faz sentido, com uma interface pequena sua.

> [!atencao] A mesma palavra, dois usos
>
> `by` aparece também em `val x by lazy { }`. Lá, quem recebe a tarefa é uma **propriedade**, e não a classe. A ideia de “outro cuida disso” é igual, e o mecanismo é outro. Veja [propriedades delegadas](/conceitos/propriedades-delegadas-em-kotlin).
