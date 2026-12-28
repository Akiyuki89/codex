> [!definicao]
>
> **Pegadas** é a parte do Passeador que grava o trajeto. O passeador aperta “Começar”, põe o celular no bolso e anda duas horas com o Rex. No fim, a família vê o desenho do caminho e recebe a conta. Parece pouco. Só que, no meio disso, o sinal some, o GPS erra e o Android pode **encerrar o aplicativo** sem avisar.

> [!analogia] O alpinista e os grampos
>
> Quem escala uma parede de pedra não confia só nas mãos. A cada trecho, finca um **grampo** na rocha e passa a corda por ele. Se escorregar, não volta ao chão: cai até o **último grampo**. Fincar a cada palmo cansa e atrasa. Fincar um só, lá embaixo, não salva ninguém. A arte está em escolher a distância.

```animacao
grampo-do-alpinista-kt
```

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Morte no meio | O sistema precisa de memória e encerra o aplicativo. O trajeto estava em uma lista | Grampos: um lote de pontos no disco a cada cinco segundos |
| GPS que erra | Com o cão parado, os pontos dançam e viram quilômetros | Um filtro que só aceita passo de verdade |
| Resposta perdida | O servidor recebeu, o “ok” não voltou, e o trecho vai de novo | Pontos numerados: o servidor diz qual é o próximo |
| Conta dupla | O celular mostra um valor, e o servidor cobra outro | A mesma regra, no mesmo arquivo, nos dois lados |
| Volume | 7.200 pedidos à rede e 7.200 pontos na tela | Lotes, formato compacto e desenho simplificado |

Cada ideia já apareceu na trilha. O desafio é que elas trabalhem **juntas**. Um exemplo: gravar em lotes ajuda no volume e piora a morte no meio. É preciso decidir quanto se aceita perder.

## O caminho de um ponto

**Do satélite à conta**

```fluxo
O GPS entrega um ponto por segundo
O gravador junta cinco e grava no disco | só depois disso o ponto vale
A tela mostra a distância e o desenho
O carteiro leva os pontos, em lotes de até 500
O servidor refaz a conta com a mesma regra
O recibo chega, e os pontos saem do celular
```

## As pastas

```arvore
pegadas/
├── dominio/  # as regras: distância, preço, desenho
├── contrato/  # o que viaja na rede
├── aplicacao/  # gravar e entregar, sem saber onde nem como
├── dados/  # Room e Ktor Client
├── servidor/  # a central, em Ktor
├── app/  # Android: GPS, serviço e telas
├── provas/  # caos, morte de verdade e medição
├── gradle/
│   └── libs.versions.toml  # as versões
├── build.gradle.kts
├── gradle.properties
└── settings.gradle.kts
```

São sete [módulos do Gradle](/conceitos/projeto-em-varios-modulos-em-kotlin). Só um, o `app`, conhece o Android. Os outros seis são Kotlin comum.

## Preparar

Crie no [Android Studio](/conceitos/android-studio-e-o-primeiro-aplicativo) um projeto sem Activity, chamado Pegadas. Ele já traz o Gradle dentro. Depois, troque estes quatro arquivos:

```kotlin settings.gradle.kts
pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode = RepositoriesMode.FAIL_ON_PROJECT_REPOS
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "Pegadas"
include(":dominio", ":contrato", ":aplicacao", ":dados", ":servidor", ":app", ":provas")
```

```toml gradle/libs.versions.toml
[versions]
agp = "9.5.3"
kotlin = "2.5.0"
ksp = "2.3.16"
coroutines = "1.11.0"
serialization = "1.13.0"
room = "3.0.3"
sqlite = "2.7.1"
ktor = "3.6.3"
composeBom = "2026.12.00"
lifecycle = "2.11.1"
work = "2.12.0"

[libraries]
coroutines-core = { module = "org.jetbrains.kotlinx:kotlinx-coroutines-core", version.ref = "coroutines" }
coroutines-android = { module = "org.jetbrains.kotlinx:kotlinx-coroutines-android", version.ref = "coroutines" }
coroutines-test = { module = "org.jetbrains.kotlinx:kotlinx-coroutines-test", version.ref = "coroutines" }
serialization-json = { module = "org.jetbrains.kotlinx:kotlinx-serialization-json", version.ref = "serialization" }
room-runtime = { module = "androidx.room3:room3-runtime", version.ref = "room" }
room-compiler = { module = "androidx.room3:room3-compiler", version.ref = "room" }
sqlite-bundled = { module = "androidx.sqlite:sqlite-bundled", version.ref = "sqlite" }
sqlite-framework = { module = "androidx.sqlite:sqlite-framework", version.ref = "sqlite" }
ktor-client-core = { module = "io.ktor:ktor-client-core", version.ref = "ktor" }
ktor-client-okhttp = { module = "io.ktor:ktor-client-okhttp", version.ref = "ktor" }
ktor-client-auth = { module = "io.ktor:ktor-client-auth", version.ref = "ktor" }
ktor-client-content = { module = "io.ktor:ktor-client-content-negotiation", version.ref = "ktor" }
ktor-json = { module = "io.ktor:ktor-serialization-kotlinx-json", version.ref = "ktor" }
ktor-server-netty = { module = "io.ktor:ktor-server-netty", version.ref = "ktor" }
ktor-server-auth = { module = "io.ktor:ktor-server-auth", version.ref = "ktor" }
ktor-server-content = { module = "io.ktor:ktor-server-content-negotiation", version.ref = "ktor" }
ktor-server-status = { module = "io.ktor:ktor-server-status-pages", version.ref = "ktor" }
ktor-server-test = { module = "io.ktor:ktor-server-test-host", version.ref = "ktor" }
logback = "ch.qos.logback:logback-classic:1.6.10"
core-ktx = "androidx.core:core-ktx:1.20.0"
activity-compose = "androidx.activity:activity-compose:1.13.1"
compose-bom = { module = "androidx.compose:compose-bom", version.ref = "composeBom" }
compose-foundation = { module = "androidx.compose.foundation:foundation" }
compose-material3 = { module = "androidx.compose.material3:material3" }
compose-ui-test = { module = "androidx.compose.ui:ui-test-junit4" }
lifecycle-compose = { module = "androidx.lifecycle:lifecycle-runtime-compose", version.ref = "lifecycle" }
work-runtime = { module = "androidx.work:work-runtime-ktx", version.ref = "work" }
work-testing = { module = "androidx.work:work-testing", version.ref = "work" }
robolectric = "org.robolectric:robolectric:4.18.1"
androidx-junit = "androidx.test.ext:junit-ktx:1.3.0"

[plugins]
android-application = { id = "com.android.application", version.ref = "agp" }
kotlin-jvm = { id = "org.jetbrains.kotlin.jvm", version.ref = "kotlin" }
kotlin-serialization = { id = "org.jetbrains.kotlin.plugin.serialization", version.ref = "kotlin" }
kotlin-compose = { id = "org.jetbrains.kotlin.plugin.compose", version.ref = "kotlin" }
ksp = { id = "com.google.devtools.ksp", version.ref = "ksp" }
room = { id = "androidx.room3", version.ref = "room" }
```

```kotlin build.gradle.kts
plugins {
    alias(libs.plugins.android.application) apply false
    alias(libs.plugins.kotlin.jvm) apply false
    alias(libs.plugins.kotlin.serialization) apply false
    alias(libs.plugins.kotlin.compose) apply false
    alias(libs.plugins.ksp) apply false
    alias(libs.plugins.room) apply false
}

subprojects {
    plugins.withId("org.jetbrains.kotlin.jvm") {
        extensions.configure<org.jetbrains.kotlin.gradle.dsl.KotlinJvmProjectExtension> {
            compilerOptions.jvmTarget = org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17
        }
        extensions.configure<JavaPluginExtension> {
            sourceCompatibility = JavaVersion.VERSION_17
            targetCompatibility = JavaVersion.VERSION_17
        }
        dependencies {
            "testImplementation"(kotlin("test-junit"))
            "testImplementation"(rootProject.libs.coroutines.test)
        }
        tasks.withType<Test>().configureEach {
            testLogging { events("passed", "failed") }
        }
    }
}
```

```properties gradle.properties
android.useAndroidX=true
org.gradle.caching=true
org.gradle.jvmargs=-Xmx2g
```

O que olhar:

- **`subprojects`** dá aos módulos comuns o mesmo alvo, Java 17, e as mesmas ferramentas de teste. Em um projeto maior, isso viraria um [convention plugin](/conceitos/convention-plugins-do-gradle-em-kotlin).
- **`FAIL_ON_PROJECT_REPOS`** impede que um módulo busque bibliotecas em outro endereço, escondido.
- **`gradle.caching`** guarda o resultado de cada tarefa. Mexeu só na tela? As regras não são compiladas de novo.

Cada módulo tem ainda um `build.gradle.kts` próprio, que aparece no artigo dele.

## Os comandos

Com todos os arquivos no lugar:

```bash
./gradlew test             # todos os testes
./gradlew :provas:morte    # mata o gravador dez vezes
./gradlew :provas:run      # mede
PASSEADOR_EMAIL=ana@x.com PASSEADOR_SENHA=segredo ./gradlew :servidor:run
```

O primeiro inclui os testes do `app`, que precisam do Android SDK instalado pelo Android Studio.

## Aonde queremos chegar

Medimos o nosso jeito contra o jeito que quase todo mundo escreve na primeira versão. Foi em um **notebook**, com um passeio inventado de duas horas. Não são números de celular:

| Situação | Ingênua | Nossa |
| --- | --- | --- |
| Distância de um passeio de 7.249 m | 26.785 m | 7.896 m |
| Gravar os 7.200 pontos | 3,0 s | 0,8 s |
| Mandar tudo | 612 KB em 7.200 pedidos | 49 KB em 15 pedidos |
| Pontos no desenho | 7.200 | 787 |

E o número mais importante: matamos o gravador **dez vezes**, com `kill -9`, que não dá tempo para nada. A maior perda foi de **cinco pontos**, cinco segundos de passeio. [O último artigo](/conceitos/pegadas-com-kotlin-desempenho-e-entrega) mostra como medir e o que **não** melhorou.

> [!nao] Guardar tudo e gravar no fim
>
> Uma lista na memória e um `salvar()` no botão “Encerrar” funcionam em toda demonstração. Na rua, com o celular no bolso por duas horas, a lista some junto com o aplicativo. O passeio que mais importa é o longo, e é ele que se perde.

> [!atencao] Leia na ordem
>
> Cada artigo resolve um perigo e mostra os arquivos que faltam, inteiros. Só os testes e a medição aparecem em trechos. Rodamos as regras, o banco, o servidor e o caos no computador, e as telas em um [Android simulado](/conceitos/testes-com-robolectric-em-kotlin). Em celular de verdade, não.
