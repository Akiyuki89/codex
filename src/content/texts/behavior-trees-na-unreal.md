> [!definicao]
>
> A **Behavior Tree** da Unreal é um arquivo que descreve o que o inimigo faz e em que ordem de preferência. Ela trabalha em par com o **Blackboard**, a lousa onde fica anotado o que ele sabe: quem é o alvo, onde foi visto. Quem põe os dois para rodar é o **AIController**, o "jogador" que a máquina controla.

> [!analogia] O enfermeiro de plantão e a lousa
>
> Na enfermaria há uma **lousa**: leito 3, febre; leito 5, alta. O enfermeiro não mede os vinte pacientes sem parar. Ele faz a ronda combinada e, quando **alguém muda a lousa**, larga o que estava fazendo se o aviso for mais grave. Um ajudante passa a cada dez minutos só para atualizar os números.

```animacao
plantao-e-lousa-cpp
```

## As peças na tela

A ideia geral de sequência, seletor e folha está em [Árvores de comportamento](/conceitos/arvores-de-comportamento-em-jogos). Na Unreal, os nomes são estes:

| Peça | Cor e lugar | Faz |
| --- | --- | --- |
| Selector | Nó com filhos | Tenta os filhos da esquerda para a direita até um dar certo |
| Sequence | Nó com filhos | Faz todos, em ordem, até um falhar |
| Simple Parallel | Nó com dois filhos | Uma tarefa principal, com outra coisa ao mesmo tempo |
| Task | Folha roxa | A ação: andar, esperar, atacar |
| Decorator | Azul, preso em cima | A condição para entrar no ramo |
| Service | Preso em um nó com filhos | Roda em intervalos enquanto o ramo está ativo |

A diferença para muitas árvores de livro: aqui a condição é um **enfeite do ramo**, e não uma folha. E o laço com a [lousa](/conceitos/blackboard-a-memoria-compartilhada) permite o passo seguinte.

## Não repensar à toa

Uma árvore clássica recomeça do topo a cada quadro. A da Unreal fica parada no ramo atual e **ouve a lousa**. Quando um valor observado muda, ela reavalia. O decorator tem uma opção para isso, **Observer Aborts**:

| Opção | Quando a condição muda |
| --- | --- |
| None | Nada é interrompido |
| Self | Interrompe o próprio ramo |
| Lower Priority | Interrompe os ramos à direita, menos importantes |
| Both | As duas coisas |

Para o aspirador, o ramo "perseguir" tem o decorator *Alvo está preenchido*, com **Both**. Viu o robô durante a ronda: larga a ronda. Perdeu o robô durante a perseguição: larga a perseguição.

```arvore
Selector/
├── Sequence-Perseguir/ (decorator: Alvo preenchido, Both)
│   ├── MoveTo-Alvo (até 100 cm)
│   └── Sugar (a sua tarefa em C++)
├── Sequence-Investigar/ (decorator: UltimoLugar preenchido)
│   ├── MoveTo-UltimoLugar
│   └── Wait (2 s, olhando em volta)
└── Sequence-Ronda/
    ├── EscolherPonto
    └── MoveTo-Ponto
```

## Ligar no C++

```cpp AspiradorAI.cpp trecho
void AAspiradorAI::OnPossess(APawn* Corpo) {
  Super::OnPossess(Corpo);
  RunBehaviorTree(Arvore);                 // UPROPERTY do tipo UBehaviorTree
}

void AAspiradorAI::Viu(AActor* Quem) {
  if (UBlackboardComponent* Lousa = GetBlackboardComponent()) {
    Lousa->SetValueAsObject(TEXT("Alvo"), Quem);     // a árvore reage sozinha
  }
}
```

No aspirador, preencha **AI Controller Class** com esta classe. Em **Auto Possess AI**, escolha *Placed in World or Spawned*: o padrão só vale para os que já estavam na fase, e os criados durante o jogo ficam sem controlador.

`AIModule` vai no [Build.cs](/conceitos/modulos-target-e-build-cs-na-unreal), e `GameplayTasks` também, quando você escreve tarefas.

## Uma tarefa sua

```cpp TarefaSugar.cpp trecho
EBTNodeResult::Type UTarefaSugar::ExecuteTask(UBehaviorTreeComponent& Arvore, uint8* Memoria) {
  const AAIController* Cabeca = Arvore.GetAIOwner();
  AAspirador* Corpo = Cabeca ? Cabeca->GetPawn<AAspirador>() : nullptr;
  if (!Corpo) return EBTNodeResult::Failed;
  Corpo->Sugar();
  return EBTNodeResult::Succeeded;
}
```

Se a ação demora, devolva `InProgress` e chame `FinishLatentTask` quando acabar. E um cuidado que pega todo mundo: o objeto da tarefa é **dividido entre todos** os inimigos com a mesma árvore. Uma variável comum na classe seria compartilhada. Guarde na lousa, na `Memoria` do nó, ou marque `bCreateNodeInstance = true`. Os trechos são para o seu projeto.

## Ver e ouvir

Para enxergar o robô não é preciso escrever o [cone de visão](/conceitos/percepcao-visao-audicao-e-memoria): o componente **AI Perception** já tem visão, audição e dano, e avisa por evento. Para "qual o melhor lugar para me esconder", há o **Environment Query System**, que dá nota a vários pontos.

## O inimigo não se mexe

**Confira nesta ordem**

```fluxo
Malha de navegação | Há um Nav Mesh Bounds Volume na fase? A tecla P pinta o chão de verde
Controlador | O Auto Possess AI cobre os criados durante o jogo?
Lousa | O nome da chave no C++ é idêntico ao do arquivo?
Árvore | Abra-a com o jogo rodando: o ramo ativo fica destacado
Depurador | A tecla de aspas ou crase, no jogo, abre o Gameplay Debugger
```

A tecla do último item muda com o teclado. No console, `EnableGDT` faz o mesmo.

> [!atencao] Árvore para tudo
>
> Uma árvore com oitenta caixas é tão difícil de ler quanto um Blueprint com oitenta fios. Se o inimigo tem poucos estados com trocas bem definidas, uma máquina de estados fica mais clara. É aí que entra o [StateTree](/conceitos/statetree-e-mass-na-unreal).
