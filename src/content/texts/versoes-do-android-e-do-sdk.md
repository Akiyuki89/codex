> [!definicao]
>
> Cada versão do Android tem um nome para as pessoas (Android 17) e um número para os programas, o **nível de API** (37). O seu projeto declara três desses números: **`minSdk`**, **`targetSdk`** e **`compileSdk`**.

> [!analogia] Um jogo para vários consoles
>
> Um estúdio lança um jogo. Na caixa vem escrito **“funciona do console 5 em diante”**: é o mínimo. O estúdio ajustou e testou tudo no **console 8**, o mais novo: é o alvo. E o programador trabalhou com o **manual do console 8** aberto na mesa: é a compilação. No console 5, o jogo roda, sem os efeitos que só o 8 tem.

```animacao
jogo-e-consoles-kt
```

## As três perguntas

| Número | Pergunta que responde | Quem usa |
| --- | --- | --- |
| `minSdk` | Qual é o Android **mais antigo** aceito? | O aparelho, na hora de instalar |
| `targetSdk` | Para qual Android eu **testei**? | O sistema, para escolher regras de compatibilidade |
| `compileSdk` | Que **catálogo** de funções posso usar no código? | O compilador, no seu computador |

```kotlin app/build.gradle.kts
android {
    namespace = "br.com.passeador"
    compileSdk = 37

    defaultConfig {
        applicationId = "br.com.passeador"
        minSdk = 26
        targetSdk = 37
    }
}
```

A regra é `minSdk ≤ targetSdk ≤ compileSdk`.

## Android e nível de API

| Android | API | Android | API |
| --- | --- | --- | --- |
| 17 | 37 | 12 e 12L | 31 e 32 |
| 16 | 36 | 11 | 30 |
| 15 | 35 | 10 | 29 |
| 14 | 34 | 9 | 28 |
| 13 | 33 | 8 e 8.1 | 26 e 27 |

Desde o Android 16, existem também versões **menores**, como 36.1 e 37.1. Elas acrescentam funções no meio do ano, sem mudar regras para quem já existe.

## Usar algo novo sem quebrar no velho

O código enxerga o catálogo do `compileSdk`, mas o aparelho pode ser antigo e **não ter** a função. Pergunte antes:

```kotlin Avisos.kt
import android.os.Build

fun precisaPedirParaNotificar(): Boolean =
    Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU
```

```kotlin Versao.kt
import android.os.Build

fun main() {
    println("Android ${Build.VERSION.RELEASE}, API ${Build.VERSION.SDK_INT}")
    println("pedir permissão para notificar? ${precisaPedirParaNotificar()}")
}
```

```text no Android 17
Android 17, API 37
pedir permissão para notificar? true
```

`TIRAMISU` é o apelido interno do Android 13. Num aparelho com Android 12, a função devolveria `false`, porque lá essa permissão não existe. Sem o `if`, chamar uma função ausente derruba o aplicativo com `NoSuchMethodError`. O Android Studio sublinha esses casos: leia o aviso *Call requires API level*.

Muita coisa nova já vem com o `if` pronto dentro do **AndroidX**, o conjunto de bibliotecas do Google que funciona em vários Androids. Por isso existe `ContextCompat`, `NotificationCompat` e tantos outros nomes com *Compat*.

## O que muda quando o target sobe

Um Android novo traz regras mais rígidas, mas não as aplica de surpresa a aplicativos antigos. O `targetSdk` diz: “**pode aplicar, eu me preparei**”.

**Subir o targetSdk com segurança**

```fluxo
Subir o compileSdk e compilar
Ler as mudanças de comportamento daquela versão
Subir o targetSdk
Testar num aparelho com aquele Android
```

Um exemplo: com `targetSdk` 37, o Android 17 **ignora** o pedido de travar a tela em pé quando ela é grande, como num tablet. Quem travava precisa ter um [layout para telas grandes](/conceitos/telas-grandes-e-dobraveis-em-kotlin).

A Play Store empurra: desde 31 de agosto de 2026, aplicativo novo e atualização precisam de `targetSdk` **36** ou mais.

## Que mínimo escolher?

Quanto menor o `minSdk`, mais aparelhos e mais `if`. O Android Studio mostra, na criação do projeto, a fatia de aparelhos coberta por cada número (**Help me choose**).

As bibliotecas também têm um piso. As versões atuais do Compose pedem **24**. Com um número menor, a montagem para:

```text
uses-sdk:minSdkVersion 21 cannot be smaller than version 23 declared
in library [activity-compose] as the library might be using APIs not
available in 21
```

Aqui, a primeira a reclamar foi a biblioteca de Activity, que pede 23. A mensagem também sugere `tools:overrideLibrary`, para forçar. Não force: ela mesma avisa que pode falhar enquanto o aplicativo roda. Suba o `minSdk`.

> [!atencao] compileSdk alto não prejudica ninguém
>
> Subir o `compileSdk` **não** tira aparelhos e **não** muda o comportamento do aplicativo. Ele só dá ao compilador o catálogo mais novo, e muitas bibliotecas exigem isso. Se o medo é quebrar algo, o número que pede cuidado é o `targetSdk`.
