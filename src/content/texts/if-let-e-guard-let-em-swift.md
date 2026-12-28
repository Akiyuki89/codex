> [!definicao]
>
> **`if let`** e **`guard let`** olham dentro de um [optional](/conceitos/o-que-e-um-optional-em-swift). Se houver valor, ele ganha um nome comum, sem interrogação. A diferença é **onde** esse nome vale.

> [!analogia] Os ovos antes do bolo
>
> Antes de ligar o forno, você abre a geladeira. Tem ovos? **Se tiver**, faz uma omelete ali mesmo, e o assunto acaba: é o `if let`. Já para o bolo, a conversa é outra: **se não tiver, nem começo**. Passou dessa porta, os ovos estão na mão até o bolo sair do forno: é o `guard let`.

```animacao
ovos-antes-do-bolo-sw
```

## if let

```swift main.swift
let ultimaRega: Int? = 14

if let ultimaRega {
    print("Regada no dia \(ultimaRega)")
} else {
    print("Nunca regada")
}
```

```text
Regada no dia 14
```

`if let ultimaRega` é o jeito curto de `if let ultimaRega = ultimaRega`. O nome de dentro é outro, um `Int` comum, que some no fim das chaves. Você também pode escolher um nome diferente: `if let dia = ultimaRega`.

## guard let

```swift main.swift
func proximaRega(ultima: Int?, intervalo: Int?) -> String {
    guard let ultima else { return "Regue hoje: é a primeira vez" }
    guard let intervalo else { return "Diga de quantos em quantos dias" }

    let dia = ultima + intervalo
    return "Próxima no dia \(dia)"
}

print(proximaRega(ultima: nil, intervalo: 4))
print(proximaRega(ultima: 14, intervalo: nil))
print(proximaRega(ultima: 14, intervalo: 4))
```

```text
Regue hoje: é a primeira vez
Diga de quantos em quantos dias
Próxima no dia 18
```

Depois do `guard`, `ultima` e `intervalo` são `Int`, e o caminho principal fica reto, sem escada. O `else` é **obrigado a sair**: `return`, `throw`, `continue` ou `break`.

## Várias de uma vez

```swift main.swift
struct Leitura {
    var umidade: Int?
    var temperatura: Int?
}

func aviso(_ leitura: Leitura) -> String {
    if let umidade = leitura.umidade, let temperatura = leitura.temperatura, umidade < 30 {
        "Seco (\(umidade)%) com \(temperatura) graus"
    } else {
        "Nada a fazer, ou faltou leitura"
    }
}

print(aviso(Leitura(umidade: 12, temperatura: 31)))
print(aviso(Leitura(umidade: 12, temperatura: nil)))
print(aviso(Leitura(umidade: 80, temperatura: 31)))
```

```text
Seco (12%) com 31 graus
Nada a fazer, ou faltou leitura
Nada a fazer, ou faltou leitura
```

A vírgula quer dizer “e”. Cada parte pode usar o que as anteriores abriram: `umidade < 30` já trabalha com o valor aberto.

O preço é visível na saída: o `else` não sabe **qual** falhou. Se cada falta merece um recado diferente, use um `guard` para cada.

## while let

Repete enquanto vier valor. É o jeito de esvaziar uma fila:

```swift main.swift
var fila = ["Salsa", "Alecrim"]

while let planta = fila.popLast() {
    print("Regando", planta)
}
print("Fila vazia")
```

```text
Regando Alecrim
Regando Salsa
Fila vazia
```

## Qual usar

| Situação | Use |
| --- | --- |
| O valor só interessa em um pedacinho | `if let` |
| Sem o valor, o resto da função não faz sentido | `guard let` |
| Existe um reserva óbvio | [`??`](/conceitos/encadeamento-opcional-e-valor-padrao-em-swift) |
| Só quer saber se existe | `if valor != nil` |

> [!nao] Não abra e feche a mesma caixa
>
> Conferir com `if valor != nil` e depois usar `valor!` funciona hoje. Amanhã alguém separa as duas linhas, e a segunda vira uma queda. O `if let` faz as duas coisas de uma vez.

> [!atencao] Mudou lá fora, não mudou aqui
>
> O `if let` guarda uma **cópia** do que viu. Se o corpo mudar a variável original, o nome aberto continua com o valor antigo. Com `if var` você pode alterar o nome aberto, e isso **também** não altera o original: para salvar, atribua de volta.
