> [!definicao]
>
> O [Gradle](/conceitos/gradle-em-poucas-palavras-em-kotlin) monta projetos de qualquer tipo. Quem lhe ensina a montar um **aplicativo de Android** é um plugin do Google, o **AGP** (*Android Gradle Plugin*). O **catálogo de versões** é um arquivo, `libs.versions.toml`, com o nome e a versão de tudo o que o projeto usa.

> [!analogia] A lista de telefones na geladeira
>
> Cada pessoa da casa tinha o telefone do encanador anotado no próprio caderno. Ele trocou de número, e só metade da casa corrigiu. Então a lista foi para a **porta da geladeira**: um lugar só. Mudou o número? Corrige-se ali, e todo mundo passa a ligar certo. O catálogo é essa lista, e os módulos são as pessoas da casa.

```animacao
lista-na-geladeira-kt
```

## O catálogo

```toml gradle/libs.versions.toml
[versions]
agp = "9.5.3"
kotlin = "2.5.0"
composeBom = "2026.12.00"
activityCompose = "1.13.1"
coreKtx = "1.20.0"

[libraries]
androidx-core-ktx = { module = "androidx.core:core-ktx", version.ref = "coreKtx" }
androidx-activity-compose = { module = "androidx.activity:activity-compose", version.ref = "activityCompose" }
androidx-compose-bom = { module = "androidx.compose:compose-bom", version.ref = "composeBom" }
androidx-compose-material3 = { module = "androidx.compose.material3:material3" }
androidx-compose-ui-tooling = { module = "androidx.compose.ui:ui-tooling" }
androidx-compose-ui-tooling-preview = { module = "androidx.compose.ui:ui-tooling-preview" }

[bundles]
compose = ["androidx-compose-material3", "androidx-compose-ui-tooling-preview"]

[plugins]
android-application = { id = "com.android.application", version.ref = "agp" }
kotlin-compose = { id = "org.jetbrains.kotlin.plugin.compose", version.ref = "kotlin" }
```

| Parte | Guarda |
| --- | --- |
| `[versions]` | Os números |
| `[libraries]` | As bibliotecas, apontando para um número |
| `[bundles]` | Grupos que sempre andam juntos |
| `[plugins]` | As ferramentas da montagem |

O traço vira ponto no uso: `androidx-core-ktx` se escreve `libs.androidx.core.ktx`. O nome é conferido, e o editor completa.

## O arquivo do aplicativo

```kotlin app/build.gradle.kts
plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.compose)
}

android {
    namespace = "br.com.passeador"
    compileSdk = 37

    defaultConfig {
        applicationId = "br.com.passeador"
        minSdk = 26
        targetSdk = 37
        versionCode = 1
        versionName = "1.0"
    }

    buildFeatures {
        compose = true
    }
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.activity.compose)
    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.bundles.compose)
    debugImplementation(libs.androidx.compose.ui.tooling)
}
```

- **`applicationId`** é a identidade na loja. **`namespace`** é o pacote da classe `R`. Costumam ser iguais.
- **`versionCode`** é um número inteiro que só sobe: a loja compara por ele. **`versionName`** é o que a pessoa lê.
- **`debugImplementation`** entra só na versão de depuração.

Os três números de Android estão em [versões do Android e do SDK](/conceitos/versoes-do-android-e-do-sdk).

## O BOM do Compose

O Compose é feito de dezenas de bibliotecas, e elas precisam combinar. O **BOM** (*Bill of Materials*, lista de materiais) é um pacote sem código: só diz qual versão de cada uma usar. Por isso, no catálogo, `material3` não tem número. Pergunte ao Gradle o que ele escolheu:

```bash
./gradlew :app:dependencies --configuration debugRuntimeClasspath
```

As linhas de cima da árvore, neste projeto:

```text
+--- androidx.compose.ui:ui-tooling -> 1.13.1
+--- androidx.core:core-ktx:1.20.0 (*)
+--- androidx.activity:activity-compose:1.13.1 (*)
+--- androidx.compose:compose-bom:2026.12.00
+--- androidx.compose.material3:material3 -> 1.5.0 (*)
\--- androidx.compose.ui:ui-tooling-preview -> 1.13.1 (*)
```

A seta mostra a versão que **ninguém escreveu**: veio do BOM.

## debug e release

| | `debug` | `release` |
| --- | --- | --- |
| Para quem | Você | A loja |
| Assinatura | Automática, só para teste | A sua chave |
| Otimização | Nenhuma, abre rápido no Studio | R8 encolhe e acelera |
| Comando | `./gradlew assembleDebug` | `./gradlew bundleRelease` |

Dá para criar outras variações, como uma gratuita e uma paga: veja [build types e flavors](/conceitos/build-types-e-flavors-em-kotlin).

## Se o tutorial é antigo

Desde o AGP 9, o Kotlin vem embutido. Tutoriais de antes mandam aplicar um terceiro plugin, e a montagem recusa, com a solução escrita:

```text
The 'org.jetbrains.kotlin.android' plugin is no longer required for Kotlin support since AGP 9.0.
Solution:
  - [Recommended] Migrate this project to built-in Kotlin (https://developer.android.com/r/tools/built-in-kotlin).
```

Apague a linha do plugin, e pronto.

> [!nao] Versão com sinal de mais
>
> `"1.20.+"` pega sempre a mais nova. Hoje monta, amanhã quebra, e **nada** no seu código mudou. Escreva o número exato, e suba quando você decidir.

> [!atencao] Leia o sync de cima para baixo
>
> Quando o *sync* falha, o editor pinta o projeto inteiro de vermelho, e a janela mostra vinte mensagens. Quase todas são consequência da **primeira**. Procure por `What went wrong`: a causa está na linha de baixo.
