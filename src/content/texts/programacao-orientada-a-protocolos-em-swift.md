> [!definicao]
>
> Uma **extensão de protocolo** dá **comportamento pronto** a todo tipo que segue o protocolo. Desenhar o programa assim, começando pelos papéis e pondo neles o que é comum, ganhou o nome de **programação orientada a protocolos**.

> [!analogia] O treinamento de quem é contratado
>
> Quem entra na empresa de ônibus com a carteira D ganha um **treinamento**: como atender, como fechar o caixa. Todos passam a saber, e ninguém precisou nascer na mesma família. Se a Ana já tem um jeito melhor de fechar o caixa, ela usa **o dela**, desde que a empresa tenha previsto isso na vaga.

```animacao
treinamento-sw
```

## Escreva um, ganhe três

```swift Regavel.swift
protocol Regavel {
    var nome: String { get }
    var ml: Int { get }
    func etiqueta() -> String
}

extension Regavel {
    func etiqueta() -> String { "\(nome): \(ml) ml" }

    func mlNaSemana(regas: Int) -> Int { ml * regas }
}
```

```swift main.swift
struct Erva: Regavel {
    let nome: String
    let ml = 150
}

struct Cacto: Regavel {
    let nome: String
    let ml = 20
    func etiqueta() -> String { "\(nome): quase nada" }
}

let salsa = Erva(nome: "Salsa")
let mandacaru = Cacto(nome: "Mandacaru")

print(salsa.etiqueta(), salsa.mlNaSemana(regas: 7))
print(mandacaru.etiqueta(), mandacaru.mlNaSemana(regas: 1))
```

```text
Salsa: 150 ml 1050
Mandacaru: quase nada 20
```

`Erva` só disse nome e quantidade, e ganhou dois métodos. `Cacto` preferiu a própria `etiqueta`. Os dois são **structs**: nenhuma mãe, nenhuma árvore.

É assim que o Swift funciona por dentro. `map`, `filter`, `contains` e dezenas de outros foram escritos **uma vez**, numa extensão de `Sequence`, e servem para `Array`, `Set`, `String` e para a [sua sequência](/conceitos/criar-a-sua-propria-sequencia-em-swift).

## A surpresa

Preste atenção no que está **na lista** do protocolo e no que está **só** na extensão:

```swift main.swift
protocol Saudavel {
    func saudar()
}

extension Saudavel {
    func saudar() { print("saudar: padrão") }
    func despedir() { print("despedir: padrão") }
}

struct Papagaio: Saudavel {
    func saudar() { print("saudar: do papagaio") }
    func despedir() { print("despedir: do papagaio") }
}

let ave = Papagaio()
ave.saudar()
ave.despedir()

print("--")
let qualquer: any Saudavel = ave
qualquer.saudar()
qualquer.despedir()
```

```text
saudar: do papagaio
despedir: do papagaio
--
saudar: do papagaio
despedir: padrão
```

O **mesmo** papagaio, e a última linha mudou. O motivo:

- `saudar` está na lista de exigências. O Swift consulta o tipo de verdade e acha a versão do papagaio.
- `despedir` **não** está. Olhando pelo protocolo, o Swift só conhece a da extensão, e decide isso na compilação.

Quem escreveu `despedir` no `Papagaio` achou que estava substituindo. Estava criando outro método, com o mesmo nome. Não há aviso.

A regra: se um tipo pode querer mudar, **ponha na lista**. Só na extensão vai o que é igual para todos.

## Padrão que facilita o teste

Uma exigência com resposta pronta vira opcional para quem adota:

```swift main.swift
protocol FonteDeClima {
    func chuva(em cidade: String) -> Int
    func recarregar()
}

extension FonteDeClima {
    func recarregar() {}
}

struct SempreSeco: FonteDeClima {
    func chuva(em cidade: String) -> Int { 0 }
}

print(SempreSeco().chuva(em: "Olinda"))
```

```text
0
```

O dublê de teste escreveu uma linha, e não precisou inventar um `recarregar`.

> [!nao] Não dê um padrão que mente
>
> Se a versão pronta de `salvar()` não faz nada, alguém vai esquecer de escrevê-la, e os dados somem sem erro. Só dê padrão quando ele for **correto** para quase todos. Se não houver um assim, deixe o compilador cobrar.

| Herança | Extensão de protocolo |
| --- | --- |
| Só classes | Classes, structs e enums |
| Uma mãe | Quantos protocolos quiser |
| Divide **campos** e métodos | Só métodos e contas |
| `override` marcado | Substituição silenciosa |

> [!sim] Comece pelo tipo, e não pelo protocolo
>
> Escreva a struct. Escreva a segunda. Quando a mesma ideia aparecer nas duas, aí o protocolo se mostra sozinho. O contrário costuma criar um papel que ninguém ocupa.

> [!atencao] Dois protocolos, o mesmo nome
>
> Se um tipo segue dois protocolos que trazem prontos métodos iguais, a chamada fica ambígua e não compila. Escreva o método no próprio tipo, e ele vence os dois.
