> [!definicao]
>
> **Herança** é criar uma classe **a partir de outra**. A nova, a **subclasse**, começa com tudo o que a antiga tem, acrescenta o que quiser e pode **substituir** comportamentos. **`final`** diz que dali ninguém mais herda.

> [!analogia] A receita da avó
>
> A avó tem um bolo de fubá famoso. A filha faz **a mesma receita** e troca o recheio por goiabada. A neta segue a da mãe e põe coco. Cada uma parte da anterior. É prático, até a avó mudar o forno de 180 para 220 graus: **todas** as receitas de baixo mudam, inclusive a que ia queimar.

```animacao
receita-da-avo-sw
```

## Partir de outra

```swift Planta.swift
class Planta {
    let nome: String
    init(nome: String) { self.nome = nome }

    func mlPorRega() -> Int { 200 }
    func cuidado() -> String { "Regar com \(mlPorRega()) ml" }
}

class Suculenta: Planta {
    override func mlPorRega() -> Int { 50 }
}

class Orquidea: Planta {
    override func cuidado() -> String {
        super.cuidado() + " e deixar escorrer"
    }
}
```

```swift main.swift
let horta = [Planta(nome: "Salsa"), Suculenta(nome: "Echeveria"), Orquidea(nome: "Phalaenopsis")]

for planta in horta {
    print(planta.nome, "-", planta.cuidado())
}
```

```text
Salsa - Regar com 200 ml
Echeveria - Regar com 50 ml
Phalaenopsis - Regar com 200 ml e deixar escorrer
```

- `class Suculenta: Planta` se lê “suculenta **é uma** planta”.
- `override` substitui. Quem lê sabe que existe uma versão na mãe.
- `super.cuidado()` chama a versão da mãe, para somar em vez de refazer.

A lista é de `Planta`, e cada objeto respondeu do **seu** jeito. Repare na suculenta: ela só mudou `mlPorRega`, e o `cuidado` da mãe passou a dizer 50. A mãe chamou um método da filha. Isso se chama **polimorfismo**.

## O override é obrigatório

```swift main.swift
class Planta {
    func mlPorRega() -> Int { 200 }
}

class Suculenta: Planta {
    func mlPorRega() -> Int { 50 }
}
```

```text
main.swift:6:10: error: overriding declaration requires an 'override' keyword
1 | class Planta {
2 |     func mlPorRega() -> Int { 200 }
  |          `- note: overridden declaration is here
3 | }
4 |
5 | class Suculenta: Planta {
6 |     func mlPorRega() -> Int { 50 }
  |          `- error: overriding declaration requires an 'override' keyword
7 | }
8 |
```

Sem essa cobrança, você poderia substituir um método **sem querer**, só por escolher o mesmo nome. O contrário também é conferido: `override` em algo que a mãe não tem não compila.

## Fechar a porta

```swift main.swift
final class Cacto {
    func mlPorRega() -> Int { 20 }
}

class CactoGigante: Cacto {}
```

```text
main.swift:5:7: error: inheritance from a final class 'Cacto'
3 | }
4 |
5 | class CactoGigante: Cacto {}
  |       `- error: inheritance from a final class 'Cacto'
6 |
```

`final` pode ir na classe inteira ou em um método só. Dois motivos para usar:

- **Clareza.** Quem lê sabe que não precisa procurar filhas espalhadas pelo projeto.
- **Velocidade.** Sem filhas, o compilador sabe **qual** função chamar e pode ir direto. Veja [despacho estático e dinâmico](/conceitos/despacho-estatico-e-dinamico-em-swift).

## Onde a herança aperta

A mãe única vira problema no segundo eixo. Uma planta pode ser **suculenta** ou **orquídea**. Também pode ser **de dentro** ou **de fora**. E uma suculenta de fora, de quem herda?

```ramos
Planta
Suculenta -> SuculentaDeDentro, SuculentaDeFora
Orquidea -> OrquideaDeDentro, OrquideaDeFora
Erva -> ErvaDeDentro, ErvaDeFora
```

A regra “de fora” foi escrita três vezes. Um terceiro eixo dobraria a árvore de novo. A resposta está em [composição no lugar de herança](/conceitos/composicao-no-lugar-de-heranca-em-swift).

| Herança serve | Herança atrapalha |
| --- | --- |
| A biblioteca exige: `UIViewController`, `XCTestCase` | Reaproveitar três linhas de código |
| Uma família pequena, com a mesma forma e controle seu | Combinar características soltas |
| Mãe **pensada** para ser estendida | Mãe que muda toda semana |

> [!sim] Toda classe nasce final
>
> Escreva `final class` por hábito. Se um dia fizer sentido herdar, tirar a palavra é fácil, e será uma decisão, e não um acidente.

> [!nao] Não herde de struct
>
> Structs e enums não têm herança. Para dividir comportamento entre eles, há [protocolos com extensões](/conceitos/programacao-orientada-a-protocolos-em-swift).

> [!atencao] A mãe mudou, a filha quebrou
>
> Você altera um método da mãe e testa a mãe. Uma filha, em outro arquivo, contava com o comportamento antigo. O compilador não acusa nada, porque os tipos continuam certos. É o **problema da classe base frágil**. Quanto mais funda a árvore, mais longe o estrago aparece.
