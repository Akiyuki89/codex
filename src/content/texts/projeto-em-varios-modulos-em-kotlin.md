> [!definicao]
>
> Um **módulo** é uma parte do projeto que o Gradle compila **separada**, com o seu próprio arquivo de montagem. Ele só enxerga os módulos que declarou. Por isso, uma regra como “o domínio não conhece o banco” deixa de ser combinado entre pessoas e vira **erro de compilação**.

> [!analogia] Os vagões do trem
>
> Um trem não é um tubo comprido: são **vagões** engatados. O vagão-restaurante pode ser trocado na estação sem mexer no dos passageiros. Cada um tem **portas**, e só se passa por elas. E o engate tem direção: a locomotiva puxa, e o último vagão não empurra ninguém. Se um deles quebra, os outros seguem.

```animacao
vagoes-do-trem-kt
```

## Três módulos

```arvore
Passeador/
├── settings.gradle.kts  # diz quais módulos existem
├── app/  # monta tudo e abre a tela
├── dados/  # banco e rede
└── dominio/  # regras, em Kotlin puro
```

```kotlin settings.gradle.kts (trecho)
include(":app", ":dados", ":dominio")
```

O de domínio não tem nada de Android. O plugin é o de Kotlin comum:

```kotlin dominio/build.gradle.kts
plugins {
    alias(libs.plugins.kotlin.jvm)
}
```

O de dados declara que conhece o domínio:

```kotlin dados/build.gradle.kts (trecho)
dependencies {
    implementation(project(":dominio"))
}
```

O domínio não declara ninguém. A [seta da dependência](/conceitos/a-regra-da-dependencia-em-kotlin) está desenhada no Gradle.

## A parede funciona

Alguém com pressa escreve, no domínio, um `import br.com.passeador.dados.criarPasseios`:

```text
e: dominio/.../Errado.kt:3:25 Unresolved reference 'dados'.
```

Não é uma revisão de código que pega isso às seis da tarde de sexta. É o compilador.

## Portas pequenas

`public` é o padrão do Kotlin, e isso abre o módulo inteiro. Marque com **`internal`** tudo o que ninguém de fora precisa:

```kotlin dados/PasseiosNaMemoria.kt
data class Passeio(val cao: String, val inicio: Int, val minutos: Int)

interface Passeios {
    fun deHoje(): List<Passeio>
}

internal class PasseiosNaMemoria : Passeios {
    override fun deHoje() = listOf(Passeio("Rex", 480, 30))
}

fun criarPasseios(): Passeios = PasseiosNaMemoria()
```

No `app`, chamar `PasseiosNaMemoria()` dá:

```text
e: app/.../Errado.kt:3:31 Cannot access 'class PasseiosNaMemoria : Passeios': it is internal in file.
```

Ele só conhece a interface e a função que a entrega. Trocar a memória pelo Room, amanhã, não toca no `app`.

## implementation ou api?

| | Quem usa o meu módulo enxerga a dependência? | Use quando |
| --- | --- | --- |
| `implementation` | Não | Quase sempre |
| `api` | Sim | O tipo dela aparece nas **suas** funções públicas |

Se `dados` expõe uma função que devolve `Passeio`, que é do domínio, quem usa `dados` precisa conhecer `dominio`: ou você declara `api(project(":dominio"))`, ou cada um declara por conta própria. Com `api` em tudo, uma mudança pequena recompila o projeto inteiro.

## O ganho de tempo

Mudamos **uma linha dentro** da função `deHoje`, no módulo de dados, e montamos de novo:

```text
> Task :dominio:compileKotlin UP-TO-DATE
> Task :dados:compileKotlin
> Task :app:compileKotlin UP-TO-DATE
```

`UP-TO-DATE` quer dizer que não foi preciso refazer. O `app` depende de `dados` e, mesmo assim, ficou de fora: a **parte pública** não mudou. Num projeto de um módulo só, tudo seria examinado junto.

## Quanto dividir

| Sinal | O que fazer |
| --- | --- |
| Projeto novo, uma pessoa | Um ou dois módulos: `app` e `dominio` |
| Conflitos toda semana entre equipes | [Um por funcionalidade](/conceitos/modulos-por-funcionalidade-em-kotlin) |
| Montagem de minutos | Meça antes. Pode ser outra coisa |

> [!nao] Módulo chamado comum
>
> Todo projeto cria um `:comum`, e tudo cai ali. Em um ano ele tem metade do código, todos dependem dele, e qualquer mudança recompila o mundo. Prefira módulos com assunto: `:tema`, `:rede`, `:formatos`.

> [!atencao] Dependência em círculo
>
> `:agenda` precisa de `:cao`, e `:cao` passa a precisar de `:agenda`. O Gradle recusa. Não é teimosia: as duas viraram uma coisa só. Ou o pedaço em comum vai para um terceiro módulo, ou uma delas declara uma interface e recebe a outra de fora.
