> [!definicao]
>
> As três **encerram o programa** de propósito. Elas dizem: “se chegamos aqui, há um **defeito no código**, e continuar seria pior”. `assert` vale só enquanto você desenvolve. `precondition` vale sempre. `fatalError` não confere nada: para e pronto.

> [!analogia] O freio do elevador
>
> O elevador tem um freio que trava se o cabo se soltar. Ninguém o aciona porque alguém apertou o andar errado. Ele existe para a situação que **não deveria acontecer**. Quando dispara, todos ficam parados entre dois andares, o que é ruim. A alternativa seria pior.

```animacao
freio-do-elevador-sw
```

## O que cada uma faz

```swift main.swift
func abrirComporta(porcento: Int) {
    assert(porcento >= 0, "quem chamou deveria ter conferido")
    precondition(porcento <= 100, "acima de 100 estoura o cano")
    print("comporta em \(porcento)%")
}

abrirComporta(porcento: 60)
abrirComporta(porcento: 250)
```

```text
comporta em 60%
main/main.swift:3: Precondition failed: acima de 100 estoura o cano
```

A primeira chamada passou. A segunda parou o programa, com o arquivo, a linha e a mensagem.

## Desenvolvimento e publicação

O comportamento muda com o modo de compilação. O mesmo `assert`, agora compilado como na loja:

```swift main.swift
func abrirComporta(porcento: Int) {
    assert(porcento >= 0, "quem chamou deveria ter conferido")
    print("comporta em \(porcento)%")
}

abrirComporta(porcento: -5)
```

```text
comporta em -5%
```

O `assert` **sumiu**. Nem a pergunta foi feita, e a comporta aceitou -5. Este é o quadro:

| | Desenvolvimento (`-Onone`) | Publicação (`-O`) |
| --- | --- | --- |
| `assert` | Confere e para | Não confere |
| `precondition` | Confere e para | Confere e para |
| `fatalError` | Para | Para |
| Mensagem do `precondition` | Aparece | **Não** aparece |
| Mensagem do `fatalError` | Aparece | Aparece |

A linha da mensagem costuma surpreender. No ensaio com o Swift 6.4.4 em modo de publicação, a queda do `precondition` só dizia `precondition failure`, sem o texto. Se a frase precisa chegar ao [relatório de falhas](/conceitos/relatorio-de-falhas-em-producao-em-swift), use `guard` com `fatalError`.

## Qual é o caso

A pergunta que decide é **de quem é a culpa**:

| Aconteceu | Culpa | Use |
| --- | --- | --- |
| A pessoa digitou letras no campo de ml | Da vida | [`throws`](/conceitos/throws-try-e-catch-em-swift) ou `nil`, e uma mensagem |
| A internet caiu | Da vida | `throws` |
| O arquivo que vem **dentro** do aplicativo não existe | Sua | `fatalError` |
| Outra parte do código passou posição negativa | Sua | `precondition` |
| Uma suspeita, enquanto você programa | Sua | `assert` |

## fatalError como tampão

Ele nunca volta, e o compilador sabe disso. Serve onde é preciso “devolver algo” e não há o que devolver:

```swift main.swift
enum Luz: String { case sol, sombra }

func luzDoCatalogo(_ texto: String) -> Luz {
    guard let luz = Luz(rawValue: texto) else {
        fatalError("catalogo.json tem uma luz desconhecida: \(texto)")
    }
    return luz
}

print(luzDoCatalogo("sombra"))
```

```text
sombra
```

O catálogo vem no aplicativo e foi escrito por você. Se estiver errado, é melhor descobrir na **primeira** execução, na sua mesa. Se ele viesse do servidor, a resposta teria de ser outra: o servidor muda sem pedir licença.

`fatalError("falta fazer")` também marca uma função que você ainda não escreveu. Só não o esqueça lá.

> [!sim] Escreva o porquê, e não o quê
>
> “índice inválido” a linha já conta. “A lista vem ordenada de `carregar()`, e aqui não veio” diz onde procurar.

> [!nao] Não pare o aplicativo por causa de dado de fora
>
> Uma resposta estranha do servidor, com um `fatalError` no caminho, fecha o aplicativo de **todo mundo** ao mesmo tempo, a cada abertura, até você publicar uma correção.

> [!atencao] Não ponha trabalho dentro do assert
>
> `assert(fila.remover(planta))` remove a planta enquanto você desenvolve, e **não remove** na versão da loja, porque a expressão inteira desaparece. Faça o trabalho em uma linha e confira o resultado na outra.
