> [!definicao]
>
> O Swift é um projeto **aberto**, com instalação oficial para **Linux** e **Windows**. Fora do Mac você tem a linguagem inteira, os pacotes e os testes. O que fica para trás são as **telas** da Apple e a **montagem** do aplicativo de iPhone.

> [!analogia] O cantor em turnê
>
> O cantor viaja com a **voz** e o repertório. Ele canta em qualquer cidade. O que não cabe na mala é o **palco**: luzes, telão, cortina. Em cada lugar, ele usa o que a casa oferece. A linguagem é a voz. SwiftUI é um palco que só existe na casa da Apple.

```animacao
cantor-em-turne-sw
```

## O que viaja

| Peça | Linux | Windows |
| --- | --- | --- |
| Compilador e biblioteca padrão | Sim | Sim |
| Foundation: datas, arquivos, rede | Sim | Sim |
| Tarefas ao mesmo tempo (`async`, actors) | Sim | Sim |
| Pacotes (`swift package`) e testes | Sim | Sim |
| SwiftUI, UIKit, SwiftData | Não | Não |
| Xcode, simulador, envio para a loja | Não | Não |

## Instalar no Linux

O caminho oficial é o **Swiftly**, um programa que baixa versões do Swift, confere e troca de uma para outra. O comando de instalação está em `swift.org/install`. Depois:

```bash
swiftly install latest
swift --version
```

No **Windows**, a mesma página traz o instalador. Outra saída é usar o Linux dentro do Windows, o WSL, e seguir por ali.

Os exemplos desta trilha que não são tela foram compilados e rodados em Linux, com o Swift 6.4.4.

## Um projeto

```bash
mkdir Horta && cd Horta
swift package init --type executable
swift run
swift test
```

O primeiro comando cria a pasta, o `run` compila e executa, e o `test` roda os testes. O último trecho da saída do `swift test`, no projeto recém-criado:

```text Trecho da saída
◇ Test run started.
↳ Testing Library Version: 6.4.4 (e8fb4ac7ece3c3e)
↳ Target Platform: x86_64-unknown-linux-gnu
◇ Test example() started.
✔ Test example() passed after 0.001 seconds.
✔ Test run with 1 test in 0 suites passed after 0.001 seconds.
```

Para editar, instale o **VS Code** com a extensão **Swift**. Ela completa nomes, sublinha erros e roda os testes. A extensão também está no Open VSX, a loja usada por editores parecidos.

## Código que precisa saber onde está

```swift main.swift
import Foundation

#if canImport(SwiftUI)
print("Aqui há telas da Apple")
#else
print("Aqui não há SwiftUI")
#endif

#if os(Linux)
print("Rodando em Linux")
#elseif os(iOS)
print("Rodando em iPhone")
#endif
```

```text
Aqui não há SwiftUI
Rodando em Linux
```

Use isso **nas bordas**. Se a cada três linhas houver um `#if`, a regra e a tela estão misturadas.

Um detalhe que pega todo mundo: em Linux, a parte de rede da Foundation mora em um módulo separado. Quem usa `URLSession` precisa disto no topo do arquivo:

```swift Rede.swift
import Foundation
#if canImport(FoundationNetworking)
import FoundationNetworking
#endif

let sessao = URLSession.shared
print(type(of: sessao))
```

```text
URLSession
```

## Fazer aplicativo de iPhone sem Mac

Dá para adiantar **muito**, e não dá para terminar:

1. Escreva as regras em um [pacote](/conceitos/swift-package-manager): plantas, datas, contas, conversas com o servidor.
2. Teste tudo no Linux ou no Windows.
3. A tela, a assinatura e o envio precisam de um Mac. Ele pode ser **alugado**: há serviços de Mac na nuvem e de montagem automática, como o [Xcode Cloud](/conceitos/ci-cd-com-xcode-cloud), que faz parte da conta paga.

> [!sim] Mantenha a regra longe da tela
>
> É bom conselho mesmo para quem tem Mac. Um pacote sem SwiftUI compila em segundos e roda os testes sem abrir simulador.

> [!nao] Não confie em atalhos milagrosos
>
> Aparecem promessas de gerar aplicativo de iPhone no Windows com um clique. Ou usam um Mac alugado por trás, ou burlam as regras de assinatura da Apple.

> [!atencao] A ordem do dicionário e outros sustos
>
> Programa que passa no Mac e falha no Linux quase sempre dependia de algo que ninguém prometeu: a ordem de um dicionário, o formato exato de uma data, maiúsculas no nome do arquivo. O Linux diferencia `Horta.swift` de `horta.swift`, e o Mac, na configuração comum, não.
