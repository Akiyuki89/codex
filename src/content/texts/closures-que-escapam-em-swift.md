> [!definicao]
>
> Uma closure **escapa** quando sobrevive à função que a recebeu: ela é **guardada** e executada mais tarde. Nesse caso, o parâmetro leva a marca **`@escaping`**. Sem a marca, o Swift garante que ela acaba antes de a função terminar.

> [!analogia] A carta para o futuro
>
> Você entrega um bilhete ao garçom: “sem cebola”. Ele lê, faz, e o bilhete vai para o lixo antes de você sair. Outra coisa é uma carta com o aviso **“abrir daqui a dez anos”**. Alguém precisa guardar. E tudo o que a carta cita, como a chave da caixa, **precisa continuar existindo** até lá. Por isso ela tem um aviso no envelope.

```animacao
carta-para-o-futuro-sw
```

## A que não escapa

```swift main.swift
func medir(_ trabalho: () -> Void) {
    print("começou")
    trabalho()
    print("terminou")
}

medir { print("  regando") }
print("depois da função")
```

```text
começou
  regando
terminou
depois da função
```

`trabalho` foi usada **dentro** de `medir`. Quando a função voltou, ela já não era necessária. É o padrão, e é o caso de `map`, `filter` e `sorted`.

## A que escapa

Um agendador guarda o trabalho para outra hora. Sem a marca, não compila:

```swift main.swift
class Agenda {
    var tarefas: [() -> Void] = []

    func agendar(_ tarefa: () -> Void) {
        tarefas.append(tarefa)
    }
}
```

```text
main.swift:5:24: error: converting non-escaping parameter 'tarefa' to generic parameter 'Element' may allow it to escape
3 |
4 |     func agendar(_ tarefa: () -> Void) {
5 |         tarefas.append(tarefa)
  |                        `- error: converting non-escaping parameter 'tarefa' to generic parameter 'Element' may allow it to escape
6 |     }
7 | }
```

Com ela:

```swift Agenda.swift
class Agenda {
    var tarefas: [() -> Void] = []

    func agendar(_ tarefa: @escaping () -> Void) {
        tarefas.append(tarefa)
    }

    func amanheceu() {
        for tarefa in tarefas { tarefa() }
        tarefas.removeAll()
    }
}
```

```swift main.swift
let agenda = Agenda()

agenda.agendar { print("Regar o alecrim") }
agenda.agendar { print("Virar os vasos") }
print("agendado, e nada rodou ainda")

agenda.amanheceu()
```

```text
agendado, e nada rodou ainda
Regar o alecrim
Virar os vasos
```

As tarefas só rodaram em `amanheceu()`, muito depois de `agendar` ter terminado.

## Por que a marca existe

Uma closure que escapa **segura** o que ela usa. Se ela usa um objeto, ele não pode ser jogado fora enquanto ela existir. Isso pode manter uma tela inteira na memória sem você perceber.

Por isso, dentro de uma classe, o Swift pede que você escreva `self`:

```swift main.swift
class TelaDaHorta {
    var regas = 0

    func marcar(em agenda: Agenda) {
        agenda.agendar { regas += 1 }
    }
}
```

```text
main.swift:5:26: error: reference to property 'regas' in closure requires explicit use of 'self' to make capture semantics explicit
3 |
4 |     func marcar(em agenda: Agenda) {
5 |         agenda.agendar { regas += 1 }
  |                        | |- error: reference to property 'regas' in closure requires explicit use of 'self' to make capture semantics explicit
  |                        | `- note: reference 'self.' explicitly
  |                        `- note: capture 'self' explicitly to enable implicit 'self' in this closure
6 |     }
7 | }
```

O `self.` é um lembrete: “esta closure está segurando **a tela**”. A mensagem já sugere as duas saídas. Quando segurar for um problema, a solução é o [weak](/conceitos/weak-unowned-e-ciclos-de-referencia-em-swift).

## Onde você encontra

| Lugar | Escapa? |
| --- | --- |
| `map`, `filter`, `sorted`, `forEach` | Não |
| A ação de um `Button` | Sim, roda no toque |
| “Me avise quando a resposta chegar” (*completion handler*) | Sim |
| Closure guardada em propriedade, lista ou optional | Sim, sempre |

Um *completion handler* é a forma antiga de esperar: você entrega a closure, e a função a chama quando terminar. Ainda existe em muito código da Apple. Em código novo, prefira [async e await](/conceitos/funcoes-assincronas-em-swift). Para ligar um mundo ao outro, há as [continuations](/conceitos/continuations-em-swift).

## Um parente: @autoclosure

Às vezes a função quer receber uma **conta ainda não feita**, sem obrigar quem chama a pôr chaves:

```swift main.swift
func registrar(_ ligado: Bool, _ texto: @autoclosure () -> String) {
    if ligado { print(texto()) }
}

func relatorioCaro() -> String {
    print("(montando o relatório)")
    return "42 plantas"
}

registrar(false, relatorioCaro())
registrar(true, relatorioCaro())
```

```text
(montando o relatório)
42 plantas
```

Na primeira chamada, o relatório **nem foi montado**. O `??` e o `assert` do Swift usam esse truque. Em código seu, use com moderação: quem lê a chamada não percebe que a conta pode não acontecer.

> [!nao] Não ponha @escaping para calar o erro
>
> Ele muda o combinado: quem chama passa a ter de cuidar do que a closure segura. Se a função não guarda nada, algo mais está errado.

> [!atencao] Um optional já escapa
>
> Um parâmetro do tipo `(() -> Void)?` não leva `@escaping`, e mesmo assim **escapa**. A closure está guardada dentro do optional. Se quiser um parâmetro que pode faltar e não escape, dê a ele um valor padrão vazio: `aoTerminar: () -> Void = {}`.
