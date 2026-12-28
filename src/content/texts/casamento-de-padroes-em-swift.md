> [!definicao]
>
> Um **padrão** é um **molde**. O Swift compara o valor com o molde e, se encaixar, entrega as partes já separadas e com nome. Isso se chama **casamento de padrões**, em inglês *pattern matching*.

> [!analogia] Separar o lixo
>
> Você pega um item e olha **a forma**, sem se perguntar o que é exatamente. É garrafa? Vidro. É garrafa **com tampa de metal**? Tira a tampa, vidro num lado, metal no outro. É papel engordurado? Vai no comum. A cada item, você reconhece o formato e já separa as partes. O `switch` do Swift faz isso com dados.

```animacao
separar-o-lixo-sw
```

## Intervalos e textos

```swift main.swift
func conselho(umidade: Int) -> String {
    switch umidade {
    case ..<20: "Regue já"
    case 20..<60: "Está boa"
    case 60...100: "Encharcada"
    default: "Sensor com defeito"
    }
}

print(conselho(umidade: 12), "|", conselho(umidade: 45), "|", conselho(umidade: 300))
```

```text
Regue já | Está boa | Sensor com defeito
```

`..<20` é “tudo abaixo de 20”. Os casos são testados **de cima para baixo**, e o primeiro que serve ganha. O `default` recolhe o resto, porque números não acabam.

## Duas coisas ao mesmo tempo

```swift main.swift
func plano(sol: Bool, diasSemRega: Int) -> String {
    switch (sol, diasSemRega) {
    case (_, 0):
        "Regada hoje, deixe quieta"
    case (true, 2...):
        "Sol e terra seca: água agora"
    case (let sol, let dias) where dias > 5:
        "\(dias) dias é muito, com sol ou sem (\(sol))"
    case (true, _), (false, _):
        "Olhe amanhã"
    }
}

print(plano(sol: true, diasSemRega: 0))
print(plano(sol: true, diasSemRega: 3))
print(plano(sol: false, diasSemRega: 9))
print(plano(sol: false, diasSemRega: 1))
```

```text
Regada hoje, deixe quieta
Sol e terra seca: água agora
9 dias é muito, com sol ou sem (false)
Olhe amanhã
```

- `_` quer dizer “tanto faz”.
- `let dias` **pega** o valor e dá um nome a ele.
- `where` põe uma condição a mais.

Uma tabela de decisão com duas entradas vira um `switch` que se lê como a tabela.

## Enums que carregam dados

É aqui que o recurso mostra o seu valor. Cada caso traz uma bagagem diferente:

```swift Evento.swift
enum Evento {
    case rega(ml: Int)
    case foto(arquivo: String)
    case nota(String)
}
```

```swift main.swift
func descrever(_ evento: Evento) -> String {
    switch evento {
    case .rega(let ml) where ml > 500: "Rega caprichada: \(ml) ml"
    case .rega(let ml): "Rega de \(ml) ml"
    case .foto: "Foto nova"
    case .nota(let texto): "Nota: \(texto)"
    }
}

print(descrever(.rega(ml: 200)))
print(descrever(.rega(ml: 800)))
print(descrever(.nota("Brotou!")))
```

```text
Rega de 200 ml
Rega caprichada: 800 ml
Nota: Brotou!
```

O tipo é explicado em [enums com valores associados](/conceitos/enums-com-valores-associados-em-swift).

## Fora do switch

Só um caso interessa? `if case`. Quer percorrer só alguns itens? `for case`:

```swift main.swift
let diario: [Evento] = [.rega(ml: 200), .foto(arquivo: "a.jpg"), .rega(ml: 300)]

if case .foto(let arquivo) = diario[1] {
    print("Achei a foto", arquivo)
}

var total = 0
for case .rega(let ml) in diario {
    total += ml
}
print("Total:", total, "ml")
```

```text
Achei a foto a.jpg
Total: 500 ml
```

O `=` do `if case` confunde no começo. Leia “se **este molde** encaixa em `diario[1]`”.

`for case let planta? in lista` percorre uma lista de optionals pulando os vazios. O `?` depois do nome é o molde de “tem valor”.

## Por tipo

```swift main.swift
let gaveta: [Any] = [3, "Salsa", 12.5, true]

for item in gaveta {
    switch item {
    case let numero as Int: print("inteiro", numero)
    case let texto as String: print("texto", texto)
    case is Double: print("decimal")
    default: print("outra coisa")
    }
}
```

```text
inteiro 3
texto Salsa
decimal
outra coisa
```

`as` tenta tratar o valor como aquele tipo e dá um nome a ele. `is` só pergunta. Uma lista de `Any` no seu próprio código costuma ser sinal de que falta um enum.

> [!sim] Ponha o caso mais específico em cima
>
> O `.rega(let ml) where ml > 500` precisa vir antes do `.rega(let ml)`. Na ordem contrária, o geral ganharia sempre.

> [!atencao] O where não conta para a conferência
>
> O compilador sabe que `.rega(let ml)` cobre todas as regas. Já `case .rega(let ml) where ml > 0` ele considera **incompleto**, mesmo que para você seja óbvio que `ml` nunca é negativo. Ele não avalia a sua condição. Deixe sempre um caso sem `where` no fim.
