> [!definicao]
>
> Um **build type** é o **modo de montar**: rápido e com ferramentas de depuração, ou enxuto e assinado. Um **flavor** (“sabor”) é um **produto diferente** feito do mesmo código, como o grátis e o completo. A combinação dos dois se chama **variante**, e é ela que vira um aplicativo.

> [!analogia] A sorveteria
>
> Na sorveteria você escolhe duas coisas que não têm nada a ver uma com a outra. O **sabor**: chocolate ou morango. E **onde vai**: no copinho, para provar ali no balcão, ou na casquinha, para levar. Dois sabores e dois jeitos dão quatro sorvetes, e a sorveteria não precisa de quatro máquinas. Só que, a cada sabor novo no cartaz, são **dois** sorvetes a mais para conferir de manhã.

```animacao
sorveteria-kt
```

## Debug e release

Todo projeto nasce com esses dois:

| | `debug` | `release` |
| --- | --- | --- |
| Para quem | Você | As pessoas |
| Depurador | Ligado | Desligado |
| [R8](/conceitos/r8-e-reducao-do-aplicativo-em-kotlin) | Desligado, monta depressa | Ligado, diminui o pacote |
| [Assinatura](/conceitos/assinatura-e-android-app-bundle) | Uma chave de brinquedo, criada sozinha | A sua chave |

O Passeador tem também dois produtos. O **grátis** aceita dois cães. O **completo** não tem limite.

```kotlin app/build.gradle.kts
android {
    namespace = "br.com.passeador"
    compileSdk = 37

    defaultConfig {
        applicationId = "br.com.passeador"
        minSdk = 26
        targetSdk = 37
        versionCode = 42
        versionName = "2.4.0"
    }

    buildFeatures {
        compose = true
        buildConfig = true
    }

    buildTypes {
        debug {
            applicationIdSuffix = ".debug"
            buildConfigField("String", "SERVIDOR", "\"https://teste.passeador.com.br\"")
        }
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            buildConfigField("String", "SERVIDOR", "\"https://api.passeador.com.br\"")
        }
    }

    flavorDimensions += "plano"
    productFlavors {
        create("gratis") {
            dimension = "plano"
            applicationIdSuffix = ".gratis"
            buildConfigField("int", "LIMITE_DE_CAES", "2")
        }
        create("completo") {
            dimension = "plano"
            buildConfigField("int", "LIMITE_DE_CAES", "Integer.MAX_VALUE")
        }
    }
}
```

Pedimos ao Gradle a lista das variantes, com o identificador de cada uma:

```kotlin app/build.gradle.kts (só para ver)
androidComponents {
    onVariants { println("${it.name.padEnd(16)} ${it.applicationId.get()}") }
}
```

```text ./gradlew :app:help
gratisDebug      br.com.passeador.gratis.debug
completoDebug    br.com.passeador.debug
gratisRelease    br.com.passeador.gratis
completoRelease  br.com.passeador
```

## Por que mudar o identificador

O `applicationId` é o nome do aplicativo para o aparelho e para a loja. Dois aplicativos com o mesmo nome não convivem no mesmo celular. Com o `.debug` no fim, você instala a versão em que está mexendo **ao lado** da que usa todo dia.

O `namespace` é outra coisa: é o pacote do seu código, e fica **igual** em todas.

> Serviços que conferem o identificador, como mapas, login e [avisos do Firebase](/conceitos/notificacoes-push-com-firebase-em-kotlin), precisam conhecer também o `.debug`. É a causa mais comum do “só funciona na versão da loja”.

## O que muda de uma para outra

**Um valor.** O `buildConfigField` cria uma constante. O código a lê como outra qualquer:

```kotlin LimiteDeCaes.kt
fun podeCadastrar(quantos: Int) = quantos < BuildConfig.LIMITE_DE_CAES
```

Prefira receber o número por parâmetro nas regras e ler o `BuildConfig` só na [montagem do aplicativo](/conceitos/por-que-separar-em-camadas-em-kotlin). Assim os testes não dependem da variante.

**Um arquivo.** Cada variante pode ter a sua pasta, ao lado da `main`:

```arvore
app/src/
├── main/  # o que é de todos
├── gratis/  # a tela "assine o completo" e o ícone dela
├── completo/  # a mesma tela, sem o convite
├── debug/  # ferramentas de quem desenvolve
└── release/
```

Um **recurso** (texto, cor, ícone) na pasta do flavor **substitui** o da `main`. Um arquivo **Kotlin** não substitui: a mesma função em `main` e em `gratis` dá erro de repetição. Tire-a da `main` e escreva uma em cada flavor.

**Uma biblioteca.** Só o completo leva a parte de mapas: `"completoImplementation"(libs.maps.compose)`.

## As tarefas

Os nomes seguem sempre a mesma ordem, flavor e depois tipo:

| Comando | O que faz |
| --- | --- |
| `installGratisDebug` | Monta e instala no aparelho |
| `testCompletoDebugUnitTest` | Roda os testes daquela variante |
| `bundleCompletoRelease` | Monta o pacote da loja |
| `assembleDebug` | Monta todas as `Debug`, de todos os flavors |

No Android Studio, a janela **Build Variants** escolhe a que está em uso.

## Quando não criar um flavor

Com 2 flavors são 4 variantes. Uma segunda dimensão com 3 clientes leva a **12**. Cada uma se monta, se testa e se publica.

| A diferença é... | Use |
| --- | --- |
| Outro servidor, ferramentas de depuração | Build type |
| Outro produto na loja, outra marca | Flavor |
| Uma função para parte das pessoas | [Feature flag](/conceitos/feature-flags-em-kotlin), sem montar de novo |
| Quem pagou dentro do aplicativo | [Compra](/conceitos/compras-no-google-play-em-kotlin), conferida no servidor |

Repare na última linha. Um grátis e um completo em **dois** aplicativos obriga a pessoa a instalar outro e perder os dados. Hoje o comum é um só, com a compra dentro.

Se uma combinação não faz sentido, desligue-a:

```kotlin app/build.gradle.kts
androidComponents {
    beforeVariants(selector().withName("gratisRelease")) { it.enable = false }
}
```

> [!nao] Segredo no BuildConfig
>
> Ele vira texto comum dentro do pacote. Quem baixa o aplicativo [lê a chave](/conceitos/chaves-que-nao-podem-ir-no-aplicativo-em-kotlin) em minutos. Endereço do servidor pode. Senha, nunca.

> [!atencao] Experimente a release antes de publicar
>
> A `debug` não passa pelo R8. Um aplicativo perfeito nela pode [quebrar na release](/conceitos/r8-e-reducao-do-aplicativo-em-kotlin), por uma classe removida. Instale a versão da loja no seu celular e use-a um dia inteiro.
