> [!definicao]
>
> São as três **pilhas** (*stacks*) do SwiftUI. **`VStack`** arruma na **vertical**. **`HStack`**, na **horizontal**. **`ZStack`** põe uma peça **na frente** da outra. Quase toda tela é uma pilha dentro de outra.

> [!analogia] Arrumar a turma para a foto
>
> O fotógrafo tem três ordens. “**Um ao lado do outro**, ombro com ombro.” “**Uma fila em cima da outra**, nos degraus.” “Você fica **na frente** dele.” E há os detalhes: alinhem pelos pés, deixem um palmo entre vocês, os dois das pontas **abram** para preencher a parede. Com três ordens e dois detalhes, ele arruma qualquer turma.

```animacao
turma-para-a-foto-sw
```

## As três juntas

```swift CartaoDaPlanta.swift
struct CartaoDaPlanta: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            ZStack(alignment: .bottomTrailing) {
                Image("salsa")
                    .resizable()
                    .scaledToFill()
                    .frame(height: 160)
                    .clipShape(.rect(cornerRadius: 16))
                Text("Nova")
                    .padding(8)
                    .background(.yellow, in: .capsule)
                    .padding(8)
            }
            HStack(alignment: .firstTextBaseline) {
                Text("Salsa").font(.title2)
                Spacer()
                Text("2 dias").font(.caption)
            }
        }
        .padding()
    }
}
```

- A `ZStack` põe a etiqueta **sobre** a foto, no canto de baixo. O último da lista fica na frente.
- A `HStack` tem um **`Spacer`**: uma mola invisível, que empurra o nome para um lado e os dias para o outro.
- `firstTextBaseline` alinha letras de tamanhos diferentes pela **linha da escrita**, como em um caderno.

Quase sempre, um selo sobre uma foto se faz com `.overlay(alignment:)`, sem `ZStack`. A diferença: na `ZStack`, a peça maior dá o tamanho a tudo. No `overlay`, manda a peça de baixo.

## Quem ganha quanto espaço

O layout é uma conversa entre pai e filho:

**A conversa do layout**

```fluxo
O pai oferece um espaço ao filho
O filho escolhe o próprio tamanho
O pai decide onde colocá-lo
```

O pai **não obriga**. Um `Text` curto pega só o necessário. Um `Spacer` ou uma `Color` pega tudo o que der.

A pilha com vários filhos faz isso em rodadas: desconta os espaços, atende primeiro **os menos flexíveis** e divide o que sobra entre os outros. Um modelo pequeno da conta:

```swift main.swift
struct Filho { let nome: String; let minimo: Double; let maximo: Double }

func dividir(_ largura: Double, espaco: Double, _ filhos: [Filho]) -> [String: Int] {
    var livre = largura - espaco * Double(filhos.count - 1)
    var faltam = filhos.count
    var resposta: [String: Int] = [:]
    for filho in filhos.sorted(by: { $0.maximo - $0.minimo < $1.maximo - $1.minimo }) {
        let oferta = livre / Double(faltam)
        let tamanho = min(max(oferta, filho.minimo), filho.maximo)
        resposta[filho.nome] = Int(tamanho)
        livre -= tamanho
        faltam -= 1
    }
    return resposta
}

let linha = [Filho(nome: "ícone", minimo: 24, maximo: 24),
             Filho(nome: "nome", minimo: 20, maximo: 90),
             Filho(nome: "mola", minimo: 8, maximo: .infinity)]
let r = dividir(320, espaco: 8, linha)
print(r["ícone"]!, r["nome"]!, r["mola"]!)
```

```text
24 90 190
```

O ícone é rígido e foi atendido primeiro. O nome pegou o que quis. A mola ficou com a sobra. Se dois textos disputam espaço e um está sendo cortado, `.layoutPriority(1)` diz qual deve ser atendido antes.

## Encher a largura

“Quero este botão de ponta a ponta” se escreve com um `frame` flexível:

```swift Largura.swift
Text("Regar todas")
    .frame(maxWidth: .infinity)
    .padding()
    .background(.green, in: .rect(cornerRadius: 12))
```

`maxWidth: .infinity` quer dizer “aceito o quanto me oferecerem”. A ordem importa: o fundo vem **depois** do `frame`, senão ele pinta só o texto. O motivo está em [Modificadores](/conceitos/modificadores-em-swift).

## Quando não cabe

```swift Adaptavel.swift
ViewThatFits {
    HStack { BotaoRegar(); BotaoAdubar() }
    VStack { BotaoRegar(); BotaoAdubar() }
}
```

`ViewThatFits`, do iOS 16, usa **a primeira opção que couber**. Com a letra grande ou o iPhone estreito, os botões passam a ficar um embaixo do outro.

> [!sim] Alinhe e espace pela pilha
>
> `VStack(alignment: .leading, spacing: 12)` diz tudo em um lugar. Um `padding` diferente em cada filho vira uma caça ao número errado.

> [!nao] Não use Spacer para tudo
>
> Para empurrar **um** item, `.frame(maxWidth: .infinity, alignment: .leading)` resolve sem peça extra. Três `Spacer` seguidos são sinal de que a pilha é outra.

> [!atencao] Uma pilha monta todos os filhos
>
> Dentro de uma `VStack` com mil linhas, as mil são criadas na hora, até as que ninguém vê. Para listas compridas, use [`List` ou `LazyVStack`](/conceitos/grades-e-scrollview-em-swift).
