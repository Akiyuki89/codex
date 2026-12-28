> [!definicao]
>
> Uma **closure** leva junto o que ela usa. Se menciona um **objeto**, ela o **segura** enquanto existir. A **lista de captura**, entre colchetes no começo do bloco, muda isso: `[weak self]` leva o objeto **sem segurar**.

> [!analogia] O convidado que não vai embora
>
> A festa acabou. Só que você deixou com um convidado a chave e o recado “quando o bolo chegar, corte”. O bolo não vem. Ele **não pode ir embora**, porque prometeu. E você não pode apagar a luz, porque ele ainda está ali. Se o recado fosse “**se ainda houver festa**, corte o bolo”, todos já estariam em casa.

```animacao
convidado-que-fica-sw
```

## A tela que não sai

```swift main.swift
final class TelaDaHorta {
    var regas = 0
    var aoRegar: (() -> Void)?

    func preparar() {
        aoRegar = { self.regas += 1 }
    }

    deinit { print("tela apagada") }
}

func abrirEFechar() {
    let tela = TelaDaHorta()
    tela.preparar()
    tela.aoRegar?()
    print("regas:", tela.regas)
}

abrirEFechar()
print("fechou")
```

```text
regas: 1
fechou
```

O “tela apagada” não apareceu. A tela segura a closure, em `aoRegar`. A closure segura a tela, por causa do `self`. É um [ciclo](/conceitos/weak-unowned-e-ciclos-de-referencia-em-swift). Abra a tela vinte vezes, e haverá vinte telas invisíveis na memória.

## Soltar com [weak self]

```swift main.swift
final class TelaDaHorta {
    var regas = 0
    var aoRegar: (() -> Void)?

    func preparar() {
        aoRegar = { [weak self] in
            guard let self else { return }
            self.regas += 1
        }
    }

    deinit { print("tela apagada") }
}

func abrirEFechar() {
    let tela = TelaDaHorta()
    tela.preparar()
    tela.aoRegar?()
    print("regas:", tela.regas)
}

abrirEFechar()
print("fechou")
```

```text
regas: 1
tela apagada
fechou
```

`[weak self]` faz `self` virar optional dentro do bloco. O `guard let self` diz: “se a tela já se foi, não há o que fazer. Se está aqui, segure-a **só até o fim deste bloco**”.

## Capturar só o que precisa

Muitas vezes, a closure nem quer a tela. Quer um **valor** dela:

```swift main.swift
final class TelaDaPlanta {
    let nome = "Alecrim"
    var acoes: [() -> Void] = []

    func preparar() {
        acoes.append { [nome] in print("Compartilhar", nome) }
    }

    deinit { print("tela apagada") }
}

func abrir() -> () -> Void {
    let tela = TelaDaPlanta()
    tela.preparar()
    return tela.acoes[0]
}

let acao = abrir()
acao()
```

```text
tela apagada
Compartilhar Alecrim
```

`[nome]` copia o texto e deixa a tela em paz. Ela foi apagada, e a ação continuou funcionando. Quando couber, é a melhor das saídas: não há `self`, e não há dúvida.

| Você escreve | A closure leva |
| --- | --- |
| Nada, e usa `self` | O objeto, segurando |
| `[weak self]` | O objeto, sem segurar. Pode ser `nil` |
| `[unowned self]` | O objeto, sem segurar. Derruba se ele sumiu |
| `[nome]` | Uma cópia do valor de agora |
| `[weak agenda = self.agenda]` | Outro objeto, sem segurar, com um nome seu |

## Preciso de weak em toda closure?

Não. Siga as perguntas:

1. **Ela escapa?** `map`, `filter` e `forEach` usam o bloco e o largam. Não precisa.
2. **O objeto guarda a closure, direto ou por outro?** Se não guarda, não há ciclo. No máximo, ela segura o objeto **por um tempo**.
3. **Esse tempo incomoda?** Um envio de dois segundos que segura a tela é aceitável. Um relógio que repete para sempre, não.

No **SwiftUI**, as telas são structs, e struct não forma ciclo por si. `Button { regas += 1 }` não pede `weak`. O cuidado volta nas **classes** de estado, as que você marca com [`@Observable`](/conceitos/observable-e-environment-em-swift), quando guardam closures ou tarefas longas.

> [!sim] Escreva o guard na primeira linha
>
> `guard let self else { return }` logo no começo deixa o resto do bloco normal. Espalhar `self?.` por dez linhas pode fazer a primeira metade rodar e a segunda não, se a tela sumir no meio.

> [!nao] Não use unowned self para economizar
>
> Ele evita um `guard`, e transforma “a tela já fechou” em [queda](/conceitos/o-perigo-da-exclamacao-em-swift). Só vale quando closure e objeto nascem e morrem juntos.

> [!atencao] O guard dentro de uma espera longa
>
> Em uma tarefa, `guard let self` antes de um laço que nunca acaba **segura** a tela pelo laço inteiro, e o `weak` deixa de servir. Faça o `guard` **dentro** de cada volta, ou [cancele a tarefa](/conceitos/task-e-cancelamento-em-swift) quando a tela sair.
