> [!definicao]
>
> **Instruments** é um programa que vem com o Xcode. Ele **grava** o aplicativo enquanto você o usa e depois mostra, numa linha do tempo, o que acontecia em cada instante: processador, memória, telas, rede. Adivinhar por que está lento vira **olhar** por que está lento.

> [!analogia] As lentes trocadas pelo oculista
>
> Você olha para o mesmo quadro de letras, e o oculista vai trocando as **lentes**: “melhor assim ou assim?”. O quadro não mudou. Cada lente deixa nítida uma coisa e borra outra. Ninguém usa as vinte lentes de uma vez. Ele começa pela sua queixa, “não enxergo de longe”, e já sabe qual pegar primeiro.

```animacao
lentes-do-oculista-sw
```

## A primeira gravação

**Do Xcode ao gráfico**

```fluxo
Conecte o iPhone e escolha Product > Profile (Command-I)
Na janela de modelos, escolha Time Profiler
Clique em Record e faça, no aparelho, só o gesto que está ruim
Pare a gravação e arraste sobre o trecho ruim na linha do tempo
Leia a tabela de baixo, que agora fala só daquele trecho
```

O Profile já compila em [Release](/conceitos/medir-em-aparelho-antigo-e-em-modo-release-em-swift). Um **modelo** (*template*) é um conjunto de instrumentos escolhido para uma tarefa, e dá para somar outros pelo botão **+**.

A janela tem três partes. Em cima, as **trilhas**, uma por instrumento, com o tempo correndo para a direita. Embaixo, a **tabela** com os números. Ao lado, o **inspetor**, com os detalhes do que você selecionou.

## Qual lente para qual queixa

| A queixa | Modelo ou instrumento | O que procurar |
| --- | --- | --- |
| “Toquei e nada aconteceu” | Time Profiler | Faixa vermelha na trilha **Hangs** |
| “A rolagem tropeça” | Animation Hitches | Os quadros atrasados |
| “A tela em SwiftUI é lenta” | [SwiftUI](/conceitos/instrumento-do-swiftui) | `body` longo ou repetido |
| “Demora para abrir” | App Launch | As fases da [abertura](/conceitos/tempo-de-abertura-em-swift) |
| “Fecha sozinho depois de um tempo” | [Allocations](/conceitos/time-profiler-e-allocations-em-swift) e Leaks | Memória que só sobe |
| “As tarefas não andam juntas” | Swift Concurrency | Fila de espera num ator |
| “Gasta bateria” | Power Profiler | Processador, tela e rede |
| “Baixa coisa demais” | Network | Pedidos repetidos |
| “Preciso ver uma função minha” | os_signpost | Os [seus próprios trechos](/conceitos/os-signpost-e-trechos-proprios-em-swift) |

O Power Profiler não tem modelo próprio na documentação: comece pelo **Blank** e acrescente o instrumento. Ele pede iOS 26 ou posterior.

## Ocupada ou presa?

Achou um travamento? A primeira pergunta é **o que a thread principal fazia** enquanto a pessoa esperava. Olhe o uso do processador naquele trecho:

| A thread principal | Uso do processador | O que houve | O remédio |
| --- | --- | --- | --- |
| **Ocupada** | Alto | Trabalhava sem parar | Trabalhar menos, ou [em outra thread](/conceitos/trabalho-pesado-fora-da-thread-principal-em-swift) |
| **Presa** | Baixo | Esperava disco, rede ou uma trava | Achar por quem ela esperava |

Essa distinção evita um engano caro. O Time Profiler mostra o que **gastou** processador. Uma thread parada, esperando, quase não aparece nele. Para o caso “presa”, use o instrumento de estado das threads, que está no modelo **System Trace**.

Este é o tipo de código que prende sem gastar nada:

```swift Presa.swift
import UIKit

final class TelaDaPlanta: UIViewController {
    override func viewDidLoad() {
        super.viewDidLoad()
        let pronto = DispatchSemaphore(value: 0)
        Task.detached {
            await baixarFoto()
            pronto.signal()
        }
        pronto.wait()          // a tela inteira espera a internet
    }
}
```

O próprio Xcode avisa de parte desses casos enquanto você programa. É o **Thread Performance Checker**, ligado por padrão no Run.

## Antes e depois, lado a lado

Mudou o código? Grave **de novo no mesmo documento** e aperte o botão **Compare** (Command-K). O Instruments subtrai uma gravação da outra: em vermelho, o que piorou; em verde, o que melhorou. Para a conta ser justa, selecione o **mesmo gesto** nas duas.

## Pelo terminal

O comando `xctrace`, que vem com o Xcode, grava sem abrir janela. É útil para repetir sempre a mesma medida:

```bash
# os modelos disponíveis no seu Mac
xcrun xctrace list templates

# dez segundos de Time Profiler num iPhone ligado ao Mac
xcrun xctrace record --template 'Time Profiler' \
  --device 'iPhone de testes' --time-limit 10s \
  --attach 'Minha Horta' --output rolagem.trace

# desde o Xcode 27, as opções de gravação de um modelo
xcrun xctrace record --template 'Time Profiler' --show-recording-options
```

O arquivo `.trace` abre no Instruments com dois cliques. Mande para um colega: ele vê exatamente o que você viu.

> [!sim] Grave pouco
>
> Dez segundos com **um** gesto valem mais que três minutos de passeio. Quanto menor a gravação, mais depressa você acha o trecho.

> [!nao] Não grave tudo de uma vez
>
> Cada instrumento ligado também custa processador e memória, e muda o que você está medindo. Uma pergunta, um ou dois instrumentos.

> [!atencao] O aparelho também denuncia
>
> Com o modo de desenvolvedor ligado, há um detector de travamentos no próprio iPhone, em Ajustes > Desenvolvedor. Ele avisa na hora, sem Mac por perto, e guarda um relatório que o Instruments abre. Vale para versões de desenvolvimento e do TestFlight.
