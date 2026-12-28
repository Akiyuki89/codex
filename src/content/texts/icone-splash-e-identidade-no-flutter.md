> [!definicao]
>
> A **identidade** é o que o sistema mostra do aplicativo antes de o Flutter existir na memória: o **ícone**, o **nome** embaixo dele e a **abertura** (*splash screen*), a tela que aparece enquanto o motor carrega. Tudo isso é arquivo nativo, nas pastas `android`, `ios` e `web`.

> [!analogia] A fachada e o capacho
>
> Quem passa na rua conhece a loja pela **placa**, e não pelas prateleiras. A mesma placa precisa funcionar na esquina redonda e na esquina reta. Ao entrar, o cliente pisa primeiro no **capacho**. Se ele for da cor do piso, a pessoa já se sente dentro. Se for branco em uma loja escura, o olho pisca.

```animacao
fachada-e-capacho-fl
```

## O que preparar

| Arquivo | Tamanho | Para quê |
| --- | --- | --- |
| Ícone cheio | 1024 × 1024, sem transparência | iOS, web e Android antigo |
| Frente | 1024 × 1024, fundo transparente | camada de cima no Android |
| Silhueta | 1024 × 1024, uma cor só | ícone temático do Android |
| Abertura | tamanho para telas 4x, fundo transparente | iOS, web e Android antigo |
| Abertura do Android 12 | 1152 × 1152, fundo transparente | Android 12 em diante |

Desenhe simples. O ícone vai aparecer do tamanho de uma unha. Letras miúdas somem.

## O ícone do Android tem camadas

Um **ícone adaptativo** é feito de duas folhas: o **fundo** e a **frente**. O fabricante do celular aplica o recorte que quiser: círculo, quadrado arredondado, gota. As folhas se mexem um pouco quando a pessoa arrasta o ícone.

Daí vem o erro mais comum: a ponta do desenho some no recorte. As folhas medem 108 por 108, e só o miolo de **66 por 66** é garantido. O desenho mora ali dentro.

```ramos
Folha de 108 | o fundo, que preenche tudo
Faixa de 18 em cada lado | reservada: pode ser cortada ou aparecer no movimento
Miolo de 66 | a área segura, onde o desenho fica
```

Há uma terceira folha, a **monocromática**. A partir do Android 13, a pessoa pode pintar os ícones com as cores do papel de parede, e o sistema usa essa silhueta. Nas versões recentes do Android 16, quem não a fornece ganha uma versão feita pelo sistema, nem sempre bonita.

No iOS há três variações do mesmo ícone: clara, escura e tingida.

## Gerar tudo de uma vez

São dezenas de arquivos. Fazê-los à mão é pedir para esquecer um. O pacote `flutter_launcher_icons` os gera a partir das imagens grandes:

```yaml pubspec.yaml
dev_dependencies:
  flutter_launcher_icons: ^0.14.4

flutter_launcher_icons:
  image_path: assets/marca/icone.png
  android: true
  min_sdk_android: 24
  adaptive_icon_background: "#7A3E1D"
  adaptive_icon_foreground: assets/marca/frente.png
  adaptive_icon_monochrome: assets/marca/silhueta.png
  ios: true
  remove_alpha_ios: true
  image_path_ios_dark_transparent: assets/marca/frente.png
  image_path_ios_tinted_grayscale: assets/marca/cinza.png
  web:
    generate: true
    image_path: assets/marca/icone.png
```

```bash
dart run flutter_launcher_icons
```

Rodamos em um projeto novo. Saíram **48 arquivos** de ícone só no iOS: dezesseis tamanhos em três variações. No Android, este é o arquivo que junta as folhas:

```xml android/app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
  <background android:drawable="@color/ic_launcher_background"/>
  <foreground>
      <inset
          android:drawable="@drawable/ic_launcher_foreground"
          android:inset="16%" />
  </foreground>
  <monochrome>
      <inset
          android:drawable="@drawable/ic_launcher_monochrome"
          android:inset="16%" />
  </monochrome>
</adaptive-icon>
```

O recuo de 16% de cada lado é padrão do pacote: ele encolhe o desenho para perto da área segura. Se o seu arquivo já veio com margem, o ícone fica pequeno demais. Ajuste com `adaptive_icon_foreground_inset`.

`remove_alpha_ios` tira a transparência, porque a App Store não a aceita no ícone.

## A abertura

Ao tocar no ícone, o motor do Flutter ainda precisa ser carregado. Nesse intervalo, quem desenha é o sistema. Um projeto novo mostra uma tela branca.

A regra que mais importa: **a mesma cor de fundo da primeira tela**. Assim a troca não pisca. Se o aplicativo tem tema escuro, a abertura também precisa ter.

### Android 12 mudou tudo

Do Android 12 em diante, **todo** aplicativo tem uma abertura padronizada pelo sistema. Ela aceita uma cor lisa e um desenho no centro, recortado em círculo. Não existe mais abertura com foto de tela cheia. Quem não configura nada vê o ícone do aplicativo ali.

A imagem central tem 1152 por 1152, e o desenho deve caber em um círculo de **768** no meio. O resto é cortado.

```yaml pubspec.yaml
dependencies:
  flutter_native_splash: ^2.4.8

flutter_native_splash:
  color: "#FFF7EC"
  color_dark: "#1E1410"
  image: assets/marca/abertura.png
  android_12:
    color: "#FFF7EC"
    color_dark: "#1E1410"
    image: assets/marca/abertura_12.png
```

```bash
dart run flutter_native_splash:create
```

A seção `android_12` não é opcional na prática. As linhas de cima **não valem** para o Android 12 em diante, que é a maior parte dos aparelhos em uso. O pacote criou este estilo, que só esses aparelhos leem:

```xml android/app/src/main/res/values-v31/styles.xml
<style name="LaunchTheme" parent="@android:style/Theme.Light.NoTitleBar">
    <item name="android:windowSplashScreenBackground">#FFF7EC</item>
    <item name="android:windowSplashScreenAnimatedIcon">@drawable/android12splash</item>
</style>
```

O `v31` no nome da pasta quer dizer "a partir da API 31", que é o Android 12. Tiramos do exemplo as linhas que não tratam da abertura.

### Não segure a porta

O pacote sabe manter a abertura na tela enquanto você carrega dados:

```dart lib/main.dart
void main() {
  final ligacao = WidgetsFlutterBinding.ensureInitialized();
  FlutterNativeSplash.preserve(widgetsBinding: ligacao);
  runApp(const Sebinho());
  // Mais tarde, com a primeira tela pronta:
  // FlutterNativeSplash.remove();
}
```

Use para uma leitura curta do próprio aparelho, como o tema escolhido. **Nunca** para esperar a rede: sem sinal, a pessoa olha para um desenho parado e fecha. Mostre a primeira tela e carregue nela. Veja [Tempo de abertura](/conceitos/tempo-de-abertura-no-flutter).

## O nome

O nome embaixo do ícone é curto. O Sebinho cabe; "Biblioteca Comunitária do Bairro" vira reticências.

| Onde | Arquivo | Campo |
| --- | --- | --- |
| Android | `AndroidManifest.xml` | `android:label` |
| iOS | `ios/Runner/Info.plist` | `CFBundleDisplayName` |
| Web | `web/manifest.json` e `web/index.html` | `name`, `short_name` e `title` |
| Windows | `windows/runner/Runner.rc` e `main.cpp` | `ProductName` e o título da janela |
| Lista de aplicativos abertos | no Dart | `title` do `MaterialApp` |

## O identificador é para sempre

Cada aplicativo tem um **identificador** único no mundo, como `br.com.sebinho.app`. No Android é o `applicationId`. No iOS é o *bundle identifier*. O costume é usar o seu endereço de internet ao contrário.

Depois da primeira publicação, ele **não muda**. Trocar o identificador cria **outro** aplicativo: quem tem o antigo não recebe a atualização, e as avaliações ficam para trás. Resolva isto no primeiro dia:

```bash
flutter create --org br.com.sebinho --project-name app sebinho
```

O valor de fábrica, `com.example`, é recusado pelas lojas. Se o projeto já existe, troque no `android/app/build.gradle.kts` (os campos `applicationId` e `namespace`), mova o `MainActivity.kt` para a pasta nova e ajuste o alvo Runner no Xcode.

- [ ] Vi o ícone em recorte redondo e quadrado
- [ ] Vi o ícone no tema escuro e no modo temático
- [ ] A abertura não pisca, nem no claro nem no escuro
- [ ] Testei a abertura em um Android 12 ou mais novo
- [ ] O identificador é o definitivo

> [!sim] Quando usar
>
> Antes do primeiro teste com gente de fora. Um aplicativo com o ícone do Flutter e o nome do projeto passa a impressão de inacabado.

> [!nao] Quando não usar
>
> Uma segunda "abertura" feita em Dart, com logotipo girando por três segundos. Ela só atrasa quem já esperou a primeira.

> [!atencao] Resumindo
>
> A placa tem de funcionar em qualquer esquina, então deixe margem no desenho. E o capacho é da cor do piso: quem entra não percebe onde a rua acabou.
