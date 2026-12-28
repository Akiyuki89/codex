> [!definicao]
>
> O **tempo de compilação** é o que o Swift leva para transformar o seu código em programa. Há dois: **do zero** (*clean build*), quando tudo é feito de novo, e **incremental**, quando só o que mudou é refeito. O segundo acontece dezenas de vezes por dia, e é o que define o ritmo do seu trabalho.

> [!analogia] Trocar uma telha ou o telhado
>
> Quebrou uma telha. O pedreiro sobe, troca **aquela**, desce. Cinco minutos. Isso só funciona porque as telhas são peças separadas, cada uma no seu lugar. Se o telhado fosse uma laje única, qualquer trinca pedia refazer tudo. E há um terceiro caso: a telha que quebrou **segura** as vizinhas, e é preciso levantar meia dúzia para alcançá-la.

```animacao
telha-ou-telhado-sw
```

## Primeiro, medir

- No Xcode: **Product > Perform Action > Build With Timing Summary**. No relatório da compilação, no fim, está o tempo de cada tipo de tarefa.
- No terminal: `xcodebuild -showBuildTimingSummary`.

Faça duas medidas: uma do zero, e outra depois de mudar **uma linha** dentro de uma função. Se a segunda está em poucos segundos, você tem um bom projeto. Se ela é quase igual à primeira, alguma coisa está sendo refeita à toa.

## A expressão que trava o compilador

Você escreve uma linha, e o Xcode pensa, pensa, e desiste:

```swift Dificil.swift
func somarQuemTem(_ manha: Int?, _ tarde: Int?, _ noite: Int?) -> Int? {
    [manha, tarde, noite].reduce(0) { $0 != nil && $1 != nil ? $0! + $1! : ($0 != nil ? $0! : ($1 != nil ? $1! : nil)) }
}
```

```text
Dificil.swift:2:5: error: the compiler is unable to type-check this expression in reasonable time; try breaking up the expression into distinct sub-expressions
1 | func somarQuemTem(_ manha: Int?, _ tarde: Int?, _ noite: Int?) -> Int? {
2 |     [manha, tarde, noite].reduce(0) { $0 != nil && $1 != nil ? $0! + $1! : ($0 != nil ? $0! : ($1 != nil ? $1! : nil)) }
  |     `- error: the compiler is unable to type-check this expression in reasonable time; try breaking up the expression into distinct sub-expressions
3 | }
4 |
```

O motivo é a [inferência de tipos](/conceitos/inferencia-de-tipos-em-swift). Você não disse o tipo de nada, e cada `+`, `!=`, `?:` e `nil` tem **dezenas** de significados possíveis. O compilador precisa testar combinações, e elas se **multiplicam**. Depois de um limite, ele para.

A mesma função, em passos:

```swift main.swift
func somarQuemTem(_ manha: Int?, _ tarde: Int?, _ noite: Int?) -> Int? {
    let regas: [Int] = [manha, tarde, noite].compactMap { $0 }
    return regas.isEmpty ? nil : regas.reduce(0, +)
}
print(somarQuemTem(200, nil, 150) as Any, somarQuemTem(nil, nil, nil) as Any)
```

```text
Optional(350) nil
```

Ficou mais curta e mais fácil de ler. A regra geral: **escreva o tipo** (`let total: Double = …`) e **dê nome às partes** da conta. O `body` do SwiftUI sofre do mesmo mal. Quando ele cresce, separe em views menores.

## Achar as próximas

O compilador avisa das expressões lentas **antes** de elas travarem. Em **Build Settings > Other Swift Flags**, no Debug:

```text Other Swift Flags
-Xfrontend -warn-long-expression-type-checking=100
-Xfrontend -warn-long-function-bodies=200
```

Rodamos a primeira opção sobre a função acima, com o limite em 20, e o aviso foi este:

```text
warning: expression took 4734ms to type-check (limit: 20ms)
```

Quase **cinco segundos** em uma linha, num computador bom. São opções internas do compilador, sem promessa de que continuem existindo. Servem para investigar.

## Dividir em módulos ajuda?

Ajuda, e não em tudo. Montamos dois projetos iguais, com 120 arquivos: num, todos no mesmo módulo; no outro, em [dez pacotes de doze](/conceitos/pacotes-por-funcionalidade-em-swift). O tempo é da ferramenta do Swift no Linux (x86_64), em segundos:

| | Um módulo | Dez módulos |
| --- | --- | --- |
| Do zero, Debug | 7,8 | 10,3 |
| Nada mudou, Debug | 0,8 | 0,9 |
| Mudou uma função, Debug | 1,7 | 1,3 |
| Nova propriedade pública, Debug | 1,7 | 1,4 |
| Mudou uma função, **Release** | 21,4 | 3,4 |

Três leituras:

- **Do zero**, os módulos **atrasaram**. Cada um tem o seu preço de entrada, e uns esperam os outros.
- **No dia a dia, em Debug**, a diferença foi pequena. A compilação incremental já refaz só os arquivos atingidos.
- **Em Release**, foi enorme. Ali o compilador otimiza o módulo **inteiro** de uma vez. Uma vírgula refaz os 120 arquivos, ou só os 12.

Num projeto cem vezes maior, os números mudam, e a única medida que vale é a sua.

## O que mais costuma pesar

| Suspeito | O que fazer |
| --- | --- |
| Um **Run Script** que roda sempre | Declare os arquivos de entrada e de saída. Sem isso, o Xcode o executa a cada compilação |
| Um módulo de que **todos** dependem | Mantenha-o pequeno e estável: mudou, todos esperam |
| `public` em tudo | O que é público conta para quem importa. Deixe `internal` ou `private` |
| [Macros](/conceitos/macros-em-swift) com a biblioteca de sintaxe | Prefira pacotes que a tragam pronta |
| Trocar de galho no Git toda hora | O **Compilation Caching** guarda o que já foi compilado |

O último é um ajuste do projeto, em Build Settings: **Enable Compilation Caching**. Ele guarda o resultado de cada tarefa pelo conteúdo de entrada. Voltou ao galho de ontem, ele aproveita.

## Compilar menos vezes

O segundo mais barato é o que você não gasta. Um [preview](/conceitos/previews-em-swift) mostra a tela sem abrir o aplicativo inteiro. E uma regra que mora num pacote sem SwiftUI roda os seus testes em um instante, sem simulador.

> [!sim] Escreva o tipo nas constantes com conta
>
> `let area: Double = largura * altura` custa oito letras. Ajuda o compilador e quem lê.

> [!nao] Não apague o DerivedData por hábito
>
> Essa pasta é a memória da compilação incremental. Apagar resolve um defeito raro e faz você pagar uma compilação do zero. Deixe para quando algo estiver mesmo estranho.

> [!atencao] O número que aparece no Xcode soma o trabalho paralelo
>
> No resumo de tempos, “compilar Swift” pode dizer 90 segundos numa compilação que levou 15. São vários núcleos trabalhando juntos. Compare o tempo **total** do relógio, e use a soma só para saber quem pesa mais.
