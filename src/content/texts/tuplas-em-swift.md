> [!definicao]
>
> **Tupla** é um grupo pequeno de valores, de tipos iguais ou diferentes, preso entre parênteses. Ela não precisa ser declarada antes: você escreve e usa.

> [!analogia] Os recados no clipe
>
> A vizinha deixa dois papéis para você: “12 cm” e “3 folhas novas”. Para não se separarem, ela passa um **clipe**. Você pega, lê, solta o clipe e joga fora. Se os papéis fossem ficar guardados o ano inteiro, ela usaria uma **ficha com campos**. O clipe é a tupla. A ficha é a struct.

```animacao
recados-no-clipe-sw
```

## Juntar e ler

```swift main.swift
let medida = (altura: 12.5, folhas: 3)

print(medida.altura)
print(medida.folhas)

let semNome = ("Alecrim", 4)
print(semNome.0, semNome.1)
```

```text
12.5
3
Alecrim 4
```

Sem nome, você lê pela posição, contando do zero. Com nome, ninguém precisa lembrar o que era o `.1`.

## Devolver duas coisas

Uma função devolve **um** valor. A tupla é um valor só, com dois dentro:

```swift main.swift
func menorEMaior(_ alturas: [Int]) -> (menor: Int, maior: Int)? {
    guard var menor = alturas.first, var maior = alturas.first else { return nil }

    for altura in alturas {
        menor = min(menor, altura)
        maior = max(maior, altura)
    }
    return (menor, maior)
}

if let (menor, maior) = menorEMaior([12, 7, 30, 18]) {
    print("De \(menor) a \(maior) cm")
}
print(menorEMaior([]) as Any)
```

```text
De 7 a 30 cm
nil
```

O `?` depois da tupla avisa que pode não haver resposta: lista vazia não tem menor nem maior. Isso é um [optional](/conceitos/o-que-e-um-optional-em-swift).

`let (menor, maior) = …` **desmonta** a tupla em dois nomes. O que não interessa vira `_`:

```swift main.swift
let (nome, _) = ("Alecrim", 4)
print(nome)
```

```text
Alecrim
```

## Trocar dois valores

```swift main.swift
var esquerda = "Salsa"
var direita = "Hortelã"

(esquerda, direita) = (direita, esquerda)
print(esquerda, direita)
```

```text
Hortelã Salsa
```

O lado direito é lido inteiro antes de o esquerdo mudar. Por isso não falta uma variável de apoio.

## Onde você já usa sem saber

```swift main.swift
let horta = ["Salsa", "Hortelã"]

for (posicao, planta) in horta.enumerated() {
    print(posicao + 1, planta)
}
```

```text
1 Salsa
2 Hortelã
```

`enumerated()` entrega pares de posição e valor. Percorrer um dicionário também entrega pares, com `key` e `value`.

## Tupla ou struct

| Situação | Use |
| --- | --- |
| Dois valores que saem de uma função e são usados na linha seguinte | Tupla |
| O grupo tem nome no assunto: planta, rega, medida | [Struct](/conceitos/structs-em-swift) |
| Vai para uma lista, para um arquivo ou para outra tela | Struct |
| Tem mais de três valores | Struct |

> [!nao] Não use tupla como chave de dicionário
>
> Ela não é `Hashable` e não segue protocolo nenhum. `[(Int, Int): String]` nem compila. Uma struct com dois campos resolve.

> [!atencao] Comparar tuplas funciona
>
> `(2026, 12) < (2027, 1)` é verdadeiro: compara o primeiro valor e, no empate, o segundo. É um jeito curto de [ordenar por dois critérios](/conceitos/ordenar-agrupar-e-juntar-em-swift). Vale para tuplas de até seis valores.
