> [!definicao]
>
> Uma **função** é um trabalho com nome. Você entrega o que ela precisa, os **argumentos**, e ela devolve um resultado, o **retorno**. No Swift, cada entrega leva um **rótulo**, uma palavra que diz para que ela serve.

> [!analogia] A etiqueta do presente
>
> Numa festa com quarenta embrulhos, cada um tem uma etiqueta: **de** Marta **para** Léo. Sem ela, ninguém sabe quem deu e quem ganha. O embrulho é o mesmo, e a etiqueta evita a confusão. `transferir(5, 3)` é um embrulho sem etiqueta. `transferir(litros: 5, para: 3)` se explica.

```animacao
etiqueta-do-presente-sw
```

## A forma

```swift main.swift
func regar(planta: String, ml: Int) -> String {
    return "\(planta) recebeu \(ml) ml"
}

let recado = regar(planta: "Alecrim", ml: 200)
print(recado)
```

```text
Alecrim recebeu 200 ml
```

- `func` começa a função, e `regar` é o nome.
- Entre parênteses vão os **parâmetros**, com o tipo de cada um.
- `-> String` é o tipo do que volta. Sem a seta, ela não devolve nada.
- `return` entrega o resultado e **termina** a função ali.

Quando o corpo é uma expressão só, o `return` pode sumir:

```swift main.swift
func litros(_ ml: Int) -> Double { Double(ml) / 1000 }
print(litros(250))
```

```text
0.25
```

## Dois nomes para o mesmo parâmetro

Quem **chama** quer uma frase. Quem **escreve** a função quer um nome útil lá dentro. O Swift deixa ter os dois:

```swift main.swift
func mover(_ planta: String, de origem: String, para destino: String) {
    print("\(planta): \(origem) -> \(destino)")
}

mover("Hortelã", de: "sala", para: "varanda")
```

```text
Hortelã: sala -> varanda
```

| Escrito assim | Quem chama usa | Dentro da função |
| --- | --- | --- |
| `ml: Int` | `ml:` | `ml` |
| `de origem: String` | `de:` | `origem` |
| `_ planta: String` | Nada | `planta` |

`mover("Hortelã", de: "sala", para: "varanda")` se lê quase como português. É o jeito Swift, e as funções da Apple seguem o mesmo estilo.

## Rótulo não é enfeite

Ele é obrigatório, e a ordem também:

```swift main.swift
func mover(_ planta: String, de origem: String, para destino: String) {
    print("\(planta): \(origem) -> \(destino)")
}

mover("Hortelã", "sala", "varanda")
```

```text
main.swift:5:6: error: missing argument labels 'de:para:' in call
3 | }
4 |
5 | mover("Hortelã", "sala", "varanda")
  |      `- error: missing argument labels 'de:para:' in call
6 |
```

E faz parte do **nome**. Estas são duas funções diferentes, e convivem:

```swift main.swift
func regar(ml: Int) -> String { "com \(ml) ml" }
func regar(copos: Int) -> String { "com \(copos) copos" }

print(regar(ml: 200), regar(copos: 2))
```

```text
com 200 ml com 2 copos
```

Quando alguém escreve `mover(_:de:para:)`, está citando a função pelo nome completo.

## O que ela recebe, ela não muda

```swift main.swift
func dobrar(ml: Int) -> Int {
    ml = ml * 2
    return ml
}
```

```text
main.swift:2:5: error: cannot assign to value: 'ml' is a 'let' constant
1 | func dobrar(ml: Int) -> Int {
2 |     ml = ml * 2
  |     `- error: cannot assign to value: 'ml' is a 'let' constant
3 |     return ml
4 | }
```

O parâmetro é um `let`. Crie outro nome, `var total = ml * 2`, ou use [inout](/conceitos/parametros-inout-em-swift) quando a ideia for mesmo mexer no original.

## Função é um valor

Ela pode ser guardada em uma variável e entregue a outra função. O tipo diz o que entra e o que sai:

```swift main.swift
func gentil(_ nome: String) -> String { "Olá, \(nome)!" }
func seco(_ nome: String) -> String { nome }

func avisar(_ plantas: [String], usando estilo: (String) -> String) {
    for planta in plantas { print(estilo(planta)) }
}

avisar(["Salsa", "Alecrim"], usando: gentil)
avisar(["Cacto"], usando: seco)
```

```text
Olá, Salsa!
Olá, Alecrim!
Cacto
```

`(String) -> String` se lê “recebe um texto e devolve um texto”. As [closures](/conceitos/closures-em-swift) levam essa ideia adiante.

## Dar bons nomes

> [!sim] Leia a chamada em voz alta
>
> `horta.remover(planta, por: .praga)` é uma frase. `horta.remover(planta: planta, motivo: motivo)` repete palavras. Escreva pensando em quem **chama**, porque a função é escrita uma vez e chamada muitas.

> [!nao] Não use verbo para o que só responde
>
> Função que **faz** algo começa com verbo: `regar`, `salvar`. A que só **conta** algo leva nome do que devolve: `litros(…)`, `distancia(ate:)`.

> [!atencao] Use o resultado
>
> Chamar uma função que devolve algo e jogar fora o resultado gera aviso, porque costuma ser engano. Se for normal ignorar, marque a função com `@discardableResult`. Se for só daquela vez, escreva `_ = regar(…)`.
