> [!definicao]
>
> **Kotlin** é uma linguagem que roda na JVM, ao lado do Java. As duas são compiladas para o mesmo formato e podem viver no mesmo projeto, uma usando as classes da outra.

> [!analogia] Dois sotaques
>
> Uma brasileira e um português trabalham na mesma cozinha. Conversam o dia inteiro, sem tradutor. Ela diz “geladeira”, ele diz “frigorífico”, e os dois abrem a mesma porta. De vez em quando, uma palavra **engana**: soa igual e quer dizer outra coisa. É ali que o prato sai errado. Por isso, nas palavras traiçoeiras, eles combinam antes.

```animacao
dois-sotaques-java
```

## Juntas

Uma classe em Java:

```java src/Cadastro.java
public class Cadastro {
    public static String telefone(String cliente) {
        return cliente.equals("Bia") ? "11 98888-0000" : null;      // a Eva não tem
    }
}
```

O resto em Kotlin, chamando a de cima:

```kotlin src/Cantina.kt
data class Item(val nome: String, val centavos: Int)

data class Pedido(val cliente: String, val itens: List<Item>) {
    val total get() = itens.sumOf { it.centavos }
    fun com(item: Item) = copy(itens = itens + item)
}

fun aviso(p: Pedido): String {
    val telefone: String? = Cadastro.telefone(p.cliente)
    return "${p.cliente}, total ${p.total}: ${telefone?.let { "ligar para $it" } ?: "sem telefone"}"
}

fun main() {
    val p = Pedido("Bia", listOf(Item("bolo", 1250))).com(Item("suco", 800))
    println(aviso(p))
    println(aviso(p.copy(cliente = "Eva")))
}
```

E o Java usando a classe do Kotlin:

```java src/DeVolta.java
void main() {
    var p = new Pedido("Rui", java.util.List.of(new Item("torta", 1500)));
    IO.println(p.getCliente() + " " + p.getTotal() + " " + p.equals(p.com(new Item("café", 300))));
}
```

```text saída
Bia, total 2050: ligar para 11 98888-0000
Eva, total 2050: sem telefone
Rui 1500 false
```

Para o Java, `val total` virou `getTotal()`. As duas não percebem que são de linguagens diferentes.

## O que muda de verdade

| | Java 25 | Kotlin |
| --- | --- | --- |
| Pode ser nulo? | Qualquer um pode | Só o que tem `?` no tipo |
| Dado com igualdade pronta | `record` | `data class`, com `copy` |
| Valor padrão no parâmetro | Não tem | `fun f(taxa: Int = 0)` |
| Acrescentar método a uma classe alheia | Não | Função de extensão |
| Exceção obrigatória de tratar | Sim, as verificadas | Não existe |
| Muitas esperas ao mesmo tempo | Threads virtuais | Corrotinas (e threads virtuais também) |

Várias vantagens antigas do Kotlin chegaram ao Java: `record`, `switch` com padrões, blocos de texto, `var`. A que não chegou é o **nulo no tipo**.

## Onde arranha

O Kotlin promete avisar sobre nulos. Mas o Java não diz se `telefone` pode ser nulo. Se você esquecer o `?` ao receber o valor:

```kotlin src/Fronteira.kt
fun main() {
    val telefone: String = Cadastro.telefone("Eva")      // sem o ?
    println(telefone.length)
}
```

```text saída
compilou
Exception in thread "main" java.lang.NullPointerException: telefone(...) must not be null
```

Compilou sem reclamar e quebrou ao rodar. O tipo que vem do Java sem informação chama-se **tipo de plataforma**. O remédio é contar a verdade no lado Java, com as anotações do JSpecify (`@NullMarked` no pacote, `@Nullable` onde pode faltar). O Spring 7 já anotou o código dele assim, e o Kotlin as respeita.

## Com o Spring Boot

Funciona muito bem, e o start.spring.io oferece Kotlin. Duas particularidades:

- As classes em Kotlin são **fechadas** por padrão, e o Spring precisa estendê-las. O plugin `kotlin-spring` as abre
- Entidade do JPA pede construtor vazio. O plugin `kotlin-jpa` o cria. E não use `data class` nelas: a igualdade por todos os campos, junto com relações carregadas depois, dá problema

## Trocar ou não?

- A equipe já gosta de Kotlin, ou faz também Android: faz sentido
- O projeto em Java vai bem: um Java novo rende quase o mesmo, sem treinar ninguém
- Quer experimentar: comece pelos **testes**, em um módulo só. Não há risco para quem usa

E uma linguagem por módulo. Meio a meio, no mesmo pacote, deixa a compilação mais lenta e a leitura cansativa.

- [ ] O que vem do Java é tratado como possível nulo
- [ ] O pacote Java está com `@NullMarked`
- [ ] Os plugins do Spring e do JPA estão no build
- [ ] A equipe inteira lê as duas

> [!nao] Para o seu emprego
>
> Java abre mais portas no back-end. Kotlin domina o Android. Quem sabe bem uma aprende a outra em poucas semanas.

> [!atencao] Converter com um clique
>
> A IDE transforma Java em Kotlin, e o resultado compila cheio de `!!`, que quer dizer “confie em mim, não é nulo”. É o Java com outra roupa. Revise.
