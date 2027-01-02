> [!definicao]
>
> **StateTree** é uma máquina de estados em forma de árvore: o objeto está em um estado por vez, e as **transições** dizem quando ele muda. **Mass** é outra coisa: um jeito de guardar e mover **milhares de entidades** como linhas de uma planilha, no lugar de milhares de Actors.

> [!analogia] O bloco na avenida
>
> O **mestre de bateria** tem um humor de cada vez: abre a ala, acelera, para no camarote. Cada mudança tem um sinal. Já os **dez mil foliões** ninguém comanda pelo nome. A corda empurra todos juntos, e uma conta serve para a avenida inteira: quem está perto da corda anda um passo.

```animacao
bloco-na-avenida-cpp
```

## StateTree em uma tela

```arvore
Aspirador/
├── Ronda/ (entra se não há alvo)
│   ├── Andando (tarefa: ir ao próximo ponto)
│   └── Olhando (tarefa: esperar 2 s)
├── Perseguindo/ (entra se há alvo)
└── SemBateria/ (transição de qualquer lugar: carga igual a zero)
```

| Peça | Faz |
| --- | --- |
| Estado | Agrupa tarefas; um estado com filhos escolhe entre eles |
| Condição de entrada | Diz se pode entrar |
| Tarefa (*Task*) | Age. As do mesmo estado rodam **juntas** |
| Transição | Diz para onde ir e por quê: a tarefa acabou, um evento chegou, uma conta deu certo |
| Avaliador e tarefas globais | Preparam dados para todos os estados |

A escolha começa na raiz e desce até uma folha. Quando uma tarefa termina, as transições são olhadas da folha para cima, e a primeira que servir decide.

Os dados passam de uma peça para outra por **ligação no editor**: a saída "alvo mais perto" de um avaliador entra na tarefa "andar até". É o lugar da lousa da Behavior Tree, com o tipo conferido.

## Uma tarefa em C++

```cpp TarefaPerseguir.h trecho
USTRUCT()
struct FDadosDePerseguir {
  GENERATED_BODY()
  UPROPERTY(EditAnywhere, Category = "Input") TObjectPtr<AActor> Alvo;
  UPROPERTY(EditAnywhere, Category = "Parameter") float Velocidade = 400.0f;
};

USTRUCT(meta = (DisplayName = "Perseguir"))
struct FTarefaPerseguir : public FStateTreeTaskCommonBase {
  GENERATED_BODY()
  using FInstanceDataType = FDadosDePerseguir;
  virtual const UStruct* GetInstanceDataType() const override { return FInstanceDataType::StaticStruct(); }
  virtual EStateTreeRunStatus EnterState(FStateTreeExecutionContext& Contexto,
                                         const FStateTreeTransitionResult& Transicao) const override;
};
```

Repare no `const` do fim. A tarefa não guarda nada em si: o que muda fica na struct de dados, uma por objeto em execução. Com isso, mil aspiradores usam a mesma tarefa sem se atrapalhar. É um trecho: o plugin **StateTree** precisa estar ligado no seu projeto.

## Árvore ou estados?

```ramos
Como você explicaria o comportamento?
"Tente isto; se não der, aquilo" -> Behavior Tree
"Está assim até acontecer tal coisa" -> StateTree
Não é inimigo: porta, missão, tutorial -> StateTree
Já tenho dezenas de árvores funcionando -> Continue com elas
```

As duas são mantidas pela Epic. Para projeto novo, muita gente começa pela StateTree, porque ela lembra a [máquina de estados hierárquica](/conceitos/maquinas-de-estados-hierarquicas) e serve fora da IA.

## Mass: quando são milhares

Um Actor é confortável e pesado: componentes, eventos, registro no mundo. Com cinco mil pedestres, a maior parte do quadro vai em visitar objetos espalhados na memória. O Mass aplica a ideia do [ECS](/conceitos/entity-component-system-ecs):

| No ECS que você já viu | No Mass | Exemplo |
| --- | --- | --- |
| Componente | *Fragment* | Posição, velocidade |
| Etiqueta sem dado | *Tag* | "está longe" |
| Arquétipo | *Archetype* | Quem tem o mesmo conjunto de fragmentos |
| Sistema | *Processor* | "some velocidade à posição" |
| Receita para criar | *Trait*, em um arquivo de configuração | "pedestre com desvio" |

```cpp Fragmentos.h trecho
USTRUCT()
struct FPassoFragment : public FMassFragment {
  GENERATED_BODY()
  FVector Velocidade = FVector::ZeroVector;
};

USTRUCT()
struct FParadoTag : public FMassTag {
  GENERATED_BODY()
};
```

O processador diz em `ConfigureQueries` quais fragmentos quer, e recebe as entidades em blocos. A assinatura dessas funções mudou em versões recentes, então parta do exemplo da documentação da **sua** versão, e não de um vídeo antigo.

O desenho também muda: no lugar de uma malha por pessoa, o Mass desenha muitas cópias de uma vez. Perto da câmera, uma entidade pode virar um Actor completo. Ao se afastar, volta a ser uma linha da planilha.

O Mass ainda muda bastante de uma versão para outra, e a 5.9 traz partes dele marcadas como experimentais. Antes de basear um jogo nele, leia na documentação o estado de cada plugin que for usar.

> [!atencao] Começar pela multidão
>
> Mass pede outra forma de pensar e uma boa dose de configuração. Trinta inimigos espertos são trabalho para Actors com StateTree. Meça primeiro: se o [Insights](/conceitos/profiling-com-unreal-insights) mostrar que o problema é a quantidade de Actors, aí a mudança se paga. Há alternativas no caminho, em [Campos de fluxo para multidões](/conceitos/campos-de-fluxo-para-multidoes).
