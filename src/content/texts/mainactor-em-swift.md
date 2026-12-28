> [!definicao]
>
> O **`MainActor`** é um [ator](/conceitos/actors-em-swift) único, que já vem pronto e trabalha na **thread principal**, a que desenha a tela e ouve os toques. A marca **`@MainActor`** diz: “isto só roda lá”.

> [!analogia] O apresentador do telejornal
>
> Só **uma pessoa** fala com a câmera. Os repórteres estão na rua, correndo, e ninguém os vê. Quando têm uma notícia, **passam o papel** ao apresentador, e ele lê. Se cinco repórteres entrassem na frente da câmera falando juntos, ninguém entenderia. E se o apresentador saísse para apurar um incêndio, a tela ficaria **vazia**.

```animacao
apresentador-do-telejornal-sw
```

## Marcar o que é da tela

```swift main.swift
struct Foto { let nome: String }

@concurrent func reduzir(_ foto: Foto) async -> Foto {
    Foto(nome: foto.nome + " (pequena)")
}

@MainActor final class TelaDaPlanta {
    private(set) var titulo = "carregando..."

    func abrir(_ foto: Foto) async {
        let pequena = await reduzir(foto)
        titulo = pequena.nome
    }
}

let tela = TelaDaPlanta()
await tela.abrir(Foto(nome: "salsa"))
print(tela.titulo)
```

```text
salsa (pequena)
```

Siga o papel do repórter:

1. `abrir` começa no `MainActor`.
2. `reduzir` tem **`@concurrent`**: ela **sai** da thread principal e faz a conta pesada em outra.
3. Depois do `await`, a linha `titulo = …` **já está de volta** ao `MainActor`. Você não precisou pedir.

No GCD, isso eram [dois blocos, um dentro do outro](/conceitos/grand-central-dispatch-em-swift), e esquecer o segundo dava um defeito que só aparecia às vezes. Agora, esquecer não compila:

```swift Fundo.swift
@MainActor final class TelaDaPlanta { var titulo = "" }

@concurrent func processar(_ tela: TelaDaPlanta) async {
    tela.titulo = "pronto"
}
```

```text
Fundo.swift:4:10: error: main actor-isolated property 'titulo' can not be mutated from a nonisolated context
1 | @MainActor final class TelaDaPlanta { var titulo = "" }
  |                                           `- note: mutation of this property is only permitted within the actor
2 |
3 | @concurrent func processar(_ tela: TelaDaPlanta) async {
4 |     tela.titulo = "pronto"
  |          |- error: main actor-isolated property 'titulo' can not be mutated from a nonisolated context
  |          `- note: consider declaring an isolated method on 'MainActor' to perform the mutation
5 | }
6 |
```

## Projeto novo: tudo já é da tela

Desde o Xcode 26, um projeto novo de aplicativo já nasce com uma opção ligada, e a Apple recomenda outra ao lado dela:

- **Default Actor Isolation**: `MainActor`. Todo tipo e toda função sem marca passam a ser `@MainActor`.
- **Approachable Concurrency**: entre outras coisas, uma função `nonisolated` e `async` roda **no ator de quem a chamou**.

O resultado: um aplicativo começa **sem concorrência nenhuma**, e você a acrescenta onde precisa. Pacotes e projetos antigos não têm isso ligado. A diferença é grande, e dá para ver. Este código, compilado com as duas, pergunta “estou na fila principal?”:

```swift main.swift
import Dispatch

nonisolated let marca = DispatchSpecificKey<Bool>()
nonisolated func naPrincipal() -> Bool { DispatchQueue.getSpecific(key: marca) == true }

nonisolated func semMarca() async -> Bool { naPrincipal() }
@concurrent func concorrente() async -> Bool { naPrincipal() }

@MainActor func conferir() async {
    DispatchQueue.main.setSpecific(key: marca, value: true)
    await Task.yield()
    print("na tela:     ", naPrincipal())
    print("nonisolated: ", await semMarca())
    print("@concurrent: ", await concorrente())
    print("Task { }:    ", await Task { naPrincipal() }.value)
}

await conferir()
```

```text
na tela:      true
nonisolated:  true
@concurrent:  false
Task { }:     true
```

Sem as duas opções, no mesmo compilador, a linha `nonisolated` dá **false**: a função salta para outra thread. A `@concurrent` diz a mesma coisa nos dois casos, e por isso é a melhor escolha quando você **quer** sair. Aprenda a conferir a configuração antes de copiar código da internet.

| Você escreve | Roda |
| --- | --- |
| `@MainActor` | Sempre na thread principal |
| `@concurrent` | Sempre fora dela |
| `nonisolated` sem `async` | Onde for chamada |
| `nonisolated` com `async` | Com quem chamou, se a opção estiver ligada. Fora, se não |
| `Task { }` em código da tela | Na thread principal |

## Um pedaço só

Para um trecho curto, há `MainActor.run`:

```swift Aviso.swift
@MainActor final class Placar { var texto = "" }

@concurrent func enviar(_ placar: Placar) async {
    let recibo = "20 fotos"
    await MainActor.run { placar.texto = recibo }
}
```

Prefira **marcar a função** que mexe na tela. Assim, ninguém a chama do lugar errado, e o `run` nem aparece.

## O aplicativo congelado

O `MainActor` também atende **um por vez**. Se o seu código ocupa a vez por meio segundo, nenhum toque é ouvido nesse meio segundo. Um `await` de rede não ocupa: ele espera do lado de fora. O que ocupa é **conta**: decodificar uma foto grande, ordenar cinquenta mil itens, ler um JSON enorme. O orçamento de cada quadro está em [Os 8 milissegundos](/conceitos/os-8-milissegundos-de-cada-quadro-em-swift).

> [!sim] Meça antes de mandar embora
>
> Ler um JSON pequeno leva menos tempo do que o vaivém entre threads. Comece tudo no `MainActor` e tire de lá o que o [Instruments](/conceitos/instruments-em-swift) apontar.

> [!nao] Não ache que Task { } foi para o fundo
>
> Aberta em um botão, ela herda o `MainActor`. A conta pesada ali dentro congela a tela como se a `Task` não existisse.

> [!atencao] A mensagem roxa do Xcode
>
> “Publishing changes from background threads is not allowed” quer dizer que um objeto observado mudou fora da thread principal. Não espalhe `DispatchQueue.main.async`. Marque a **classe** com `@MainActor`, e o compilador mostra todos os lugares errados.
