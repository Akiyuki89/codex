> [!definicao]
>
> **CI** é conferir cada mudança sozinho. **CD** (*continuous delivery*, entrega contínua) é o passo seguinte: montar, assinar e enviar a versão, também sem mãos. A **esteira** é o arquivo que descreve esses passos, guardado junto com o código.

> [!analogia] Os dominós
>
> As peças ficam em pé, uma atrás da outra. Um **toque** na primeira, e a última cai do outro lado da sala. Se uma está torta, a fila **para ali**, e todo mundo vê onde. Arrumar as peças leva uma tarde. Derrubar leva um segundo, e dá para repetir quantas vezes quiser. E a última peça, a que acende a luz da festa, tem a mão de alguém na frente.

```animacao
fila-de-dominos-fl
```

## O que se perde à mão

Publicar à mão é uma lista de vinte passos. Na décima vez, alguém esquece um: compila com o servidor de ensaio, não guarda os símbolos, repete o número do build. A máquina não é mais esperta. Ela só faz **igual**.

A conferência de cada mudança está em [Cobertura e testes no CI](/conceitos/cobertura-e-testes-no-ci-no-flutter). Aqui começa a segunda metade.

## O toque: uma marca no Git

A versão sai quando alguém cria uma **marca** (*tag*):

```bash
git tag v1.5.0
git push origin v1.5.0
```

O primeiro dominó é conferir se a marca combina com o `pubspec.yaml`. É um erro bobo, e frequente:

```dart tool/conferir_versao.dart
import 'dart:io';

/// Devolve o problema, ou nulo se estiver tudo certo.
String? conferirVersao({required String marca, required String pubspec}) {
  final linha = RegExp(
    r'^version:\s*(\d+\.\d+\.\d+)\+(\d+)\s*$',
    multiLine: true,
  ).firstMatch(pubspec);
  if (linha == null) return 'version precisa ser como 1.5.0+61';
  final nome = linha[1]!;
  if (marca != 'v$nome') return 'a marca é $marca, e o pubspec diz $nome';
  return null;
}

void main(List<String> args) {
  final problema = conferirVersao(
    marca: args.single,
    pubspec: File('pubspec.yaml').readAsStringSync(),
  );
  if (problema != null) {
    stderr.writeln(problema);
    exitCode = 1;
  }
}
```

```text
v1.5.0 com 1.5.0+61: certo
v1.5.0 com 1.4.0+60: a marca é v1.5.0, e o pubspec diz 1.4.0
v1.5.0 com 1.5.0-beta: version precisa ser como 1.5.0+61
```

## A esteira do Android

```yaml .github/workflows/publicar.yaml
name: publicar
on:
  push:
    tags: ['v*']

permissions:
  contents: read

jobs:
  android:
    runs-on: ubuntu-latest
    timeout-minutes: 40
    environment: loja # guarda os segredos e pode pedir aprovação
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-java@v6
        with:
          distribution: temurin
          java-version: '17'
      - uses: subosito/flutter-action@v2
        with:
          channel: stable
          flutter-version: 3.50.4
          cache: true

      # Conferir de novo: a marca pode sair de um código que ninguém testou.
      - run: flutter pub get --enforce-lockfile
      - run: dart run tool/conferir_versao.dart "$GITHUB_REF_NAME"
      - run: dart run tool/conferir_avisos.dart
      - run: flutter analyze
      - run: flutter test

      - name: Preparar a chave
        env:
          CHAVE: ${{ secrets.CHAVE_ANDROID }}
          SENHA: ${{ secrets.SENHA_ANDROID }}
        run: |
          echo "$CHAVE" | base64 --decode > "$RUNNER_TEMP/envio.jks"
          {
            echo "storePassword=$SENHA"
            echo "keyPassword=$SENHA"
            echo "keyAlias=upload"
            echo "storeFile=$RUNNER_TEMP/envio.jks"
          } > android/key.properties

      - name: Montar
        run: |
          flutter build appbundle \
            --flavor producao \
            --dart-define-from-file=ambientes/producao.json \
            --build-number=$((300 + GITHUB_RUN_NUMBER)) \
            --obfuscate --split-debug-info=build/simbolos

      - uses: actions/upload-artifact@v7
        with:
          name: android-${{ github.ref_name }}
          path: |
            build/app/outputs/bundle/producaoRelease/*.aab
            build/simbolos/

      - name: Enviar para o teste interno
        uses: r0adkll/upload-google-play@v1
        with:
          serviceAccountJsonPlainText: ${{ secrets.CONTA_DO_PLAY }}
          packageName: br.com.sebinho.app
          releaseFiles: build/app/outputs/bundle/producaoRelease/*.aab
          track: internal

      - if: always() # limpa mesmo quando algo falha
        run: rm -f android/key.properties "$RUNNER_TEMP/envio.jks"
```

Alguns pontos merecem atenção:

- **`conferir_avisos.dart`** barra pacote com falha de segurança conhecida. Ele foi escrito em [Dependências seguras](/conceitos/dependencias-seguras-no-flutter).
- **Os símbolos** são o dicionário que traduz as falhas da versão ofuscada. Eles são guardados junto do pacote. Os arquivos do GitHub Actions têm prazo para sumir: copie os símbolos também para o [serviço de falhas](/conceitos/relatorio-de-falhas-em-producao-no-flutter).
- **`CONTA_DO_PLAY`** é uma conta de serviço do Google Cloud, convidada no Play Console só com permissão de enviar para testes.
- **A primeira versão** de um aplicativo novo se envia à mão, pelo painel. A automação só enxerga um aplicativo que já existe lá.

## A esteira do iOS

Aqui é obrigatório um Mac. A ferramenta mais comum é o **fastlane**, um programa que conversa com a Apple. Um arquivo descreve a sequência:

```text ios/fastlane/Fastfile
default_platform(:ios)

platform :ios do
  desc "Assina, monta e envia ao TestFlight"
  lane :testes do
    setup_ci
    app_store_connect_api_key(
      key_id: ENV["ASC_CHAVE_ID"],
      issuer_id: ENV["ASC_EMISSOR_ID"],
      key_content: ENV["ASC_CHAVE"]
    )
    match(type: "appstore", readonly: true)
    build_app(workspace: "Runner.xcworkspace", scheme: "producao")
    upload_to_testflight(skip_waiting_for_build_processing: true)
  end
end
```

E a esteira prepara o Flutter e o chama:

```yaml
  ios:
    runs-on: macos-latest
    timeout-minutes: 60
    environment: loja
    steps:
      - uses: actions/checkout@v7
      - uses: subosito/flutter-action@v2
        with:
          channel: stable
          flutter-version: 3.50.4
          cache: true
      - uses: ruby/setup-ruby@v1
        with:
          ruby-version: '3.3'
          bundler-cache: true
          working-directory: ios
      - run: flutter pub get --enforce-lockfile
      - name: Preparar o projeto do Xcode
        run: |
          flutter build ios --release --no-codesign --config-only \
            --flavor producao \
            --dart-define-from-file=ambientes/producao.json \
            --build-number=$((300 + GITHUB_RUN_NUMBER))
      - run: bundle exec fastlane testes
        working-directory: ios
        env:
          ASC_CHAVE_ID: ${{ secrets.ASC_CHAVE_ID }}
          ASC_EMISSOR_ID: ${{ secrets.ASC_EMISSOR_ID }}
          ASC_CHAVE: ${{ secrets.ASC_CHAVE }}
          MATCH_PASSWORD: ${{ secrets.MATCH_PASSWORD }}
          MATCH_GIT_BASIC_AUTHORIZATION: ${{ secrets.MATCH_GIT }}
```

- **`--config-only`** faz o Flutter escrever as configurações para o Xcode, sem compilar. Quem compila é o `build_app`.
- **`match`** busca o certificado e o perfil em um repositório cifrado do time. Com `readonly`, a máquina nunca cria um certificado novo.
- **Chave da API**, em vez do usuário e da senha da Apple. Não pede código no celular. O arquivo `.p8` só pode ser baixado **uma vez**.

Não rodamos estas duas esteiras: elas dependem de contas nas lojas. Os nomes e opções foram conferidos na documentação de cada ferramenta. Monte a sua por partes, uma peça de cada vez.

## Segredos que continuam secretos

- Ficam nos **segredos** do serviço, e nunca no repositório.
- Não chegam a mudanças vindas de cópias de fora do projeto. É uma proteção: do contrário, qualquer um abriria um pedido com `echo $CHAVE`.
- Cada chave com o **menor** poder possível. A de enviar para teste não precisa publicar.
- Troque-as quando alguém sai do time.

O serviço esconde o valor na tela, mas não o valor transformado. Um `echo` do texto em base64 passa.

## Até onde a máquina vai?

| Etapa | Quem |
| --- | --- |
| Conferir, montar, assinar | máquina |
| Enviar para o teste interno | máquina |
| Escrever as novidades da versão | gente |
| Passar para a produção, em 5% | gente aperta, máquina executa |
| Subir a porcentagem | gente, olhando as falhas |

No GitHub, o `environment` da esteira pode exigir a aprovação de alguém antes de seguir. Se a opção existe no seu caso depende do plano e de o repositório ser público.

## Quem roda a esteira

| Serviço | Bom quando |
| --- | --- |
| **GitHub Actions** | o código já está lá, e o time gosta de controlar tudo |
| **Codemagic**, Bitrise, Appcircle | você quer o Flutter e a assinatura já resolvidos |
| **Xcode Cloud** | só iOS, com pouca configuração: pede um script que instala o Flutter |

O tempo de máquina **Mac** custa bem mais que o de Linux. Por isso os testes rodam no Linux a cada mudança, e o iOS se compila uma vez por dia ou na marca. Só não deixe para a véspera: quem nunca compila o iOS descobre no dia que ele não compila.

## Conferir todos os destinos

Um aplicativo que sai também para web e computador pode quebrar em um deles sem ninguém ver. Um trabalho noturno monta todos, sem publicar:

```yaml
name: destinos
on:
  schedule:
    - cron: '0 6 * * *' # em UTC: três da manhã em Brasília
jobs:
  montar:
    strategy:
      fail-fast: false # um que falha não esconde os outros
      matrix:
        include:
          - { maquina: ubuntu-latest, comando: 'flutter build web' }
          - { maquina: windows-latest, comando: 'flutter build windows' }
          - { maquina: macos-latest, comando: 'flutter build macos' }
          - { maquina: macos-latest, comando: 'flutter build ios --no-codesign' }
    runs-on: ${{ matrix.maquina }}
    steps:
      - uses: actions/checkout@v7
      - uses: subosito/flutter-action@v2
        with:
          channel: stable
          flutter-version: 3.50.4
      - run: ${{ matrix.comando }}
```

É também um bom lugar para o [orçamento de performance](/conceitos/orcamento-de-performance-no-flutter) e para conferir se o arquivo `faltando.json` das [traduções](/conceitos/traducao-com-arquivos-arb-no-flutter) está vazio.

## Por onde começar

**Uma peça por semana**

```fluxo
Formato, análise e testes a cada mudança.
Montar o Android com a chave de verdade e baixar o arquivo à mão.
Enviar sozinho para o teste interno.
O mesmo para o iOS.
Guardar os símbolos e avisar o time no fim.
```

- [ ] Uma pessoa nova consegue publicar só lendo o roteiro
- [ ] Nenhum segredo aparece no repositório nem na saída
- [ ] O número de build nunca se repete
- [ ] Os símbolos da última versão estão guardados
- [ ] O iOS foi compilado nesta semana

> [!sim] Quando usar
>
> A conferência, desde o primeiro dia. A entrega, quando publicar à mão já tomou a segunda tarde de alguém.

> [!nao] Quando não usar
>
> Publicar na produção sem ninguém olhar. No celular não há como desfazer, então a última peça fica com uma mão na frente.

> [!atencao] Resumindo
>
> Gaste uma tarde arrumando as peças em pé. Depois, é só um toque. Se a fila parar no meio, a peça torta está ali, à vista de todos.
