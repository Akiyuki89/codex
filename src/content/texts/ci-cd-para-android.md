> [!definicao]
>
> **CI** (integração contínua) é conferir **toda** mudança num computador neutro, antes de juntá-la ao resto. **CD** (entrega contínua) é levar o que passou, já assinado, até a porta da loja. No Android, o servidor precisa do Java, do Android SDK, da sua chave e de paciência com o Gradle.

> [!analogia] A corrida de revezamento
>
> Quatro corredores, um bastão. O segundo só sai quando **recebe** o bastão, e a passagem acontece numa faixa marcada no chão. Se o primeiro tropeça, os outros três **nem correm**. E o último não resolve no meio da volta por onde vai: a pista é a mesma de sempre. É por isso que dá para olhar o placar e saber exatamente **em que trecho** o time parou.

```animacao
revezamento-kt
```

## Trecho 1: conferir tudo

O arquivo mora no projeto, em `.github/workflows/`. O [GitHub Actions](/conceitos/o-que-e-github-actions) o executa a cada proposta de mudança:

```yaml .github/workflows/conferir.yml
name: Conferir

on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

concurrency:
  group: conferir-${{ github.ref }}
  cancel-in-progress: true

jobs:
  conferir:
    runs-on: ubuntu-latest
    timeout-minutes: 30
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-java@v6
        with:
          distribution: temurin
          java-version: 25
      - uses: gradle/actions/setup-gradle@v6

      - name: Formatação e hábitos
        run: ./gradlew spotlessCheck detektMain
      - name: Testes
        run: ./gradlew testCompletoDebugUnitTest
      - name: Lint do Android
        run: ./gradlew lintCompletoDebug
      - name: Montar como na loja
        run: ./gradlew assembleCompletoRelease

      - uses: actions/upload-artifact@v7
        if: failure()
        with:
          name: relatorios
          path: "**/build/reports/**"
```

A ordem é do **mais rápido** para o mais lento. Uma vírgula fora do lugar aparece no primeiro minuto, e não no vigésimo.

- **`concurrency`**: chegou outra mudança no mesmo galho, a conferência antiga é cancelada.
- **`setup-gradle`**: guarda o que o Gradle baixou e montou, para a próxima vez. Veja [tempo de build](/conceitos/tempo-de-build-do-gradle-em-kotlin).
- **`assembleCompletoRelease`**: passa pelo [R8](/conceitos/r8-e-reducao-do-aplicativo-em-kotlin). É aqui que a regra esquecida aparece, e não no celular das pessoas.
- **`if: failure()`**: quando algo falha, os relatórios ficam para baixar.

As máquinas `ubuntu-latest` já vêm com o Android SDK.

Este trecho **não** recebe a chave, porque roda código de qualquer proposta. Para a release montar mesmo assim, o Gradle só assina quando a senha existe:

```kotlin app/build.gradle.kts
android {
    buildTypes {
        release {
            signingConfig = signingConfigs["loja"].takeIf { System.getenv("CHAVE_SENHA") != null }
        }
    }
}
```

## Trecho 2: levar para a loja

Este só corre quando alguém cria uma **etiqueta** (*tag*) de versão no Git, como `v2.4.0`:

```yaml .github/workflows/publicar.yml
name: Publicar no teste interno

on:
  push:
    tags: ["v*"]

permissions:
  contents: read

jobs:
  publicar:
    runs-on: ubuntu-latest
    timeout-minutes: 45
    environment: loja
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-java@v6
        with:
          distribution: temurin
          java-version: 25
      - uses: gradle/actions/setup-gradle@v6

      - name: Pôr a chave de envio no lugar
        env:
          CHAVE_BASE64: ${{ secrets.CHAVE_BASE64 }}
        run: echo "$CHAVE_BASE64" | base64 --decode > "$RUNNER_TEMP/upload.jks"

      - name: Montar e assinar
        env:
          CHAVE_ARQUIVO: ${{ runner.temp }}/upload.jks
          CHAVE_SENHA: ${{ secrets.CHAVE_SENHA }}
          NUMERO_DA_VERSAO: ${{ github.run_number }}
        run: ./gradlew testCompletoDebugUnitTest bundleCompletoRelease

      - name: Enviar
        uses: r0adkll/upload-google-play@v1
        with:
          serviceAccountJsonPlainText: ${{ secrets.CONTA_DA_LOJA }}
          packageName: br.com.passeador
          releaseFiles: app/build/outputs/bundle/completoRelease/*.aab
          mappingFile: app/build/outputs/mapping/completoRelease/mapping.txt
          tracks: qa
          status: completed

      - name: Apagar a chave
        if: always()
        run: rm -f "$RUNNER_TEMP/upload.jks"
```

- **`environment: loja`** guarda os segredos à parte e pode exigir a **aprovação de uma pessoa** antes de começar.
- **`tracks: qa`** é o nome do [teste interno](/conceitos/teste-interno-fechado-e-aberto-em-kotlin) na API do Google.
- **`mappingFile`** é o dicionário que torna legível o [relatório de falhas](/conceitos/relatorio-de-falhas-em-producao-em-kotlin). Sem ele, a queda chega como `a.b.c`.

A primeira versão de um aplicativo é enviada **à mão**. O robô só trabalha com um que já exista na loja.

## O número da versão

Duas pessoas publicando do próprio computador acabam usando o mesmo `versionCode`, e a loja recusa. O servidor tem um contador que só cresce:

```kotlin app/build.gradle.kts
android {
    defaultConfig {
        versionCode = System.getenv("NUMERO_DA_VERSAO")?.toInt() ?: 1
        versionName = "2.4.0"
    }
}
```

Se o aplicativo já estava na versão 42 quando você ligou o robô, some uma base: `1000 + numero`. O contador do GitHub começa em 1 e volta a 1 se o arquivo do workflow for trocado por outro.

## Os segredos

| Segredo | O que é |
| --- | --- |
| `CHAVE_BASE64` | O `upload.jks` transformado em texto com `base64 -w0 upload.jks` |
| `CHAVE_SENHA` | A senha dele |
| `CONTA_DA_LOJA` | A **conta de serviço**: um usuário-robô do Google, convidado no Play Console |

Dê ao robô permissão **só para as trilhas de teste**. Se ela vazar, ninguém publica para o público com ela. O GitHub esconde os segredos do registro e não os entrega a propostas vindas de cópias do repositório. Mais em [segredos no GitHub Actions](/conceitos/segredos-no-github-actions).

Uma ação de terceiros, como a `upload-google-play`, roda **com os seus segredos**. Fixe-a pelo código do commit (`@` seguido de 40 letras e números), e não só pela versão. Uma etiqueta pode ser movida por quem mantém a ação, e o commit, não.

## Quando rodar o que demora

| Quando | O que roda |
| --- | --- |
| A cada proposta | Formatação, testes locais, [imagens](/conceitos/testes-de-imagem-da-tela-em-kotlin), Lint |
| Ao juntar na `main` | [Emulador](/conceitos/testes-em-varios-aparelhos-em-kotlin), com os caminhos principais |
| Toda madrugada | Vários aparelhos e [medições](/conceitos/macrobenchmark-e-microbenchmark-em-kotlin) |
| A cada versão | [Baseline Profile](/conceitos/baseline-profiles-em-kotlin) novo e envio para a loja |

Se a conferência passa de uns **dez minutos**, as pessoas param de esperar por ela. Mude algo de linha na tabela antes que isso aconteça.

## O último passo é de gente

O robô para no teste interno. De lá, uma pessoa instala, usa, e **promove** a mesma versão para a produção, com [liberação gradual](/conceitos/liberacao-gradual-e-volta-atras-em-kotlin). Não se monta de novo: o arquivo que foi testado é o arquivo que sai.

> [!nao] “Roda de novo que passa”
>
> Um teste que falha às vezes ensina a equipe a ignorar o vermelho. No dia em que ele estiver certo, ninguém acredita. Tire-o da fila no mesmo dia, abra uma tarefa e conserte. O motivo mais comum é [tempo de verdade](/conceitos/testes-de-coroutines-e-flow-em-kotlin) dentro do teste.

> [!atencao] Verde aqui, vermelho lá
>
> O servidor parte de uma pasta limpa. Se ali falha e no seu computador passa, desconfie de um arquivo que só você tem: um `local.properties`, uma imagem não enviada, uma dependência `SNAPSHOT`. Clone o projeto numa pasta nova e tente.
