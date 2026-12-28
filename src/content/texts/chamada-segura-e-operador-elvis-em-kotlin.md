> [!definicao]
>
> A **chamada segura**, escrita `?.`, usa o valor **se ele existir**; se não, devolve `null` sem quebrar. O **operador Elvis**, escrito `?:`, diz **o que usar no lugar** quando o da esquerda é `null`.

> [!analogia] O entregador e o vizinho
>
> O entregador toca a campainha. Tem alguém? Entrega. Não tem? Ele **não arromba a porta**: segue em frente. Isso é o `?.`. Se você deixou um bilhete “na minha falta, **com a vizinha**”, ele sabe onde deixar. A vizinha é o `?:`.

```animacao
entregador-e-vizinho-kt
```

## Tocar a campainha

```kotlin Main.kt
data class Tutor(val nome: String, val telefone: String?)
data class Cao(val nome: String, val tutor: Tutor?)

fun main() {
    val rex = Cao("Rex", Tutor("Ana", "99999-1111"))
    val bia = Cao("Bia", tutor = null)

    println(rex.tutor?.telefone?.length)
    println(bia.tutor?.telefone?.length)
}
```

```text
10
null
```

A corrente **para no primeiro que faltar**, e o resultado é `null`. Sem ela, seriam dois `if` encaixados.

Como a resposta pode ser `null`, o tipo dela também tem interrogação: `Int?`.

## Deixar com a vizinha

```kotlin Main.kt
data class Cao(val nome: String, val apelido: String?)

fun main() {
    val rex = Cao("Rex", null)
    val bia = Cao("Bia", "Bibi")

    println(rex.apelido ?: rex.nome)
    println(bia.apelido ?: bia.nome)

    val letras = rex.apelido?.length ?: 0
    println(letras)
}
```

```text
Rex
Bibi
0
```

Agora o tipo de `letras` é `Int`, sem interrogação: a falta foi **resolvida**.

O nome vem do Elvis Presley. Deite a cabeça para a esquerda e olhe `?:`. São dois olhos e o topete.

## Sair cedo

Do lado direito do `?:` cabe também `return` ou `throw`. É o uso mais elegante:

```kotlin Main.kt
data class Tutor(val nome: String, val telefone: String?)

fun ligar(tutor: Tutor?): String {
    val quem = tutor ?: return "Cão sem tutor"
    val numero = quem.telefone ?: return "${quem.nome} não deixou telefone"
    return "Ligando para $numero"
}

fun main() {
    println(ligar(null))
    println(ligar(Tutor("Ana", null)))
    println(ligar(Tutor("Beto", "98888-2222")))
}
```

```text
Cão sem tutor
Ana não deixou telefone
Ligando para 98888-2222
```

Cada linha confere uma coisa e **vai embora** se faltar. O que sobra embaixo é o caminho feliz, sem nenhum `?`. Compare com três `if` um dentro do outro.

## Fazer algo só se existir

```kotlin Main.kt
fun main() {
    val apelido: String? = "Rexinho"
    val vazio: String? = null

    apelido?.let { println("Bordar na coleira: $it") }
    vazio?.let { println("Isto não aparece") }
}
```

```text
Bordar na coleira: Rexinho
```

O `let` recebe o valor já garantido, com o nome `it`. Se for `null`, o bloco nem roda. Ele tem irmãos, explicados em [let, run, with, apply e also](/conceitos/let-run-with-apply-e-also-em-kotlin).

## Onde se erra

**O Elvis só olha para `null`.** Texto vazio não é `null`:

```kotlin Main.kt
fun main() {
    val digitado = ""
    println("[${digitado.ifBlank { "Sem nome" }}]")
    val x: String? = digitado
    println("[${x ?: "Sem nome"}]")
}
```

```text
[Sem nome]
[]
```

Para campo de formulário, `ifBlank` ou `ifEmpty` costuma ser o que você quer.

**O `let` com Elvis pode enganar.** Em `valor?.let { salvar(it) } ?: mostrarErro()`, o erro aparece quando `valor` é nulo **e também** quando `salvar` devolve `null`. Se são duas situações, escreva o `if`.

> [!nao] Esconder problema com valor reserva
>
> `precoDoServidor ?: 0` faz o passeio sair **de graça** no dia em que o servidor falhar. Valor reserva é para quando ele é **verdadeiro**: “sem apelido, uso o nome”. Se a falta é um erro, mostre o erro.

> [!atencao] Muitos pontos de interrogação contam uma história
>
> `pedido?.cao?.tutor?.endereco?.rua` funciona, e quer dizer que quatro coisas podem faltar. Será mesmo? Em geral, um passeio **sempre** tem cão, e o tipo está errado. Corrija o tipo na origem, e três interrogações somem de cada tela.
