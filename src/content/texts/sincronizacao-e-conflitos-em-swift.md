> [!definicao]
>
> Há um **conflito** quando duas cópias do mesmo dado mudaram **separadas**, a partir da mesma versão, e agora precisam virar uma só. **Resolver** é ter uma regra para isso, igual em todos os aparelhos.

> [!analogia] Duas cópias da lista de compras
>
> A lista estava na geladeira. A Bia levou uma cópia, e o Caio, outra. Ela riscou o **leite**. Ele trocou “2 pães” por **“4 pães”**. À noite, as duas cópias voltam. Jogar uma fora perde metade do trabalho. Olhando a lista **original**, dá para ver quem mudou o quê, e juntar. Só há briga se os dois mexeram **na mesma linha**.

```animacao
duas-listas-de-compras-sw
```

## Primeiro, evite

Muitos conflitos somem com outro jeito de guardar. “Total de regas: 5” é um número que os dois vão disputar. “Reguei às 9h” é um **fato**, que ninguém disputa:

```swift main.swift
struct Rega: Hashable { let id: String; let ml: Int }

let noIPhone: Set = [Rega(id: "a", ml: 200), Rega(id: "b", ml: 150)]
let noIPad: Set = [Rega(id: "a", ml: 200), Rega(id: "c", ml: 100)]

let juntas = noIPhone.union(noIPad)
print("regas:", juntas.count, "| água:", juntas.reduce(0) { $0 + $1.ml }, "ml")
```

```text
regas: 3 | água: 450 ml
```

Cada rega tem um id próprio, nascido no aparelho. Juntar é unir os conjuntos, em qualquer ordem, quantas vezes for. O total se calcula depois.

## O último vence

Para o que é mesmo um valor só, como o nome, a regra mais curta é ficar com a mudança **mais recente**:

```swift main.swift
struct Ficha { var nome: String; var local: String; var mudouEm: Int }

func ultimoVence(_ a: Ficha, _ b: Ficha) -> Ficha { a.mudouEm >= b.mudouEm ? a : b }

let iPhone = Ficha(nome: "Salsa crespa", local: "varanda", mudouEm: 100)
let iPad = Ficha(nome: "Salsa", local: "cozinha", mudouEm: 101)
print(ultimoVence(iPhone, iPad))
```

```text
Ficha(nome: "Salsa", local: "cozinha", mudouEm: 101)
```

O iPad ganhou por um segundo, e o nome novo **desapareceu**, sem aviso. Os dois nem tinham mexido no mesmo campo. Além disso, a regra confia nos **relógios**, e um aparelho com a hora adiantada vence sempre.

## Juntar por campo, com a versão de origem

Como a família, olhe a lista original. É a **junção de três vias**: a base, o meu e o deles.

```swift Juntar.swift
struct Ficha: Equatable {
    var nome: String
    var local: String
    var regasPorSemana: Int
}

struct Disputa { let campo: String; let meu: String; let deles: String }

func juntar(base: Ficha, meu: Ficha, deles: Ficha) -> (Ficha, [Disputa]) {
    var final = deles
    var disputas: [Disputa] = []

    func campo<Valor: Equatable>(_ caminho: WritableKeyPath<Ficha, Valor>, _ nome: String) {
        let (b, m, d) = (base[keyPath: caminho], meu[keyPath: caminho], deles[keyPath: caminho])
        if m == b || m == d { return }
        if d == b { final[keyPath: caminho] = m; return }
        disputas.append(Disputa(campo: nome, meu: "\(m)", deles: "\(d)"))
    }

    campo(\.nome, "nome")
    campo(\.local, "local")
    campo(\.regasPorSemana, "regas")
    return (final, disputas)
}
```

Para cada campo, há quatro casos:

| Eu mudei? | Eles mudaram? | Fica |
| --- | --- | --- |
| Não | Não | Como estava |
| Sim | Não | O meu |
| Não | Sim | O deles |
| Sim | Sim, para outro valor | **Disputa** |

```swift main.swift
let base = Ficha(nome: "Salsa", local: "varanda", regasPorSemana: 3)

var meu = base
meu.nome = "Salsa crespa"
meu.regasPorSemana = 4

var deles = base
deles.local = "cozinha"
deles.regasPorSemana = 5

let (final, disputas) = juntar(base: base, meu: meu, deles: deles)
print(final)
for d in disputas { print("disputa em \(d.campo): eu \(d.meu), eles \(d.deles)") }
```

```text
Ficha(nome: "Salsa crespa", local: "cozinha", regasPorSemana: 5)
disputa em regas: eu 4, eles 5
```

O nome e o local se juntaram. Só as regas ficaram em disputa, e por enquanto vale o lado de lá.

Para isso funcionar, o aparelho guarda **a última versão que veio do servidor**, ao lado da que a pessoa está editando. Sem a base, não há como saber quem mudou.

## O que fazer com a disputa

| Dado | Regra razoável |
| --- | --- |
| Nome, cor, ordem | O do servidor. Ninguém vai sofrer |
| Regas por semana | O **maior** ou o **menor**, conforme o risco. Uma regra do negócio |
| Etiquetas | A união das duas listas |
| Um texto longo | Guardar os **dois** e mostrar à pessoa |
| Dinheiro | Nunca escolher sozinho: o servidor decide |

A regra precisa dar o **mesmo resultado** em todos os aparelhos. Se cada um escolhe o seu, eles trocam de valor para sempre.

## Apagar deixa marca

A Bia apagou a planta. O iPad do Caio, sem rede desde ontem, ainda a tem. Na sincronização, ele vê que ela “falta” no servidor e a **cria de novo**. A planta volta dos mortos.

A saída é não apagar de verdade no começo. Marca-se como apagada, com um registro chamado *tombstone* (lápide):

```swift main.swift
struct Linha { let id: Int; var nome: String; var versao: Int; var apagada = false }

func sincronizar(_ servidor: [Int: Linha], com aparelho: [Linha]) -> [Int: Linha] {
    var final = servidor
    for linha in aparelho where linha.versao > (final[linha.id]?.versao ?? 0) {
        final[linha.id] = linha
    }
    return final
}

let doCaio = [Linha(id: 7, nome: "Salsa", versao: 1)]

let semMarca = sincronizar([:], com: doCaio)
print("sem marca:", semMarca.values.filter { !$0.apagada }.map(\.nome))

let comMarca = sincronizar([7: Linha(id: 7, nome: "Salsa", versao: 2, apagada: true)], com: doCaio)
print("com marca:", comMarca.values.filter { !$0.apagada }.map(\.nome))
```

```text
sem marca: ["Salsa"]
com marca: []
```

As lápides podem ser limpas depois de um prazo, como 90 dias. Um aparelho que ficou mais tempo fora baixa tudo de novo, em vez de juntar.

> [!sim] Use versões, e não relógios
>
> Um número que o **servidor** aumenta a cada gravação não depende da hora de ninguém. É a etiqueta do [CloudKit](/conceitos/cloudkit-e-sincronizacao-em-swift) e o `ETag` do [HTTP](/conceitos/cache-http-e-de-imagens-em-swift).

> [!nao] Não perca em silêncio
>
> Se a regra vai descartar algo que a pessoa escreveu, guarde a versão perdida e deixe um caminho de volta. “Suas alterações foram substituídas”, sem mais nada, é o tipo de frase que faz alguém largar o aplicativo.

> [!atencao] Teste a ordem trocada
>
> Junte A com B e depois C. Depois, C com B e então A. O resultado precisa ser igual. Um teste que embaralha a ordem e repete mensagens acha, em segundos, defeitos que levariam meses para aparecer na mão das pessoas.
