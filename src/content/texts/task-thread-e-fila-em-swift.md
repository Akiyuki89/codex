> [!definicao]
>
> Três palavras que andam juntas. **Task** (tarefa) é **o trabalho** a fazer. **Thread** (linha de execução) é **quem executa**, uma instrução por vez. **Fila** (*queue*) é **a ordem de espera** dos trabalhos.

> [!analogia] O ponto de táxi
>
> Cada **corrida** é uma tarefa: levar alguém até algum lugar. Cada **motorista** é uma thread: faz uma corrida por vez. O **ponto** é a fila, onde as corridas esperam motorista livre. Há centenas de corridas por dia e só oito motoristas, e dá certo. O que quebra o ponto é um motorista **dormir no volante com o passageiro dentro**.

```animacao
ponto-de-taxi-sw
```

## Muitas tarefas, poucas threads

Núcleo é a parte do processador que faz contas. Com oito núcleos, no máximo oito coisas acontecem de verdade ao mesmo tempo. Criar mil threads não ajuda: elas passariam o dia se revezando.

Por isso o Swift trabalha com um **grupo pequeno** de threads. Este programa abre mil tarefas e anota a thread em que cada uma terminou:

```swift main.swift
import Foundation

func threadAtual() -> UInt { UInt(pthread_self()) }

let usadas = await withTaskGroup(of: UInt.self) { grupo in
    for _ in 1...1_000 {
        grupo.addTask {
            try? await Task.sleep(for: .milliseconds(50))
            return threadAtual()
        }
    }
    var vistas = Set<UInt>()
    for await thread in grupo { vistas.insert(thread) }
    return vistas
}

let nucleos = ProcessInfo.processInfo.activeProcessorCount
print("no máximo uma thread por núcleo?", usadas.count <= nucleos)
```

```text
no máximo uma thread por núcleo? true
```

Mil corridas, um punhado de motoristas. Foi possível porque, durante o `await`, a corrida **devolve o motorista** ao ponto.

## Trocar de motorista no meio

Quando a espera acaba, a tarefa volta para a fila e pega **qualquer** thread livre. Por isso:

- não conte com “estou na mesma thread de antes” depois de um `await`;
- não segure uma trava comum (*lock*) de um lado ao outro de um `await`;
- pense em **quem protege o dado**, e não em qual thread você está. Quem protege costuma ser um [actor](/conceitos/actors-em-swift).

A exceção é a **thread principal**. O que é marcado com [`@MainActor`](/conceitos/mainactor-em-swift) volta sempre para ela.

## Dormir no volante

`Thread.sleep` segura a thread. `Task.sleep` a devolve. Compare as duas, com quatro vezes mais tarefas do que núcleos:

```swift main.swift
import Foundation

let quantas = ProcessInfo.processInfo.activeProcessorCount * 4
let relogio = ContinuousClock()

func dormirNoVolante() { Thread.sleep(forTimeInterval: 0.1) }

let bloqueando = await relogio.measure {
    await withTaskGroup(of: Void.self) { grupo in
        for _ in 0..<quantas { grupo.addTask { dormirNoVolante() } }
    }
}
let suspendendo = await relogio.measure {
    await withTaskGroup(of: Void.self) { grupo in
        for _ in 0..<quantas {
            grupo.addTask { try? await Task.sleep(for: .seconds(0.1)) }
        }
    }
}
print("bloquear levou mais de 3 vezes o tempo?", bloqueando > suspendendo * 3)
```

```text
bloquear levou mais de 3 vezes o tempo? true
```

Com todas as threads bloqueadas, as outras tarefas ficaram no ponto, esperando. Com `Task.sleep`, todas esperaram **juntas**.

As duas funções se chamam “dormir”, e só uma é educada. Também bloqueiam: ler um arquivo enorme de uma vez, `DispatchSemaphore.wait()` e um laço de contas de vários segundos.

## Quem é quem

| | O que é | Você mexe? |
| --- | --- | --- |
| `Task` | Um trabalho, com prioridade e cancelamento | Sim, o tempo todo |
| Thread | Quem executa. Custa memória e tempo para criar | Quase nunca |
| Fila | Onde o trabalho espera a vez | Só no [GCD](/conceitos/grand-central-dispatch-em-swift), o jeito antigo |
| Thread principal | A que desenha e ouve toques | Pelo nome `@MainActor` |

## Task herda o lugar, e a detached não

```swift Herança.swift
@MainActor func aoTocar() {
    Task {
        // continua no MainActor: pode mexer na tela
    }
    Task.detached {
        // fora dele: não herda o ator nem a prioridade
    }
}
```

Uma `Task { }` aberta em código da tela **continua na thread principal**. Muita gente a abre achando que mandou o trabalho para o fundo. Uma conta pesada ali dentro congela a tela do mesmo jeito. Para sair de lá, marque a função pesada com `@concurrent`, como mostra [MainActor](/conceitos/mainactor-em-swift).

> [!sim] Pense em tarefas
>
> Diga o que precisa ser feito, o que depende do quê e quem é dono do dado. Deixe o sistema escolher a thread.

> [!nao] Não use semáforo para esperar uma Task
>
> `semaforo.wait()` bloqueia a thread até a tarefa terminar. Se a tarefa precisar justamente dessa thread, as duas esperam para sempre. É o travamento mútuo (*deadlock*).

> [!atencao] O nome da thread mente
>
> No depurador do Xcode, a mesma tarefa pode aparecer na “Thread 4” e depois na “Thread 9”. Para seguir uma tarefa, dê um nome a ela, o que é possível desde o Swift 6.2: `Task(name: "buscar clima") { }`. Ler o nome no código, com `Task.name`, pede o iOS 26.
