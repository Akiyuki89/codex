> [!definicao]
>
> Um projeto multiplataforma tem três partes: o módulo **compartilhado**, dividido em pastas por destino, os **aplicativos**, um por plataforma, e o projeto do **Xcode** para o iPhone. Cada pasta por destino se chama **source set** (conjunto de fontes).

> [!analogia] O armário dos irmãos
>
> No armário do quarto, a prateleira **do meio** é dos três: toalhas, cobertor. De cada lado, uma **porta** é de um só. O que é de todos fica no meio, e ninguém compra três cobertores. Quem guarda a chuteira no meio incomoda os outros. E a mochila da escola fica **fora** do armário, pronta para sair.

```animacao
armario-dos-irmaos-kt
```

## O projeto inteiro

```arvore
passeador/
├── settings.gradle.kts
├── gradle/
│   └── libs.versions.toml  # versões num lugar só
├── compartilhado/
│   ├── build.gradle.kts  # os alvos
│   └── src/
│       ├── commonMain/  # vale para todos
│       ├── commonTest/  # testes de todos
│       ├── androidMain/  # só Android
│       └── iosMain/  # só iPhone
├── telas/  # Compose para todos
├── androidApp/  # Activity e manifesto
├── desktopApp/  # janela do computador
└── iosApp/  # projeto do Xcode, em Swift
```

- **`compartilhado`** é o armário. É uma biblioteca, e sozinho não abre nada.
- **`androidApp`** e **`desktopApp`** são as mochilas: a `MainActivity`, o ícone, o manifesto, e só.
- **`iosApp`** não é do Gradle. Abre no Xcode, e lá dentro há um passo que chama o Gradle para montar a parte em Kotlin.

Em projetos mais antigos, você verá tudo num módulo só, chamado `composeApp` ou `shared`. Com o Android Gradle Plugin 9 em diante, o aplicativo Android **tem de ficar** num módulo separado do código comum.

## Os source sets formam uma árvore

```arvore
commonMain/
├── androidMain/
├── jvmMain/
├── webMain/
│   ├── jsMain/
│   └── wasmJsMain/
└── nativeMain/
    ├── linuxX64Main/
    └── iosMain/
        ├── iosArm64Main/
        └── iosSimulatorArm64Main/
```

O desenho é de parentesco: no disco, as pastas ficam lado a lado, todas em `src/`. Quem está **mais fundo** enxerga quem está acima, e nunca o contrário. O `iosMain` usa tudo do `commonMain`. O `commonMain` não sabe que existe iPhone. (Entre `nativeMain` e `iosMain` há ainda o `appleMain`, útil para quem também atende o Mac.)

Você não cria essas pastas do meio. Basta declarar os alvos, e o plugin monta a árvore.

## O arquivo do módulo comum

```kotlin compartilhado/build.gradle.kts
plugins {
    kotlin("multiplatform")
    kotlin("plugin.serialization")
}

kotlin {
    jvm()
    listOf(iosArm64(), iosSimulatorArm64()).forEach {
        it.binaries.framework {
            baseName = "Compartilhado"
            isStatic = true
        }
    }

    sourceSets {
        commonMain.dependencies {
            implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:1.11.0")
            implementation("org.jetbrains.kotlinx:kotlinx-serialization-json:1.13.0")
        }
        jvmMain.dependencies {
            implementation("io.ktor:ktor-client-okhttp:3.6.3")
        }
        iosMain.dependencies {
            implementation("io.ktor:ktor-client-darwin:3.6.3")
        }
        commonTest.dependencies {
            implementation(kotlin("test"))
        }
    }
}
```

Cada source set tem as **suas** dependências. O [Ktor Client](/conceitos/ktor-client) mostra bem: o miolo é comum, e o motor de rede é de cada lado, o OkHttp de um e o `NSURLSession` da Apple do outro.

O `framework` é o pacote que o Xcode entende. O nome dele é o que aparece no `import` do Swift.

Para o Android, some o plugin `com.android.kotlin.multiplatform.library` e um bloco `android { }`, com o `namespace` e as versões do SDK.

## Um módulo ou dois?

| Situação | Organize assim |
| --- | --- |
| Todas as telas em Compose | Um módulo só pode bastar |
| iPhone com telas em SwiftUI | `compartilhado` (lógica) e `telas` (Compose), separados |
| Há também um servidor em Kotlin | Mais um, `nucleo`, com modelos e validação que cliente e servidor usam |

A separação evita levar o Compose inteiro para um aplicativo de iPhone que não o usa.

## Comandos do dia a dia

```bash Terminal
./gradlew :compartilhado:jvmTest                 # testes na JVM, os mais rápidos
./gradlew :compartilhado:allTests                # em todos os alvos que a máquina roda
./gradlew :compartilhado:iosSimulatorArm64Test   # só num Mac
```

Num Linux ou Windows, o Gradle **compila** o Kotlin do iPhone e aponta erros de tipo, mas não monta o pacote nem roda os testes. No servidor de testes do time, use uma máquina Linux para a maior parte e uma com macOS só para a parte da Apple, que custa mais.

> [!nao] Tudo no comum “por garantia”
>
> Uma classe que só o Android usa não precisa estar em `commonMain`. Lá, ela perde acesso às bibliotecas do Android e obriga a inventar `expect` sem motivo. Comece no lado que precisa, e suba quando o segundo lado pedir.

> [!atencao] Deixe o assistente montar
>
> O site **kmp.jetbrains.com** e o plugin Kotlin Multiplatform da IDE geram o projeto com os módulos já separados. Gere um, compare com o seu e copie as diferenças. Escrever do zero, só para aprender.
