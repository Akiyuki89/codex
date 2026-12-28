> [!definicao]
>
> A **prioridade** de uma `Task` diz ao sistema **quem está com pressa**. Com ela, o sistema decide quem passa na frente e quanto do processador vale gastar. É uma **dica**: ele tenta, e não promete.

> [!analogia] A triagem do pronto-socorro
>
> Na entrada, a enfermeira olha cada pessoa e dá uma pulseira. O infarto entra **na hora**. O braço torcido espera um pouco. A receita para renovar fica para quando der. Ninguém é atendido “por ordem de chegada”. E se o infarto precisa de um exame que está nas mãos de quem atendia a receita, **aquele exame** vira urgente também.

```animacao
triagem-do-pronto-socorro-sw
```

## Os níveis

| Prioridade | A pessoa está… | No Minha Horta |
| --- | --- | --- |
| `.high` ou `.userInitiated` | Olhando e esperando | Abrir a planta que ela tocou |
| `.medium` | Sem um pedido direto | O padrão, quando nada foi dito |
| `.low` ou `.utility` | Vendo uma barra andar | Enviar vinte fotos |
| `.background` | Nem sabendo | Arrumar miniaturas antigas |

São só quatro degraus de verdade, com nomes repetidos:

```swift main.swift
print(TaskPriority.high == .userInitiated, TaskPriority.low == .utility)
print(TaskPriority.high > .medium, TaskPriority.background < .low)
```

```text
true true
true true
```

Você talvez encontre `.userInteractive` em código antigo. Para uma `Task`, ele está obsoleto.

## Usar

```swift main.swift
func urgencia() -> TaskPriority { Task.currentPriority }

let abrir = Task(priority: .userInitiated) { urgencia() }
let miniaturas = Task(priority: .background) {
    async let filha = urgencia()
    return await filha
}
let solta = Task.detached { urgencia() }

print("abrir:", await abrir.result)
print("filha das miniaturas:", await miniaturas.result)
print("detached:", await solta.result)
```

```text
abrir: success(TaskPriority.high)
filha das miniaturas: success(TaskPriority.background)
detached: success(TaskPriority.medium)
```

- A **filha herdou** a pulseira do pai. `async let` e `TaskGroup` fazem isso sozinhos.
- `Task { }` também herda de quem a abriu. `Task.detached` não herda e começa no meio.

## O urgente preso atrás do lento

A tela pede um dado que uma tarefa de fundo já está preparando. O urgente fica parado, esperando o que **não tem pressa**. O nome disso é **inversão de prioridade**. O Swift reage subindo a tarefa lenta:

```swift main.swift
func resumo() async -> (antes: TaskPriority, depois: TaskPriority) {
    let antes = Task.currentPriority
    try? await Task.sleep(for: .milliseconds(100))
    return (antes, Task.currentPriority)
}

let fundo = Task(priority: .low) { await resumo() }
try await Task.sleep(for: .milliseconds(30))
let tela = Task(priority: .high) { await fundo.value }

let r = await tela.value
print("começou como", r.antes)
print("terminou como", r.depois)
```

```text
começou como TaskPriority.low
terminou como TaskPriority.high
```

No momento em que `tela` escreveu `await fundo.value`, o sistema soube que alguém com pressa dependia daquele trabalho. A pulseira mudou no meio do atendimento. Com [actors](/conceitos/actors-em-swift) acontece o mesmo: se algo urgente entra na fila, quem está dentro acelera.

Isso só funciona quando o Swift **enxerga** a espera. Um semáforo esconde a ligação: ninguém sabe quem espera por quem, e o urgente fica preso.

## O que ela não resolve

Prioridade alta **não**:

- tira o trabalho da thread principal. Uma conta pesada em `Task(priority: .background) { }` aberta na tela **continua no [`MainActor`](/conceitos/mainactor-em-swift)** e congela a tela;
- garante a ordem. Se B depende de A, escreva `await a` antes de B;
- mantém o aplicativo vivo ao fechar. Isso é assunto de [tarefas em segundo plano](/conceitos/tarefas-em-segundo-plano-em-swift).

> [!sim] Rebaixe o que ninguém espera
>
> Limpar arquivos, enviar estatísticas, preparar miniaturas: marque `.background` ou `.utility`. O sistema pode usar os núcleos econômicos e poupar bateria.

> [!nao] Não marque tudo como urgente
>
> Se todos têm pulseira vermelha, a triagem acabou. O que era mesmo urgente volta a esperar na fila comum.

> [!atencao] Quase sempre, não escreva nada
>
> Uma `Task` criada a partir de um toque já nasce com a urgência do toque. Escrever a prioridade à mão faz sentido para **diminuir**. Se você precisou aumentar, procure antes quem está segurando o caminho.
