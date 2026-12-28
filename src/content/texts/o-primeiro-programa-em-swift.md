> [!definicao]
>
> Um **programa** é uma lista de ordens. O computador segue uma por uma, na ordem em que aparecem. O primeiro costuma fazer uma coisa só: **escrever uma frase** na tela.

> [!analogia] A primeira pedalada
>
> Ninguém aprende a andar de bicicleta lendo sobre equilíbrio. Você sobe, dá **uma pedalada**, balança e põe o pé no chão. O primeiro programa é essa pedalada. A frase na tela não importa. O que importa é descobrir que **a bicicleta anda** quando você empurra.

```animacao
primeira-pedalada-sw
```

## Uma linha

```swift main.swift
print("Oi, horta!")
```

```text
Oi, horta!
```

- `print` é uma **função**: uma ordem que já vem pronta. Ela escreve.
- Os parênteses levam o que você entrega para ela.
- As aspas dizem que aquilo é **texto**, e não outra ordem.

Não há ponto e vírgula no fim. No Swift, a linha nova já separa as ordens.

## Onde rodar

| Você tem | Faça |
| --- | --- |
| Mac com Xcode | File > New > Project, **Choose Template**, macOS, **Command Line Tool** |
| iPad | Um projeto novo no [Swift Playground](/conceitos/swift-playgrounds) |
| Linux ou Windows | Um arquivo `main.swift` e o comando abaixo |

```bash
swift main.swift
```

Começar por um programa de terminal, e não por uma tela, é de propósito. Menos peças em volta, menos lugares para se perder.

## Várias ordens

```swift main.swift
let planta = "Hortelã"
var copos = 2

print("Vou regar:", planta)
copos = copos + 1
print("Copos usados:", copos)

// Isto é um comentário. O compilador pula esta linha.
```

```text
Vou regar: Hortelã
Copos usados: 3
```

De cima para baixo, sem pular. `let` e `var` dão nome a um valor, e a diferença entre eles é o [próximo assunto](/conceitos/let-e-var-em-swift).

## Perguntar e responder

```swift main.swift
print("Qual planta você regou?")

let resposta = readLine() ?? ""

if resposta.isEmpty {
    print("Você não escreveu nada.")
} else {
    print("Anotado: \(resposta), regada hoje.")
}
```

A pessoa digita `Sálvia` e aperta Enter:

```text
Qual planta você regou?
Anotado: Sálvia, regada hoje.
```

`readLine()` espera uma linha do teclado. Pode não vir nenhuma, então ele devolve um **valor que pode faltar**. O `?? ""` quer dizer “se faltou, use um texto vazio”. Os detalhes estão em [optionals](/conceitos/o-que-e-um-optional-em-swift).

## Errar de propósito

Apague uma aspa e rode. É um bom hábito, porque você passa a conhecer a mensagem antes de precisar dela:

```swift main.swift
print("Oi, horta!)
```

```text
main.swift:1:7: error: unterminated string literal
1 | print("Oi, horta!)
  |       `- error: unterminated string literal
2 |
```

O compilador aponta a linha 1 e diz que o texto começou e não terminou. Leia a linha que tem `error:`. O resto é ajuda para achar o lugar.

## Do arquivo solto ao projeto

Quando houver mais de um arquivo, peça uma pasta arrumada:

```bash
mkdir Horta && cd Horta
swift package init --type executable
swift run
```

```arvore
Horta/
├── Package.swift  # nome do projeto e suas partes
├── Sources/
│   └── Horta/
│       └── Horta.swift  # o seu código
└── Tests/
    └── HortaTests/
        └── HortaTests.swift  # os testes
```

O `swift run` compila e executa. O arquivo gerado começa de um jeito diferente:

```swift Horta.swift
@main
struct Horta {
    static func main() {
        print("Hello, world!")
    }
}
```

```text
Hello, world!
```

Aqui o começo não é o topo do arquivo, e sim a função `main()` do tipo marcado com **`@main`**. É assim que um aplicativo de iPhone também diz onde começa.

> [!nao] Não misture os dois jeitos
>
> Ordens soltas só valem no arquivo chamado `main.swift`. Se o projeto já tem um tipo com `@main`, ele não pode ter ordens soltas em lugar nenhum. O compilador recusa: seriam dois começos.

> [!atencao] O print não aparece para quem usa
>
> Num aplicativo de iPhone, o texto do `print` sai na área de depuração do Xcode, para você. A pessoa com o celular na mão não vê nada. Para mostrar algo a ela, é preciso uma tela, com [Text](/conceitos/text-image-e-button-em-swift).
