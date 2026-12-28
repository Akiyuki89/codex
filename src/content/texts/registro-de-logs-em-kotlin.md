> [!definicao]
>
> Um **log** (registro) é uma anotação que o programa faz enquanto trabalha: **quando**, **quem**, **com que gravidade** e **o quê**. Serve para entender depois um problema que você não viu acontecer.

> [!analogia] O diário de bordo
>
> O capitão anota: hora, posição, vento, “cruzamos com outro barco”. Em dia calmo, ninguém lê. Quando algo dá errado, é a **primeira** coisa que pedem. Um bom diário não anota cada onda, porque ninguém acharia a tempestade no meio. E não anota a senha do cofre.

```animacao
diario-de-bordo-kt
```

## Por que não println

`println` não diz a hora, nem quem escreveu, nem se é grave. E não dá para desligar em produção sem apagar as linhas uma a uma.

## Pôr no projeto

No Kotlin para servidor e computador, a dupla mais comum é a biblioteca **kotlin-logging**, que você chama, e o **Logback**, que escreve:

```kotlin build.gradle.kts
dependencies {
    implementation("io.github.oshai:kotlin-logging-jvm:8.0.7")
    runtimeOnly("ch.qos.logback:logback-classic:1.6.10")
}
```

O Logback lê um arquivo que diz o **formato** e a **partir de que nível** escrever:

```xml src/main/resources/logback.xml
<configuration>
  <appender name="TELA" class="ch.qos.logback.core.ConsoleAppender">
    <encoder>
      <pattern>%-5level %logger{0} | %msg%n%ex{2}</pattern>
    </encoder>
  </appender>
  <root level="INFO">
    <appender-ref ref="TELA" />
  </root>
</configuration>
```

## Usar

```kotlin Main.kt
import io.github.oshai.kotlinlogging.KotlinLogging

private val logger = KotlinLogging.logger {}

fun iniciar(cao: String) {
    logger.debug { "procurando a guia de $cao" }
    logger.info { "passeio iniciado: $cao" }
}

fun main() {
    iniciar("Rex")
    try {
        error("sem sinal de GPS")
    } catch (e: IllegalStateException) {
        logger.error(e) { "o passeio parou" }
    }
}
```

```text
kotlin-logging: initializing... active logger factory: Slf4jLoggerFactory
INFO  Main | passeio iniciado: Rex
ERROR Main | o passeio parou
java.lang.IllegalStateException: sem sinal de GPS
	at MainKt.main(Main.kt:13)
	at MainKt.main(Main.kt)
```

A primeira linha é a própria biblioteca contando que começou. As outras são suas.

A linha de `debug` **não apareceu**, porque o arquivo pede de `INFO` para cima. Ela continua no código, pronta para o dia em que você precisar.

O `Main` da saída é o nome do registrador, tirado do arquivo em que ele foi criado.

## Os níveis

| Nível | Para | Exemplo |
| --- | --- | --- |
| `ERROR` | Algo falhou, e alguém precisa olhar | O pagamento não foi gravado |
| `WARN` | Estranho, mas o programa se virou | Usei o preço de ontem |
| `INFO` | Marcos do funcionamento | Passeio iniciado |
| `DEBUG` | Detalhe para investigar | Resposta do servidor em 80 ms |
| `TRACE` | Passo a passo | Ponto 14 da rota |

Um teste para `ERROR`: se ninguém precisa fazer nada, ele não é `ERROR`.

## Por que as chaves

```kotlin Main.kt
import io.github.oshai.kotlinlogging.KotlinLogging

private val logger = KotlinLogging.logger {}

fun relatorioPesado(): String {
    println("(montando o relatório...)")
    return "300 pontos"
}

fun main() {
    logger.debug { "rota: ${relatorioPesado()}" }
    logger.info { "fim" }
}
```

```text
kotlin-logging: initializing... active logger factory: Slf4jLoggerFactory
INFO  Main | fim
```

Com a [lambda](/conceitos/lambdas-e-funcoes-de-ordem-superior-em-kotlin), a frase só é montada **se o nível estiver ligado**. O relatório pesado nem começou. Se a mensagem fosse um texto comum, ele seria montado e jogado fora.

## No Android

O Android tem o próprio diário, o **Logcat**, e uma classe pronta: `Log.i("Passeio", "iniciado")`. O primeiro texto é a **etiqueta** (*tag*), que você usa para filtrar no Android Studio. Muitos projetos usam a biblioteca **Timber**, que preenche a etiqueta sozinha e permite calar tudo na versão da loja.

## Escreva para quem vai ler às três da manhã

- **Diga com quem.** “Falhou” não ajuda. “Passeio 71 não foi salvo” ajuda.
- **Entregue a exceção**, e não só `e.message`. Sem o rastro, falta a linha.
- **Uma vez.** Quem trata o erro registra. Se cada camada registra e relança, uma falha vira cinco.
- **Valores entre sinais** quando podem ser vazios: `nome='$nome'`.

> [!nao] O que nunca vai para o log
>
> Senha, token de acesso, número de cartão, documento, endereço, localização exata do tutor. Registros são copiados, enviados a serviços e lidos por muita gente. Pela LGPD, a lei brasileira de proteção de dados, isso é vazamento. Registre o **código** do cadastro.

> [!atencao] Log não é relatório de quedas
>
> O diário fica no aparelho da pessoa, e você não o vê. Para saber que o aplicativo caiu na mão de alguém, é preciso um serviço que **envie** o relatório, como o do [relatório de falhas em produção](/conceitos/relatorio-de-falhas-em-producao-em-kotlin).
