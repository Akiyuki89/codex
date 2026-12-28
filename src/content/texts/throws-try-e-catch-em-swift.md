> [!definicao]
>
> Uma função marcada com **`throws`** pode terminar de dois jeitos: devolvendo o resultado ou **lançando um erro**. Quem chama escreve **`try`**, e então cuida do erro com **`do`** e **`catch`**, ou o deixa seguir para quem o chamou.

> [!analogia] O trapezista e a rede
>
> O trapezista salta. Às vezes erra. Embaixo há uma **rede**, montada antes do salto. A queda não vira tragédia: ela é **aparada** num lugar previsto. O circo não põe uma rede sob cada passo. Põe onde faz sentido parar e recomeçar. `throw` é a queda, e `catch` é a rede.

```animacao
trapezista-e-rede-sw
```

## O caminho todo

```swift Regador.swift
enum ErroDeRega: Error {
    case regadorVazio
    case quantidadeInvalida(Int)
}

struct Regador {
    var ml: Int

    mutating func usar(_ quantidade: Int) throws {
        guard quantidade > 0 else { throw ErroDeRega.quantidadeInvalida(quantidade) }
        guard quantidade <= ml else { throw ErroDeRega.regadorVazio }
        ml -= quantidade
    }
}
```

```swift main.swift
var regador = Regador(ml: 300)

do {
    try regador.usar(200)
    print("reguei a primeira")
    try regador.usar(200)
    print("reguei a segunda")
} catch ErroDeRega.regadorVazio {
    print("acabou a água, restam \(regador.ml) ml")
} catch {
    print("outro problema:", error)
}
```

```text
reguei a primeira
acabou a água, restam 100 ml
```

Repare no que **não** apareceu: “reguei a segunda”. O erro pula o resto do `do` e vai direto ao `catch`.

O último `catch`, sem dizer qual, pega o que sobrou. Dentro dele, o nome `error` já existe. Os `catch` são testados de cima para baixo, como os casos de um `switch`.

## O try não é enfeite

Sem ele, não compila:

```swift main.swift
struct SemAgua: Error {}
func abrirTorneira() throws { throw SemAgua() }

func regarTudo() {
    abrirTorneira()
}
```

```text
main.swift:5:5: error: call can throw, but it is not marked with 'try' and the error is not handled
3 |
4 | func regarTudo() {
5 |     abrirTorneira()
  |     `- error: call can throw, but it is not marked with 'try' and the error is not handled
6 | }
7 |
```

Ao ler uma função, cada `try` é uma placa: **daqui pode-se sair**. Em muitas linguagens, qualquer linha pode lançar uma exceção, e só a documentação avisa.

## Passar adiante

Nem toda função sabe o que fazer com o erro. A que não sabe também se marca com `throws` e deixa subir:

```swift main.swift
func regarFileira(_ regador: inout Regador) throws -> Int {
    for _ in 1...3 { try regador.usar(150) }
    return 3
}

func botaoRegar() {
    var regador = Regador(ml: 400)
    do {
        let total = try regarFileira(&regador)
        print("regadas:", total)
    } catch {
        print("Não deu para regar tudo:", error)
    }
}

botaoRegar()
```

```text
Não deu para regar tudo: regadorVazio
```

Quem trata é o **botão**, porque é ali que existe alguém para avisar. A função do meio não mostra mensagem nem esconde nada.

Repare que as duas primeiras regas **aconteceram**. O erro não desfaz o que já foi feito. Se tudo precisa valer junto ou nada, confira antes de começar, ou trabalhe numa cópia e só a guarde no fim. Para limpar na saída, use [defer](/conceitos/defer-em-swift).

## As três formas do try

| Forma | Se der erro | Quando |
| --- | --- | --- |
| `try` | O erro segue para o `catch` ou para quem chamou | O normal |
| `try?` | Vira `nil`, e o motivo se perde | Qualquer falha tem a mesma resposta |
| `try!` | [Derruba o programa](/conceitos/o-perigo-da-exclamacao-em-swift) | Falhar ali seria um defeito seu |

Um `try` cobre a linha inteira: em `try somar(ler(a), ler(b))`, basta um, na frente.

> [!sim] Trate onde há o que fazer
>
> Tentar de novo, mostrar uma mensagem, usar um valor guardado. Se a função não faz nenhuma das três, deixe subir.

> [!nao] Não deixe o catch vazio
>
> `catch { }` apaga a única pista. A pessoa toca em Salvar, nada acontece, e ninguém sabe por quê. No mínimo, [registre](/conceitos/registro-de-logs-com-oslog-em-swift).

> [!atencao] Erro não é queda
>
> `throw` não fecha o aplicativo. Já lista fora do limite, `!` em `nil` e divisão por zero **fecham**, e nenhum `catch` segura. No Swift, `throws` é para o que pode acontecer na vida: arquivo que sumiu, internet que caiu, texto digitado errado. O outro grupo é [defeito do programa](/conceitos/precondition-assert-e-fatalerror-em-swift).
