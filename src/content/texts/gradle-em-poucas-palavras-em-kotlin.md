> [!definicao]
>
> O **Gradle** é a ferramenta que **monta** o projeto. Ele baixa as bibliotecas, chama o compilador, roda os testes e gera o pacote final. As instruções ficam no arquivo **`build.gradle.kts`**, escrito em Kotlin.

> [!analogia] O mestre de obras
>
> Você entrega uma **lista**: “quero uma casa com estas janelas, deste fornecedor”. O mestre de obras liga para o fornecedor, espera o cimento secar antes de erguer a parede e só refaz o que você mudou. Você não carrega tijolo. Você cuida da lista.

```animacao
mestre-de-obras-kt
```

## Um projeto mínimo

```arvore
passeador/
├── build.gradle.kts  # a lista do mestre de obras
├── settings.gradle.kts  # o nome do projeto
├── gradlew  # o comando, em Linux e Mac
├── gradlew.bat  # o comando, no Windows
├── gradle/
│   └── wrapper/  # qual versão do Gradle baixar
└── src/
    ├── main/
    │   └── kotlin/
    │       └── Main.kt
    └── test/
        └── kotlin/
            └── MainTest.kt
```

O código vai em `src/main/kotlin`. Os testes, em `src/test/kotlin`. O Gradle conhece essas pastas, e você não precisa dizer nada.

## A lista

```kotlin build.gradle.kts
plugins {
    kotlin("jvm") version "2.5.0"
    application
}

repositories {
    mavenCentral()
}

dependencies {
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:1.11.0")
    testImplementation(kotlin("test"))
}

kotlin {
    jvmToolchain(25)
}

application {
    mainClass = "MainKt"
}

tasks.test {
    useJUnitPlatform()
}
```

Bloco por bloco:

| Bloco | Diz |
| --- | --- |
| `plugins` | Que tipo de obra é: Kotlin para JVM, com um programa que roda |
| `repositories` | De qual loja baixar. O **Maven Central** é o depósito público mais usado |
| `dependencies` | Quais bibliotecas. `implementation` vai para o programa, e `testImplementation` só para os testes |
| `jvmToolchain` | Qual JDK usar |
| `mainClass` | Onde está a `main` |

O nome de uma biblioteca tem três partes, separadas por dois-pontos: **grupo**, **nome** e **versão**.

## Mandar trabalhar

```bash
./gradlew run
```

```text
> Task :compileKotlin UP-TO-DATE
> Task :run
Rex passeia 210 minutos por semana

BUILD SUCCESSFUL in 12s
2 actionable tasks: 1 executed, 1 up-to-date
```

Cada `Task` é uma **tarefa**. `UP-TO-DATE` quer dizer “nada mudou, não refiz”. É por isso que a primeira montagem demora e as outras não.

| Comando | Faz |
| --- | --- |
| `./gradlew run` | Roda o programa |
| `./gradlew test` | Roda os testes |
| `./gradlew build` | Compila, testa e empacota |
| `./gradlew dependencies` | Mostra a árvore de bibliotecas |
| `./gradlew clean` | Apaga o que foi gerado |

No Windows, use `gradlew.bat run`.

Quando um teste falha, a montagem **para**, e o pacote não sai:

```text
MainTest > trinta minutos por dia dao 210 na semana() FAILED
    org.opentest4j.AssertionFailedError at MainTest.kt:7

1 test completed, 1 failed
```

## Por que o `gradlew`

O `w` é de *wrapper*, embrulho. É um arquivo pequeno que fica **no projeto** e baixa a versão exata do Gradle. Assim a sua máquina, a do colega e o servidor de testes montam a casa com o mesmo mestre de obras. Guarde o `gradlew` e a pasta `gradle/wrapper` no Git. Não guarde as pastas `build` e `.gradle`.

## Biblioteca puxa biblioteca

A lista tem uma biblioteca, e o programa carrega mais. As *coroutines* pedem uma versão da biblioteca padrão do Kotlin, e o projeto pede outra:

```text ./gradlew dependencies --configuration runtimeClasspath (trecho)
\--- org.jetbrains.kotlin:kotlin-stdlib:2.2.20 -> 2.5.0 (*)
```

A seta conta a decisão: alguém pediu a 2.2.20, e o Gradle ficou com a **mais nova** da árvore, a 2.5.0. Quando o aplicativo quebra logo depois de acrescentar uma biblioteca, esse comando é o primeiro lugar para olhar.

> [!atencao] Montagem lenta não é destino
>
> O Gradle deixa um processo ligado, o *daemon*, para a próxima montagem começar quente. Desligar isso para “economizar memória” costuma piorar a espera. Em projeto grande, o ganho vem do cache e da divisão em módulos: veja [tempo de build do Gradle](/conceitos/tempo-de-build-do-gradle-em-kotlin).
