> [!definicao]
>
> O **Android App Bundle** (arquivo `.aab`) é o pacote que se **envia** à loja, com tudo para todos os aparelhos. O celular não o instala. A Google Play tira dele os **APKs** de cada aparelho, só com as partes que servem ali. E a **assinatura** é a prova de que o pacote veio de você e não foi mexido.

> [!analogia] A caixa de uniformes
>
> A fábrica manda à escola **uma caixa lacrada** com todos os tamanhos. A secretária confere o **lacre da fábrica**, abre e entrega a cada criança só o tamanho dela, agora com a **etiqueta da escola**. Nenhuma criança leva para casa a caixa inteira. Se a fábrica perder o lacre, combina outro com a secretária. Já a etiqueta da escola é a que as famílias conhecem, e não troca de um dia para o outro.

```animacao
caixa-de-uniformes-kt
```

## Quanto se economiza

Montamos um pacote de brinquedo do Passeador, com uma foto em 5 tamanhos, 600 textos em 3 idiomas e 5 bibliotecas nativas emprestadas, em 4 tipos de processador. O `bundletool`, a ferramenta aberta do Google, faz no computador a mesma partilha que a loja faz:

```bash
bundletool build-apks --bundle=passeador.aab --output=passeador.apks \
  --ks=upload.jks --ks-key-alias=upload
bundletool extract-apks --apks=passeador.apks --output-dir=partes \
  --device-spec=celular.json
```

```json celular.json
{
  "supportedAbis": ["arm64-v8a"],
  "supportedLocales": ["pt-BR"],
  "screenDensity": 420,
  "sdkVersion": 36
}
```

Para esse celular, saíram três arquivos:

| Parte | O que leva | Tamanho |
| --- | --- | --- |
| `base-master` | Código e o que serve a todos | 82 KB |
| `base-arm64_v8a` | Só o processador dele | 3.777 KB |
| `base-xxhdpi` | Só as fotos do tamanho da tela dele | 197 KB |

O `get-size total` estima o que passa pela internet, já comprimido:

| Pacote | Download |
| --- | --- |
| Um APK único, com tudo | 4,97 MB |
| As três partes | **1,25 MB** |

É um quarto. A proporção depende do seu aplicativo: sem código nativo, a diferença cai muito. O inglês e o espanhol ficaram em partes separadas. O português estava no `base-master`, porque era o idioma da pasta padrão, `values`.

> Se o aplicativo deixa **trocar o idioma** lá dentro, o texto pode não estar no aparelho. Desligue essa divisão com `bundle { language { enableSplit = false } }`, ou peça o idioma à loja na hora.

## As duas chaves

| | Chave de **envio** | Chave do **aplicativo** |
| --- | --- | --- |
| Quem guarda | Você | O Google |
| O que assina | O `.aab` que você manda | Os APKs que chegam às pessoas |
| Para que serve | Provar à loja que o envio é seu | Provar ao **celular** que a atualização é do mesmo dono |
| Se vazar ou sumir | Peça a troca no Play Console | A troca existe, e é um processo à parte |

O Android só instala uma atualização assinada pela **mesma** chave. Antes dessa divisão, quem perdia a chave perdia o aplicativo: era preciso publicar outro, do zero. Agora ela mora no Google, e o que você pode perder tem conserto.

Crie a sua uma vez:

```bash
keytool -genkeypair -v -keystore upload.jks -alias upload \
  -keyalg RSA -keysize 4096 -validity 10000
```

A `-validity` é em dias, e a documentação pede pelo menos 25 anos. Guarde o arquivo e a senha num cofre de senhas da equipe, em **dois** lugares.

## Assinar pelo Gradle

A senha vem do ambiente, e nunca do arquivo que vai para o Git:

```kotlin app/build.gradle.kts
android {
    signingConfigs {
        create("loja") {
            storeFile = file(System.getenv("CHAVE_ARQUIVO") ?: "upload.jks")
            storePassword = System.getenv("CHAVE_SENHA")
            keyAlias = "upload"
            keyPassword = System.getenv("CHAVE_SENHA")
        }
    }

    buildTypes {
        release {
            signingConfig = signingConfigs["loja"]
        }
    }
}
```

O `./gradlew bundleRelease` monta e assina o `.aab`. Para conferir com que chave, use `./gradlew signingReport`:

```text ./gradlew signingReport (trecho)
Variant: gratisRelease
Config: loja
Alias: upload
SHA-256: E7:11:BE:56:B6:AB:34:C8:B4:64:79:FB:3D:BF:D6:4D:E2:70:D3:23:9E:59:76:3B:FF:7F:A3:93:C8:CE:97:31
```

Esse número é a **impressão digital** da chave. Ele é público, e pode ser mostrado. A senha e o arquivo, não.

## “Na loja, o mapa ficou cinza”

O Google Maps, o login e os [App Links](/conceitos/deep-links-e-app-links-em-kotlin) perguntam: que chave assinou este aplicativo? No seu computador é a `debug`. No celular das pessoas, é a chave **do Google**. Quem cadastra só a própria vê tudo funcionar em casa e falhar na loja.

**Onde achar a impressão certa**

```fluxo
Play Console | Abra a página de assinatura do aplicativo.
Copie a do aplicativo | A da chave do Google, e não a de envio.
Cadastre | No Maps, no login e no arquivo dos App Links.
Repita para a de debug | Assim funciona também no seu computador.
```

Desde a chegada do Android 17, os aplicativos novos entram numa assinatura **dupla**: uma chave comum e outra feita para resistir a computadores quânticos. Somada à que serve aos aparelhos antigos, a página do Google fala em **três** impressões digitais. Cadastre todas as que o Play Console mostrar.

## Perdi a chave de envio

1. Crie outra, com o mesmo `keytool`.
2. Tire o certificado, que é a parte pública:

```bash
keytool -export -rfc -keystore upload.jks -alias upload -file certificado.pem
```

3. Peça a redefinição no Play Console e envie o `.pem`.

Quem já tem o aplicativo não percebe nada: a chave que o celular confere continua a mesma.

## AAB ou APK?

| | `.aab` | `.apk` |
| --- | --- | --- |
| Instala direto no celular | Não | Sim |
| Google Play, aplicativo novo | **Obrigatório** desde agosto de 2021 | Não aceita |
| Mandar para um colega testar | Pelo [teste interno](/conceitos/teste-interno-fechado-e-aberto-em-kotlin) | Direto |
| Outras lojas | Depende da loja | Costuma ser o pedido |

> [!nao] Chave no repositório
>
> Um `.jks` no Git, com a senha ao lado, entrega a qualquer leitor o direito de enviar em seu nome. Ponha `*.jks` no `.gitignore` hoje. No servidor, ela fica nos [segredos](/conceitos/segredos-no-github-actions).

> [!atencao] Teste o pacote que a loja entrega
>
> O APK que o Android Studio instala não é o que as pessoas recebem. O do bundle vem repartido, e uma imagem ou biblioteca pode faltar numa das partes. O teste interno instala o de verdade, por isso passe por ele antes de publicar.
