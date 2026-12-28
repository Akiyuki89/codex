> [!definicao]
>
> Um **convention plugin** (plugin de convenção) é um plugin do Gradle escrito por **você**, para o seu projeto. Ele junta o que todos os módulos repetem: versão do Android, Compose ligado, bibliotecas de sempre. Cada módulo diz “sou uma funcionalidade”, e herda o combinado.

> [!analogia] O manual da franquia
>
> A primeira lanchonete decidiu tudo: cor da parede, tamanho do pão, uniforme. Abrindo a vigésima, ninguém decide de novo nem copia de memória. Há um **manual**. A loja nova diz “sou da franquia” e escreve só o que é dela: o endereço e o horário. Mudou o uniforme? Muda-se o manual, e as vinte lojas seguem.

```animacao
manual-da-franquia-kt
```

## Antes

Este bloco, em **cada** módulo:

```kotlin agenda/build.gradle.kts (antes)
plugins {
    alias(libs.plugins.android.library)
    alias(libs.plugins.kotlin.compose)
}

android {
    namespace = "br.com.passeador.agenda"
    compileSdk = 37
    defaultConfig { minSdk = 26 }
    buildFeatures { compose = true }
}

dependencies {
    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.compose.material3)
}
```

Com vinte módulos, subir o `compileSdk` são vinte edições. Um deles vai ficar para trás, e ninguém percebe até o erro estranho aparecer.

## O projeto build-logic

```arvore
Passeador/
├── settings.gradle.kts
├── build-logic/
│   ├── settings.gradle.kts
│   ├── build.gradle.kts
│   └── src/main/kotlin/
│       └── passeador.funcionalidade.gradle.kts  # o plugin
├── agenda/build.gradle.kts
└── cao/build.gradle.kts
```

O nome do arquivo **é** o nome do plugin. Primeiro, avise o Gradle:

```kotlin settings.gradle.kts (trecho)
pluginManagement {
    includeBuild("build-logic")
    repositories { google(); mavenCentral(); gradlePluginPortal() }
}
```

O `build-logic` precisa enxergar o catálogo e os plugins que vai configurar:

```kotlin build-logic/settings.gradle.kts
dependencyResolutionManagement {
    repositories { google(); mavenCentral(); gradlePluginPortal() }
    versionCatalogs {
        create("libs") { from(files("../gradle/libs.versions.toml")) }
    }
}
rootProject.name = "build-logic"
```

```kotlin build-logic/build.gradle.kts
plugins {
    `kotlin-dsl`
}

dependencies {
    implementation(libs.android.gradle)
    implementation(libs.compose.gradle)
}
```

No catálogo, esses dois são **bibliotecas**, e não plugins:

```toml gradle/libs.versions.toml (trecho)
android-gradle = { module = "com.android.tools.build:gradle", version.ref = "agp" }
compose-gradle = { module = "org.jetbrains.kotlin:compose-compiler-gradle-plugin", version.ref = "kotlin" }
```

## O plugin

É um `build.gradle.kts` comum, com outro nome:

```kotlin build-logic/src/main/kotlin/passeador.funcionalidade.gradle.kts
plugins {
    id("com.android.library")
    id("org.jetbrains.kotlin.plugin.compose")
}

val libs = the<VersionCatalogsExtension>().named("libs")

android {
    namespace = "br.com.passeador." + project.name
    compileSdk = 37

    defaultConfig {
        minSdk = 26
    }

    buildFeatures {
        compose = true
    }
}

dependencies {
    implementation(platform(libs.findLibrary("androidx-compose-bom").get()))
    implementation(libs.findLibrary("androidx-compose-material3").get())
}
```

Duas diferenças: os plugins entram por `id`, sem versão, e o catálogo é lido com `findLibrary`, porque o atalho `libs.androidx...` não existe dentro de um plugin de convenção.

## Depois

O arquivo inteiro de um módulo:

```kotlin agenda/build.gradle.kts
plugins {
    id("passeador.funcionalidade")
}
```

Para conferir, pusemos uma tarefa no plugin que escreve o que cada módulo recebeu:

```text ./gradlew -q :agenda:ficha :cao:ficha
br.com.passeador.agenda: compileSdk 37, minSdk 26
br.com.passeador.cao: compileSdk 37, minSdk 26
```

Até o `namespace` saiu do nome da pasta.

## Quantos plugins?

Um para cada **tipo** de módulo, e não para cada módulo:

| Plugin | Para |
| --- | --- |
| `passeador.aplicativo` | O `:app` |
| `passeador.funcionalidade` | Biblioteca Android com Compose |
| `passeador.dados` | Biblioteca Android com KSP, Room e Hilt |
| `passeador.dominio` | Kotlin puro |

> [!nao] buildSrc para tudo
>
> O `buildSrc` é a pasta mágica mais antiga, e também funciona. Só que tudo o que está nela fica visível para **todos** os módulos, e uma mudança ali mexe com a montagem de todos. Um projeto incluído com `includeBuild` só afeta quem aplica o plugin, e pode ser aproveitado em outro repositório.

> [!atencao] Convenção sem escapatória vira prisão
>
> Um módulo que precisa de `minSdk = 28` escreve isso no **próprio** arquivo, abaixo do plugin, e vence a convenção. Deixe assim. Se três módulos fazem a mesma exceção, ela merece virar um segundo plugin. E não esconda no plugin uma dependência que só dois módulos usam: quem lê o arquivo não vai achá-la.
