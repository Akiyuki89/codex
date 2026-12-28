> [!definicao]
>
> **Assinar** é marcar o arquivo do aplicativo com uma **chave** que só você tem. O celular não confere se você é boa pessoa. Ele confere se a atualização foi assinada pela **mesma** chave da versão instalada. Sem isso, qualquer um publicaria um "Sebinho 1.5" com outra coisa dentro.

> [!analogia] O lacre do rei
>
> O rei fecha a carta com cera e aperta o **anel**. Quem recebe não conhece o rei, mas conhece a marca: é igual à da carta anterior, então veio da mesma mão. Se o anel cai no rio, nenhuma carta nova será aceita. Por isso o anel fica no cofre do castelo, e o mensageiro usa um **sinete** próprio, que o guarda reconhece e que se troca quando se perde.

```animacao
lacre-do-rei-fl
```

## Android: duas chaves

| | Chave de envio | Chave de distribuição |
| --- | --- | --- |
| Quem guarda | você | o Google |
| Para que serve | provar ao Google que o envio é seu | assinar o que chega aos celulares |
| Se perder | pede-se a troca no painel | o Google não perde |
| Na analogia | o sinete do mensageiro | o anel do rei |

Isso se chama **Play App Signing**, e um aplicativo novo já entra nele. Quem publica **fora** do Google Play, com um APK próprio, tem uma chave só. Se perdê-la, não atualiza nunca mais: resta publicar outro aplicativo, do zero.

### 1. Criar a chave de envio

O programa `keytool` vem com o Java, que o Android Studio já instala:

```bash
keytool -genkey -v -keystore ~/envio-sebinho.jks -keyalg RSA \
        -storetype JKS -keysize 2048 -validity 10000 -alias upload
```

Ele pede uma senha e alguns dados. Rodamos com nomes de mentira, e a resposta foi:

```text
Generating 2048-bit RSA key pair and self-signed certificate (SHA384withRSA) with a validity of 10,000 days
	for: CN=Sebinho, O=Sebinho, C=BR
[Storing envio.jks]
```

Dez mil dias são uns 27 anos. O aviso sobre o formato JKS, que aparece em seguida, pode ser ignorado: é o que o roteiro oficial do Flutter pede.

**Agora, antes de continuar**, guarde o arquivo e a senha em dois lugares seguros, como o cofre de senhas do time.

### 2. Dizer ao projeto onde ela está

```properties android/key.properties
storePassword=a-senha
keyPassword=a-senha
keyAlias=upload
storeFile=/home/voce/envio-sebinho.jks
```

Este arquivo **não vai para o Git**. O projeto criado pelo Flutter já o ignora, junto com `*.jks` e `*.keystore`. Confira:

```bash
git check-ignore android/key.properties
```

Se o nome aparecer na resposta, está protegido. Se não aparecer nada, pare e acerte o `.gitignore`.

### 3. Assinar a versão final

O projeto novo vem com uma armadilha, avisada em um comentário:

```kotlin android/app/build.gradle.kts
buildTypes {
    release {
        // Signing with the debug keys for now, so `flutter run --release` works.
        signingConfig = signingConfigs.getByName("debug")
    }
}
```

A versão final é assinada com a chave de **depuração**, que é diferente em cada computador. Funciona no seu celular, e a loja recusa. O conserto tem três pedaços no mesmo arquivo:

```kotlin android/app/build.gradle.kts
import java.util.Properties
import java.io.FileInputStream

plugins {
    // ... o que já estava aqui
}

val keystoreProperties = Properties()
val keystorePropertiesFile = rootProject.file("key.properties")
if (keystorePropertiesFile.exists()) {
    keystoreProperties.load(FileInputStream(keystorePropertiesFile))
}

android {
    // ...
    signingConfigs {
        create("release") {
            keyAlias = keystoreProperties.getProperty("keyAlias")
            keyPassword = keystoreProperties.getProperty("keyPassword")
            storeFile = keystoreProperties.getProperty("storeFile")?.let { file(it) }
            storePassword = keystoreProperties.getProperty("storePassword")
        }
    }
    buildTypes {
        release {
            signingConfig = signingConfigs.getByName("release")
        }
    }
}
```

```bash
flutter build appbundle
```

O arquivo sai em `build/app/outputs/bundle/release/app-release.aab`. Se o resultado parecer velho, rode `flutter clean` e tente de novo.

### 4. O login que só falha na loja

Este é o susto clássico: o login com Google funciona em casa, e para quem baixou da loja, não. O motivo está na tabela lá em cima. O celular dos usuários recebe um arquivo assinado pela chave **de distribuição**, e não pela sua.

O Google reconhece o aplicativo pela **impressão digital** da chave, chamada SHA-1 ou SHA-256. Para ver a da sua:

```bash
keytool -list -v -keystore ~/envio-sebinho.jks -alias upload
```

```text
Certificate fingerprints:
	 SHA1: 3D:E4:D0:FA:B0:E1:2C:F9:D8:9E:F4:66:6D:8C:41:B3:DC:33:BE:F2
	 SHA256: FD:FC:53:A7:83:4A:CA:8B:57:E2:53:A4:CE:9B:D4:4C:24:52:1E:B5:4E:A2:0C:31:6F:03:DF:AA:C9:25:AC:AB
```

Registre no Firebase, no Google Maps e no [login](/conceitos/login-e-renovacao-de-token-no-flutter) as impressões **de todas** as chaves: a de depuração de cada pessoa, a de envio e as de distribuição. As últimas estão no Play Console, na página da assinatura do Google Play.

São "as", no plural. Para aplicativos novos, o Google cria também um par preparado para computadores quânticos, que o Android 17 já confere. Copie todas as que a página mostrar.

## iOS: três peças que se encaixam

A Apple amarra três coisas. Se uma não combina, o Xcode recusa.

| Peça | Responde |
| --- | --- |
| **Certificado** | quem está assinando? |
| **App ID** | qual aplicativo, e com quais poderes (notificação, pagamento)? |
| **Perfil de provisionamento** | juntando os dois: onde ele pode rodar? |

O perfil tem sabores. O de **desenvolvimento** vale para aparelhos cadastrados. O de **App Store** vale para enviar à loja. O *ad hoc* vale para uma lista de aparelhos de teste.

### Deixe o Xcode cuidar

Para a maioria dos projetos, basta isto, uma vez:

**Assinatura automática**

```fluxo
Abra ios/Runner.xcworkspace no Xcode.
No alvo Runner, abra Signing & Capabilities.
Marque Automatically manage signing.
Em Team, escolha a sua conta de desenvolvedor.
Confira o Bundle Identifier.
```

```bash
flutter build ipa
```

Sem pagar o programa da Apple, ainda dá para testar no próprio iPhone, com limites: até três aparelhos, e o aplicativo para de abrir **depois de sete dias**. Aí é preciso instalar de novo. Para TestFlight e App Store, a inscrição paga é obrigatória.

### Se o certificado vencer

O que já está na App Store continua funcionando, desde que a inscrição esteja em dia. Você só não consegue enviar versões novas até criar outro certificado. Não é uma emergência para quem usa.

Cada time tem direito a **um** certificado de distribuição de cada tipo. Quando cada pessoa cria o seu, um derruba o do outro. Combinem quem guarda, ou usem uma ferramenta como o `match`, do fastlane, que guarda tudo cifrado em um repositório do time.

## Assinar no CI

A máquina do CI nasce vazia, então a chave precisa chegar até ela sem passar pelo Git. O truque é virar texto, guardar nos **segredos** do serviço e desfazer lá:

```bash
base64 -w0 ~/envio-sebinho.jks   # copie o resultado para o segredo CHAVE_ANDROID
```

```yaml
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
```

No macOS, o comando `base64` não tem a opção `-w0`: use `base64 -i`. O resto do caminho está em [CI/CD para Flutter](/conceitos/ci-cd-para-flutter).

## O que dá errado

| Sintoma | Causa provável |
| --- | --- |
| A loja diz que o pacote foi assinado em modo de depuração | faltou o passo 3 |
| Assinado com a chave errada | outra pessoa usou a chave dela |
| O celular recusa instalar por cima | a versão instalada tem outra assinatura: desinstale a de teste |
| Login com Google só falha na loja | impressão digital da distribuição não registrada |
| O perfil não inclui a capacidade | você ligou um poder no Xcode, e o App ID não o tem |

- [ ] A chave está em dois lugares, com a senha
- [ ] `key.properties` não aparece no `git status`
- [ ] A versão final não usa a chave de depuração
- [ ] As impressões digitais de distribuição estão registradas
- [ ] Outra pessoa do time sabe onde está tudo

> [!sim] Quando usar
>
> Toda publicação exige assinatura. Faça isso com calma, uma semana antes, e não na noite do lançamento.

> [!nao] Quando não usar
>
> Não crie uma chave nova por versão. É a mesma, para sempre. E não mande a chave por mensagem: use o cofre de senhas.

> [!atencao] Resumindo
>
> Quem recebe a carta só confere se a marca é a de sempre. Deixe o anel no cofre do castelo, use o sinete no dia a dia e guarde bem os dois.
