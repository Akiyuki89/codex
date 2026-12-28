> [!definicao]
>
> **Swift** é uma linguagem de programação: um jeito de escrever ordens que um computador, um iPhone ou um relógio conseguem seguir. A Apple a criou para que o código fosse **curto**, **rápido** e **conferido antes** de rodar.

> [!analogia] O cinto que apita
>
> Num carro antigo, você podia sair sem cinto, e só descobria o erro na batida. Num carro novo, o painel **apita antes de você sair da garagem**. Dá trabalho? Um pouco. Só que o apito acontece parado, e não a cem por hora. O Swift é o carro que apita: ele reclama enquanto você escreve, e não na mão de quem usa.

```animacao
cinto-que-apita-sw
```

## Como é a cara dela

Nesta trilha vamos montar aos poucos o **Minha Horta**, um diário de plantas em vasos: plantas, regas, fotos e lembretes. Este é o primeiro pedacinho:

```swift main.swift
struct Planta {
    let nome: String
    let diasEntreRegas: Int
}

let horta = [
    Planta(nome: "Manjericão", diasEntreRegas: 1),
    Planta(nome: "Alecrim", diasEntreRegas: 4),
]

for planta in horta {
    print("\(planta.nome): regar a cada \(planta.diasEntreRegas) dia(s)")
}
```

```text
Manjericão: regar a cada 1 dia(s)
Alecrim: regar a cada 4 dia(s)
```

Mesmo sem saber programar, dá para seguir a história:

1. `struct Planta` cria uma **ficha**. Toda planta tem nome e intervalo de rega.
2. `let horta` guarda uma **lista** com duas fichas preenchidas.
3. `for planta in horta` repete a ordem de dentro **para cada planta**.
4. `print` escreve uma linha. O `\( )` abre um buraco no texto e põe um valor ali.

## O apito, de verdade

Troque um número por uma palavra e tente rodar:

```swift main.swift
struct Planta {
    let nome: String
    let diasEntreRegas: Int
}

let salsa = Planta(nome: "Salsa", diasEntreRegas: "dois")
```

```text
main.swift:6:51: error: cannot convert value of type 'String' to expected argument type 'Int'
4 | }
5 |
6 | let salsa = Planta(nome: "Salsa", diasEntreRegas: "dois")
  |                                                   `- error: cannot convert value of type 'String' to expected argument type 'Int'
7 |
```

Quem falou foi o **compilador**, o programa que lê o seu texto, confere tudo e o transforma em algo que a máquina executa. A mensagem diz o arquivo, a linha 6 e o motivo: ali cabe um número inteiro (`Int`), e veio um texto (`String`). Com esse engano dentro, o aplicativo **nem chega a existir**.

## De onde veio

A Apple apresentou o Swift em junho de 2014. Até ali, aplicativos de iPhone eram escritos em [Objective-C](/conceitos/swift-e-objective-c), uma linguagem dos anos 1980. Em dezembro de 2015, o Swift virou projeto **aberto**: qualquer pessoa pode ler o código dele, sugerir mudanças e usar de graça.

A trilha usa a versão **6.4**, que acompanha o Xcode 27. Os exemplos foram rodados com a **6.4.4**, de dezembro de 2026.

## Três ideias que se repetem

| Ideia | O que muda para você |
| --- | --- |
| **Segura** | “Pode não ter valor” faz parte do tipo. Esquecer de tratar vira erro de compilação. É o assunto dos [optionals](/conceitos/o-que-e-um-optional-em-swift) |
| **Rápida** | O código vira instruções diretas do processador, sem um programa intérprete no meio |
| **Clara de ler** | Os nomes fazem parte da frase: `regar(manjericao, com: 200)` se lê quase como português |

## Três nomes que se confundem

- **Swift** é a língua.
- **SwiftUI** é a ferramenta da Apple para montar **telas** usando essa língua.
- **Xcode** é o **programa** onde se escreve, se testa e se publica.

Por isso a trilha vai nesta ordem: primeiro a língua, que roda até em computador sem maçã; depois as telas; por fim arquitetura, desempenho e publicação na loja.

> [!sim] Serve bem para
>
> Aplicativos de iPhone, iPad, Mac, Apple Watch e Apple TV. Também atende servidores e programas pequenos de terminal.

> [!nao] Não é a primeira escolha para
>
> Um aplicativo só para Android, onde o [Kotlin](/conceitos/o-que-e-o-kotlin) tem muito mais ferramentas, ou para treinar modelos de aprendizado de máquina, onde quase tudo é Python.

> [!atencao] O número 6 esconde dois assuntos
>
> A **versão do compilador** (6.4) e o **modo de linguagem** (5 ou 6) são coisas diferentes. O compilador 6.4 aceita os dois modos. O modo 6 é mais rígido quando várias tarefas mexem no mesmo dado ao mesmo tempo. Se um exemplo da internet compila no projeto do colega e não no seu, confira o modo antes de culpar o código. A mudança tem artigo próprio: [migrar para o modo Swift 6](/conceitos/migrar-para-o-modo-swift-6).
