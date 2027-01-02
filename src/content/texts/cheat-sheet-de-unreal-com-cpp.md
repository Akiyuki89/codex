> [!definicao]
>
> O que se consulta com a **Unreal** aberta. Esta página vem da documentação: a engine não foi executada aqui.

> [!analogia] O dicionário da outra oficina
>
> Na oficina ao lado, martelo se chama "**batedor**", e todo pedido vai em formulário. O ofício é o mesmo. Sem o dicionário, você passa a manhã procurando o martelo.

## Os prefixos

| Letra | É |
| --- | --- |
| `A` | Um Actor, que existe no mundo |
| `U` | Um objeto da Unreal, como um componente |
| `F` | Uma struct ou classe comum |
| `E`, `I`, `T`, `S` | Enum, interface, template, interface Slate |
| `b` | Um booleano: `bEstaVivo` |

## Um Actor mínimo

```cpp trecho: Lanterna.h
#pragma once
#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "Lanterna.generated.h"                       // sempre o último include

UCLASS()
class FAISCA_API ALanterna : public AActor
{
    GENERATED_BODY()
public:
    ALanterna();
    virtual void Tick(float DeltaTime) override;

    UFUNCTION(BlueprintCallable, Category = "Luz")
    void Gastar(float Quanto);

protected:
    virtual void BeginPlay() override;

    UPROPERTY(VisibleAnywhere) TObjectPtr<UStaticMeshComponent> Malha;
    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Luz", meta = (ClampMin = "0")) float Bateria = 100.f;
};
```

```cpp trecho: Lanterna.cpp
#include "Lanterna.h"
#include "Components/StaticMeshComponent.h"

ALanterna::ALanterna()
{
    PrimaryActorTick.bCanEverTick = true;
    Malha = CreateDefaultSubobject<UStaticMeshComponent>(TEXT("Malha"));   // só no construtor
    SetRootComponent(Malha);
}
void ALanterna::BeginPlay() { Super::BeginPlay(); }
void ALanterna::Tick(float DeltaTime) { Super::Tick(DeltaTime); Gastar(DeltaTime); }
void ALanterna::Gastar(float Quanto)
{
    Bateria = FMath::Max(0.f, Bateria - Quanto);
    if (Bateria <= 0.f) UE_LOG(LogTemp, Warning, TEXT("%s apagou"), *GetName());
}
```

## UPROPERTY e UFUNCTION

| Palavra | Permite |
| --- | --- |
| `EditAnywhere` | Mudar no editor, na classe e em cada cópia |
| `EditDefaultsOnly` | Mudar só na classe |
| `VisibleAnywhere` | Ver, sem trocar. Bom para componentes |
| `BlueprintReadOnly`, `BlueprintReadWrite` | Usar no Blueprint |
| `Replicated`, `ReplicatedUsing=F` | Copiar pela rede |
| `BlueprintCallable` | Blueprint chama |
| `BlueprintImplementableEvent` | Blueprint **escreve** o corpo |
| `BlueprintNativeEvent` | C++ tem um corpo, e o Blueprint pode trocar |
| `Server`, `Client`, `NetMulticast` | Chamadas pela rede |

## Tipos

| Padrão | Unreal |
| --- | --- |
| `std::vector` | `TArray`: `Add`, `Num`, `RemoveAt` |
| `std::unordered_map` | `TMap`: `Add`, `Find`, `Contains` |
| `std::string` | `FString`, `FName` (nome rápido), `FText` (texto traduzível) |
| `std::shared_ptr` | `TSharedPtr`, **nunca** para `UObject` |
| `weak_ptr` | `TWeakObjectPtr` |
| `dynamic_cast` | `Cast<AInimigo>(Outro)` |
| `assert` | `check`, `ensure` |

## Fazer acontecer

| Quero | Escreva |
| --- | --- |
| Criar no mundo | `GetWorld()->SpawnActor<ABala>(Classe, Onde, Rotacao)` |
| Criar um objeto | `NewObject<UMissao>(this)` |
| Destruir | `Destroy()` |
| Esperar | `GetWorldTimerManager().SetTimer(Alca, this, &AX::F, 2.f, false)` |
| Traçar um raio | `GetWorld()->LineTraceSingleByChannel(Batida, De, Ate, ECC_Visibility)` |
| Achar um componente | `FindComponentByClass<UVida>()` |
| Escrever na tela | `GEngine->AddOnScreenDebugMessage(-1, 2.f, FColor::Green, TEXT("oi"))` |
| Ainda existe? | `IsValid(Ator)` |

## Console do jogo

| Comando | Mostra |
| --- | --- |
| `stat fps`, `stat unit` | Quadros, e quem está lento: jogo, desenho ou placa |
| `stat game`, `stat gpu` | Detalhes |
| `show collision` | As formas de colisão |
| `slomo 0.2` | Câmera lenta |

## A primeira semana

| Sintoma | Causa |
| --- | --- |
| O objeto some sozinho depois de um minuto | Ponteiro sem `UPROPERTY`: o coletor levou |
| Mudei o valor no C++ e nada mudou | O Blueprint guardou o valor antigo |
| A propriedade nova não aparece | Live Coding não acompanha mudança no `.h`. Feche e compile |
| `unresolved external symbol` | Falta o módulo no `.Build.cs` |
| Cai no construtor | `GetWorld()` ali é nulo. Use `BeginPlay` |
| Nada acontece no `BeginPlay` | Faltou `Super::BeginPlay()` |

> [!atencao] Tick de tudo
>
> Mil atores com `Tick` custam, mesmo parados. Desligue com `bCanEverTick = false`, e use temporizador ou evento.
