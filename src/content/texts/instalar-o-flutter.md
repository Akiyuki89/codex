> [!definicao]
>
> Instalar o Flutter é pôr no computador o **SDK** (*software development kit*, o pacote com as ferramentas) e, depois, a ferramenta de **cada destino** que você quer atender. O comando **`flutter doctor`** examina a instalação e lista o que falta.

> [!analogia] Montar o aquário antes do peixe
>
> Quem compra o peixe primeiro passa aperto. A ordem certa é vidro, areia, água, filtro, e só então o peixe. No fim, uma **fita de teste** diz se a água está boa. Com o Flutter é igual: primeiro o SDK, depois as ferramentas do destino, e o `flutter doctor` é a fita. O aplicativo entra por último.

```animacao
aquario-antes-do-peixe-fl
```

## A ordem

**Do zero ao primeiro projeto**

```fluxo
Git instalado
VS Code com a extensão Flutter
A extensão baixa o SDK do Flutter
Ferramenta do destino: navegador, Android Studio ou Xcode
flutter doctor sem pendência no destino escolhido
```

1. **Git** é o programa que guarda versões de código. O Flutter usa o Git para se atualizar.
2. No VS Code, instale a extensão **Flutter**. Abra a paleta de comandos e escolha criar um projeto Flutter. Se ela não achar o SDK, oferece baixar.
3. Aceite acrescentar o Flutter ao **PATH**, a lista de pastas em que o terminal procura comandos.
4. Feche e abra o terminal, e confira:

```bash
flutter --version
flutter doctor
```

Prefere outro editor? Dá para baixar o pacote compactado no site oficial e extrair. Escolha uma pasta sua, **sem espaço nem acento** no caminho.

## O que cada destino pede

| Quer testar em | Precisa de | Funciona em |
| --- | --- | --- |
| Navegador | Chrome ou Edge | Windows, macOS, Linux |
| Android | Android Studio, com o SDK do Android | Windows, macOS, Linux |
| iPhone | Xcode | **Só macOS** |
| Programa de Windows | Visual Studio com C++ | Só Windows |

Comece pelo **navegador**. É o que menos pede, e já mostra a sua tela. O Android fica para quando o primeiro projeto estiver rodando.

## Lendo o flutter doctor

Este é um resultado de verdade, em um Linux recém-instalado, sem as ferramentas de destino:

```text
Doctor summary (to see all details, run flutter doctor -v):
[✓] Flutter (Channel stable, 3.50.4, …)
[✗] Android toolchain - develop for Android devices
    ✗ Unable to locate Android SDK.
      Install Android Studio from: https://developer.android.com/studio/index.html
      …
[✗] Chrome - develop for the web (Cannot find Chrome executable at google-chrome)
    ! Cannot find Chrome. Try setting CHROME_EXECUTABLE to a Chrome executable.
[✗] Linux toolchain - develop for Linux desktop
    ✗ clang++ is required for Linux development.
      …
[✓] Connected device (1 available)
[✓] Network resources

! Doctor found issues in 3 categories.
```

- **`[✓]`** está pronto.
- **`[✗]`** falta, e a linha de baixo diz **o que fazer**.
- **`[!]`** existe, mas incompleto.

Não persiga todos os verdes. Se você só vai para o Android, o X do Chrome pode ficar ali para sempre.

## As licenças do Android

Depois do Android Studio, o doctor costuma reclamar das licenças. São os termos de uso do kit do Android, e quem aceita é você:

```bash
flutter doctor --android-licenses
```

O comando mostra cada texto e pergunta. Leia antes de responder.

## Problemas comuns

| Mensagem ou sintoma | Causa provável |
| --- | --- |
| `flutter: command not found` | O PATH não foi ajustado, ou o terminal está aberto desde antes |
| `Unable to locate Android SDK` | O Android Studio nunca foi aberto, ou o SDK está em outra pasta |
| Duas versões do Dart brigando | Você instalou o Dart à parte. Remova: o Flutter traz o dele |

> [!sim] Fique no canal stable
>
> O Flutter tem dois canais: o **stable**, renovado a cada três meses, mais ou menos, e o **beta**, todo mês. Para aprender e para publicar, use o stable. A atualização é um comando, `flutter upgrade`.

> [!nao] Instalar com sudo ou na pasta do sistema
>
> O Flutter escreve na própria pasta quando se atualiza. Em um lugar protegido, ele falha na primeira atualização.

> [!atencao] Sem Mac, ainda há iPhone
>
> Você escreve o código em Windows ou Linux e deixa **um Mac alugado na nuvem** montar o pacote da Apple, em um serviço de [CI/CD](/conceitos/ci-cd-para-flutter). Para ver e sentir a tela no dia a dia, use o Android ou o navegador.
