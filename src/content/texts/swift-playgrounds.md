> [!definicao]
>
> **Playground** quer dizer “parquinho”: um lugar para escrever um pedaço de Swift e ver o resultado **na hora**, sem montar um projeto. O nome aparece em duas ferramentas: o **aplicativo** Swift Playground e a **macro `#Playground`**, dentro do Xcode.

> [!analogia] A caixa de areia
>
> Na caixa de areia, você faz um castelo em dois minutos, derruba e faz outro. Ninguém pede licença nem planta. Se o castelo ficou bom, aí sim você chama o pedreiro e **constrói com tijolo**, em outro lugar. A areia serve para descobrir a forma.

```animacao
caixa-de-areia-sw
```

## O aplicativo, no iPad ou no Mac

O **Swift Playground** é gratuito e está na loja da Apple. Ele tem dois lados:

- **Lições.** Você move um personagem num mundo em 3D dando ordens em Swift. Funciona com criança e com adulto que nunca programou.
- **Aplicativos.** Você cria um projeto com SwiftUI, vê a tela mudar enquanto digita e pode até enviar para a App Store, se tiver a conta paga.

O projeto dele tem o nome terminado em `.swiftpm` e abre também no Xcode, no Mac. Dá para começar no sofá e terminar na mesa.

O limite: a versão 4.7, de março de 2026, traz o Swift 6 e o conjunto de peças do **iOS 26**. O Xcode 27 já traz o do iOS 27. Se um exemplo desta trilha usar algo mais novo, ele não vai compilar no iPad.

## A macro `#Playground`, dentro do projeto

**Macro** é uma ordem que o compilador troca por código. Esta põe um parquinho **dentro de um arquivo do seu aplicativo**:

```swift Rega.swift
import Playgrounds

func proximaRega(ultima: Int, intervalo: Int) -> Int {
    ultima + intervalo
}

#Playground {
    let alecrim = proximaRega(ultima: 10, intervalo: 4)
    let manjericao = proximaRega(ultima: 12, intervalo: 1)
}
```

O **canvas**, a área à direita do editor, mostra o valor de cada linha: `alecrim` e `manjericao`. Se ele estiver fechado, abra em **Editor > Canvas** e clique em **Resume**. Mudou o código, o valor muda.

A vantagem sobre um arquivo separado é que ele enxerga as **suas** funções e os seus tipos. Você testa a conta de rega do jeito que ela está no aplicativo.

## Qual usar

| Situação | Use |
| --- | --- |
| Nunca programei | Aplicativo, começando pelas lições |
| Só tenho iPad | Aplicativo |
| Quero ver quanto dá uma conta do meu projeto | `#Playground` |
| Quero ver como fica uma tela | [Prévia](/conceitos/previews-em-swift), com `#Preview` |
| Estou no Linux ou no Windows | Um arquivo `main.swift` e o [terminal](/conceitos/swift-fora-do-mac) |

> [!sim] Use para tirar dúvida de linguagem
>
> “O que acontece se a lista estiver vazia?” Escreva três linhas e olhe. É mais rápido do que procurar, e a resposta vale para a sua versão.

> [!nao] Não more no parquinho
>
> Um projeto que cresceu precisa de testes, histórico e arquivos separados. Quando você começar a rolar a página para achar o que escreveu, é hora de sair.

> [!atencao] Olhar não é testar
>
> O parquinho mostra o valor, e quem confere é o seu olho. Amanhã, ninguém vai olhar de novo. Quando descobrir um caso que importa, transforme em um [teste](/conceitos/swift-testing), que confere sozinho toda vez.
