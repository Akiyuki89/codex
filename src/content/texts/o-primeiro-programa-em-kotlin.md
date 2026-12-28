> [!definicao]
>
> Todo programa em Kotlin começa pela função **`main`**. Ela é a porta de entrada: o computador procura por esse nome e executa, em ordem, o que está entre as chaves.

> [!analogia] O botão de ligar
>
> O liquidificador tem copo, lâmina e motor. Nada acontece até alguém apertar o **botão de ligar**. O seu programa pode ter centenas de funções prontas, e todas ficam paradas esperando. A `main` é o botão.

```animacao
botao-de-ligar-kt
```

## O menor programa

```kotlin passeio.kt
fun main() {
    println("Bora passear, Rex!")
}
```

```text
Bora passear, Rex!
```

Sinal por sinal:

- `fun` avisa que vem uma **função**, um bloco de ordens com nome.
- `main` é o nome combinado para o começo.
- `()` é onde entrariam dados de fora. Aqui não entra nada.
- `{ }` marca o começo e o fim das ordens.
- `println(...)` escreve na tela e pula de linha. O nome vem de *print line*, imprimir linha.
- O texto vai entre **aspas duplas**.

Não há ponto e vírgula no fim. Em Kotlin, o fim da linha já encerra a ordem.

## Uma ordem depois da outra

```kotlin passeio.kt
fun main() {
    print("Rex, ")
    print("Bia ")
    println("e Thor")
    println("Total: " + 3)
    // Esta linha é um comentário: o computador ignora
    println("Fim do dia")
}
```

```text
Rex, Bia e Thor
Total: 3
Fim do dia
```

`print` escreve e **fica na mesma linha**. Depois de `//`, tudo é recado para gente, e o compilador pula.

## Conversar com a pessoa

`readln()` espera alguém digitar e apertar Enter:

```kotlin agenda.kt
fun main() {
    println("Nome do cão?")
    val nome = readln()

    println("Quantos minutos?")
    val minutos = readln().toInt()

    println("$nome passeia $minutos minutos, ou ${minutos * 60} segundos.")
}
```

Digitando `Rex` e depois `30`:

```text
Nome do cão?
Quantos minutos?
Rex passeia 30 minutos, ou 1800 segundos.
```

O teclado sempre entrega **texto**. Para fazer conta, transforme em número com `.toInt()`. O `val` guarda o valor com um nome, assunto do [próximo módulo](/conceitos/val-e-var-em-kotlin).

E se a pessoa digitar `trinta`? O programa para com um erro:

```kotlin agenda.kt
fun main() {
    val minutos = readln().toInt()
    println(minutos)
}
```

```text digitando trinta
Exception in thread "main" java.lang.NumberFormatException: For input string: "trinta"
	at java.base/java.lang.NumberFormatException.forInputString(NumberFormatException.java:67)
	at java.base/java.lang.Integer.parseInt(Integer.java:565)
	at java.base/java.lang.Integer.parseInt(Integer.java:662)
	at AgendaKt.main(agenda.kt:2)
	at AgendaKt.main(agenda.kt)
```

O caminho seguro é `toIntOrNull()`, que devolve “nada” em vez de quebrar. Ele aparece em [tipos que aceitam null](/conceitos/tipos-que-aceitam-null-em-kotlin).

## Rodar

No **IntelliJ**, clique no triângulo verde ao lado da `main`. No **terminal**, são dois passos:

```bash
kotlinc passeio.kt -include-runtime -d passeio.jar
java -jar passeio.jar
```

```text
Bora passear, Rex!
```

O primeiro comando **compila** e cria um `.jar`, um pacote parecido com um `.zip`. O `-include-runtime` põe a biblioteca do Kotlin dentro dele, e assim o arquivo roda em qualquer computador com Java. O preço é o tamanho: este programa de três linhas ficou com quase 6 MB, praticamente tudo biblioteca.

## A `main` que você vai ver por aí

```kotlin Main.kt
fun main(args: Array<String>) {
    println("Recebi ${args.size} argumentos")
}
```

É a mesma porta, com uma janelinha: `args` traz o que foi escrito depois do nome do programa no terminal. Use só quando precisar.

> [!sim] No Android não há main
>
> Num aplicativo de celular você não escreve `main`. O sistema abre uma **tela**, a [Activity](/conceitos/activity-e-ciclo-de-vida-em-kotlin), e chama as funções dela. A ideia é a mesma: existe um ponto de entrada combinado.

> [!atencao] Onde fica essa função solta
>
> A JVM só conhece funções **dentro de classes**. Por isso o compilador cria uma classe escondida com o nome do arquivo: `passeio.kt` vira `PasseioKt`. É esse nome que aparece no relatório de erro e no comando `kotlinr -classpath passeio.jar PasseioKt`.
