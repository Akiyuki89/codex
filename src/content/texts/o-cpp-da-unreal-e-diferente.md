> [!definicao]
>
> O **C++ da Unreal** é o C++ que você já estudou, com três camadas por cima: **macros** que a engine lê antes do compilador, **tipos próprios** para texto e listas, e uma **regra de memória** diferente para os objetos do jogo.

> [!analogia] O uniforme da fábrica grande
>
> Um bom marceneiro é contratado por uma fábrica. Serrar, ele já sabe. No primeiro dia recebe **crachá, capacete e uma cor de uniforme** por função. As ferramentas são as da casa, e o almoxarifado recolhe no fim do turno. A profissão não mudou. Mudaram as regras do lugar.

```animacao
uniforme-da-fabrica-cpp
```

## A mesma classe, dos dois jeitos

No C++ comum:

```cpp Bateria.h trecho
class Bateria {
public:
  float carga = 25.0f;
  void recolher();
};
```

Na Unreal:

```cpp BateriaUnreal.h trecho
#pragma once
#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "Bateria.generated.h"          // sempre o último include

UCLASS()
class FAISCA_API ABateria : public AActor {
  GENERATED_BODY()

public:
  UPROPERTY(EditAnywhere, Category = "Bateria")
  float Carga = 25.0f;

  UFUNCTION(BlueprintCallable, Category = "Bateria")
  void Recolher();
};
```

As palavras em maiúsculas são etiquetas para a engine. Ela as lê e passa a mostrar a `Carga` no editor, salvar, enviar pela rede. Como isso funciona está em [UObject e o sistema de reflexão](/conceitos/uobject-e-o-sistema-de-reflexao-na-unreal).

## A primeira letra é obrigatória

| Letra | Quer dizer | Exemplo |
| --- | --- | --- |
| `A` | Objeto que pode estar na fase (deriva de `AActor`) | `ABateria` |
| `U` | Outro objeto da engine (deriva de `UObject`) | `UInventario` |
| `F` | Classe ou struct comum | `FVector` |
| `E` | Enumeração | `EEstadoDoRobo` |
| `I` | Interface | `IRecolhivel` |
| `T` | Modelo que recebe um tipo (template) | `TArray` |
| `S` | Peça de tela feita em Slate | `SButton` |
| `b` | Variável de sim ou não | `bEstaLigado` |

Não é enfeite: a ferramenta que lê as macros confere o `A` e o `U`, e para a montagem quando eles não combinam com a classe-mãe. Os nomes usam iniciais maiúsculas, como `CargaMaxima`.

## O que trocar

| No C++ comum | Na Unreal | Por quê |
| --- | --- | --- |
| `std::string` | `FString`, `FName`, `FText` | [Três usos diferentes de texto](/conceitos/fstring-fname-e-ftext-na-unreal) |
| `std::vector`, `std::map` | `TArray`, `TMap` | O editor e a rede entendem [estes](/conceitos/tarray-tmap-e-tset-na-unreal) |
| `new Bateria` | `SpawnActor`, `NewObject` | A engine precisa saber que ele existe |
| `delete` | `Destroy()`, ou nada | [O coletor de lixo](/conceitos/coletor-de-lixo-e-ponteiros-da-unreal) recolhe |
| Ponteiro cru na classe | `TObjectPtr` com `UPROPERTY` | Sem a etiqueta, o coletor não vê |
| `std::shared_ptr` | `TSharedPtr` | Só para o que **não** é `UObject` |
| `assert` | `check`, `ensure` | `ensure` avisa e continua |
| `try` e `catch` | `if`, retorno de erro | O código de jogo é feito sem exceções |
| `printf` | `UE_LOG` | Vai para o arquivo de registro, por categoria |

A biblioteca padrão não é proibida. O guia da Epic indica `<atomic>`, `<limits>` e `<cmath>`, por exemplo, e pede distância dos recipientes e textos padrão, salvo para conversar com código de fora.

Duas surpresas do guia para quem vem do C++ moderno: `auto` é evitado, com poucas exceções, e decompor com `auto [a, b]` não é aceito no código da engine. No seu projeto, a regra é da sua equipe.

## Onde está o main?

Não está. O laço pertence à engine, como em [todo motor](/conceitos/o-que-e-uma-game-engine). Você escreve classes, e ela chama as funções na hora certa: `BeginPlay` quando o objeto entra em cena, `Tick` a cada quadro.

Os exemplos deste módulo que usam a Unreal são trechos da versão 5.9, para você compilar na sua máquina. Quando uma ideia cabe em C++ comum, o artigo traz um programa pequeno, executado, com a saída.

## E a Unreal 6?

Em novembro de 2026, a Epic avisou que a Unreal 6 sairá **sem** Blueprints, Actors e as classes de jogo em C++. As regras do jogo passam a ser escritas em **Verse**, uma linguagem dela, e o C++ continua nas camadas de baixo, como desenho e física. Poucos meses antes, em junho, o plano era manter os dois jeitos lado a lado. O acesso antecipado está previsto para o fim de 2027.

Nada é retirado da Unreal 5: quem está nela pode continuar com C++ e Blueprints.

O que fazer com isso hoje:

- jogos feitos agora, e os que estão em produção, usam a 5;
- Actor, componente, rede, perfil e orçamento por quadro são ideias que valem em qualquer motor;
- planos de engine mudam. Confira o anúncio oficial antes de decidir um projeto longo.

> [!atencao] Traduzir o hábito antigo
>
> O erro caro é escrever C++ comum dentro da Unreal: um `new ABateria`, um `std::vector` de ponteiros para objetos da fase. Compila, ou quase, e cai mais tarde, longe da causa. Na dúvida, procure primeiro o jeito da casa.
