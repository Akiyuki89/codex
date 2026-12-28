> [!definicao]
>
> **Deep link** (“link profundo”) é um endereço que abre o aplicativo **direto em um conteúdo**: o livro 42, e não a tela inicial. Quando o endereço é um `https` do seu próprio site, chama-se **App Link** no Android e **Universal Link** no iPhone.

> [!analogia] O entregador que vai direto ao apartamento
>
> O pacote diz “Rua das Flores, 100, **apto 42**”. O entregador não larga tudo na portaria com um “procure o dono”. Sobe ao 42. Para isso, a portaria precisa **saber que ele trabalha para o prédio**: tem o nome na lista. Sem o nome na lista, ele fica no portão, e alguém tem de descer.

```animacao
entregador-no-apartamento-fl
```

## Dois tipos de endereço

| | `sebinho://livros/42` | `https://sebinho.exemplo/livros/42` |
| --- | --- | --- |
| Nome | Esquema próprio | App Link, Universal Link |
| Sem o aplicativo instalado | Não abre nada | Abre o site |
| Outro aplicativo pode usar o mesmo? | Pode: não há dono | Não: exige o seu domínio |
| Trabalho | Pouco | Publicar um arquivo no site |

Prefira o segundo. O primeiro serve para testes e para a volta de um login externo.

## No aplicativo

Se você já usa o [go_router](/conceitos/go-router-no-flutter), a parte em Dart está **pronta**: o caminho do link é procurado na tabela de rotas. Simulamos a chegada de links em um teste, com o aplicativo fechado e aberto:


```text A pilha de telas
Fechado, chegou /livros/42:  Estante > Livro 42
Aberto, chegou /perfil:      Estante > Perfil
Aberto, chegou /promocao:    Página não encontrada
```

A `Estante` está embaixo mesmo com o aplicativo recém-aberto. Quem toca em voltar cai no Sebinho, e não fora dele.

O último caso vai acontecer: links antigos circulam por anos. Tenha uma tela de “não encontrado” com um botão para o início.

## O nome na lista da portaria

Falta provar que o site e o aplicativo são do **mesmo dono**. São dois lados.

**Android.** No `AndroidManifest.xml`, dentro da `activity`, o aplicativo declara o domínio:

```html android/app/src/main/AndroidManifest.xml
<intent-filter android:autoVerify="true">
  <action android:name="android.intent.action.VIEW" />
  <category android:name="android.intent.category.DEFAULT" />
  <category android:name="android.intent.category.BROWSABLE" />
  <data android:scheme="https" android:host="sebinho.exemplo" />
</intent-filter>
```

E o site publica, em `https://sebinho.exemplo/.well-known/assetlinks.json`, quem é o aplicativo:

```json assetlinks.json
[{
  "relation": ["delegate_permission/common.handle_all_urls"],
  "target": {
    "namespace": "android_app",
    "package_name": "br.exemplo.sebinho",
    "sha256_cert_fingerprints": ["AA:BB:CC:..."]
  }
}]
```

O último valor é a impressão digital do certificado que assina o aplicativo. Com a assinatura feita pela Google Play, copie a que aparece **no console da loja**, e não a do seu computador. É o engano que mais faz o link abrir o navegador.

**iPhone.** No Xcode, em *Associated Domains*, acrescente `applinks:sebinho.exemplo`. No site, publique `/.well-known/apple-app-site-association`, sem extensão, com o identificador do aplicativo e os caminhos aceitos.

Os dois arquivos precisam responder em `https`, com o código 200 e **sem redirecionamento**.

## Testar

```bash
# Android: só a rota, sem conferir o arquivo do site
adb shell 'am start -a android.intent.action.VIEW \
  -d "https://sebinho.exemplo/livros/42" -p br.exemplo.sebinho'

# Android 12 ou mais novo: o domínio foi aceito?
adb shell pm get-app-links br.exemplo.sebinho

# Simulador do iPhone
xcrun simctl openurl booted https://sebinho.exemplo/livros/42
```

O [DevTools](/conceitos/flutter-devtools) tem um validador de links, que confere o manifesto, o arquivo do site e a impressão digital. E teste como uma pessoa faria: mande o link para si por mensagem e **toque** nele. Escrever o endereço no navegador não abre o aplicativo.

## Quando usar um pacote

O tratador do Flutter vem **ligado** desde a versão 3.27. Se você usar outro, como o `app_links`, desligue-o com `flutter_deeplinking_enabled` em `false`, ou os dois disputam o mesmo link. Vale a pena quando o endereço não corresponde a uma tela, como na volta de um pagamento.

> [!sim] Um endereço para cada coisa que se compartilha
>
> Se o botão “compartilhar” do livro manda `https://sebinho.exemplo/livros/42`, quem tem o aplicativo cai nele, e quem não tem vê o site.

> [!nao] Confiar no que o link pede
>
> `/reservas/9/cancelar` não pode cancelar só por ser aberto. Qualquer um manda um link. Abra a tela e **peça** a confirmação.

> [!atencao] O link para uma tela com login
>
> A pessoa toca, e ainda não entrou na conta. Se você só mandar para a entrada, o livro se perde. Guarde o destino e leve-a para lá depois. A receita está em [rotas protegidas por login](/conceitos/rotas-protegidas-por-login-no-flutter).
