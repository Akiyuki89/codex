> [!definicao]
>
> **Actor** é qualquer coisa que pode ser colocada em uma fase: uma porta, uma lâmpada, um inimigo. Ele funciona como suporte para **componentes**, as peças que dão forma, som e comportamento. **Pawn** é o Actor que pode ser **dirigido** por um jogador ou por uma inteligência artificial.

> [!analogia] O carro alegórico
>
> A escola de samba começa com um **chassi com rodas**. Sozinho, ninguém olha para ele. Em cima vão parafusando: o dragão de isopor, as luzes, a caixa de som. Se o chassi anda, tudo anda junto. Quando há um motorista lá dentro, ele vira um carro que **alguém dirige**.

```animacao
carro-alegorico-cpp
```

## Um Actor com peças

```cpp Bateria.cpp trecho
#include "Bateria.h"
#include "Components/SphereComponent.h"
#include "Components/StaticMeshComponent.h"

ABateria::ABateria() {
  PrimaryActorTick.bCanEverTick = false;

  Area = CreateDefaultSubobject<USphereComponent>(TEXT("Area"));
  Area->InitSphereRadius(60.0f);            // 60 cm
  SetRootComponent(Area);                   // o chassi

  Malha = CreateDefaultSubobject<UStaticMeshComponent>(TEXT("Malha"));
  Malha->SetupAttachment(Area);             // parafusada no chassi
  Malha->SetCollisionEnabled(ECollisionEnabled::NoCollision);
}
```

No `.h`, `Area` e `Malha` são `UPROPERTY(VisibleAnywhere)` do tipo `TObjectPtr`. O trecho é para o seu projeto. Três funções aparecem sempre:

| Função | Quando |
| --- | --- |
| `CreateDefaultSubobject` | Criar uma peça, **só no construtor** |
| `SetupAttachment` | Prender uma peça na outra, no construtor |
| `NewObject` e `RegisterComponent` | Criar uma peça com o jogo andando |

Qual modelo 3D a `Malha` usa se escolhe no Blueprint que deriva desta classe. Assim o C++ não guarda caminhos de arquivo.

## Três famílias de componente

| Classe | Tem lugar no mundo? | Tem forma? | Exemplos |
| --- | --- | --- | --- |
| `UActorComponent` | Não | Não | Vida, mochila, movimento |
| `USceneComponent` | Sim | Não | Câmera, braço da câmera, ponto de som |
| `UPrimitiveComponent` | Sim | Sim | Malha, cápsula, caixa |

Um Actor **não tem posição própria**. `GetActorLocation()` pergunta ao componente raiz. Os outros guardam a distância até quem os segura, como explicado em [espaços de coordenadas](/conceitos/espacos-de-coordenadas-local-mundo-camera-e-tela).

## Vida como peça

Robô, aspirador e porta quebrável têm vida. Com herança, viraria uma classe-mãe cheia de coisas. Com uma peça, cada um ganha a sua:

```cpp VidaComponent.h trecho
UCLASS(ClassGroup = (Faisca), meta = (BlueprintSpawnableComponent))
class FAISCA_API UVidaComponent : public UActorComponent {
  GENERATED_BODY()

public:
  UPROPERTY(EditDefaultsOnly, Category = "Vida")
  float Maxima = 100.0f;

  UFUNCTION(BlueprintCallable, Category = "Vida")
  void Ferir(float Quanto);

private:
  float Atual = 0.0f;
};
```

O `BlueprintSpawnableComponent` faz a peça aparecer na lista do botão **Add** do editor. Quem quer ferir alguém pergunta pela peça, sem saber a classe:

```cpp Serra.cpp trecho
if (UVidaComponent* Vida = Alvo->FindComponentByClass<UVidaComponent>()) {
  Vida->Ferir(20.0f);
}
```

É a [composição no lugar da herança](/conceitos/composicao-no-lugar-da-heranca-em-cpp), do jeito que a engine foi desenhada para usar.

## Do Actor ao Character

```ramos
O que você vai criar?
Porta, bateria, lâmpada, gerente de ondas -> Actor
Carrinho, drone, câmera que o jogador dirige -> Pawn
Alguém com duas pernas que anda e pula -> Character
Uma regra ou capacidade que vários têm -> ActorComponent
```

O **Pawn** ganha duas coisas: pode receber um controlador e pode receber comandos. O **Character** é um Pawn com três peças de fábrica: uma cápsula para colidir, uma malha animada e o componente de [movimento](/conceitos/movimento-com-o-character-na-unreal).

## Criar durante o jogo

```cpp Chocadeira.cpp trecho
FActorSpawnParameters Opcoes;
Opcoes.Owner = this;
ABateria* Nova = GetWorld()->SpawnActor<ABateria>(ClasseDaBateria, Lugar, FRotator::ZeroRotator, Opcoes);
if (Nova) { Nova->SetLifeSpan(10.0f); }     // some sozinha em 10 s
```

`ClasseDaBateria` é uma `TSubclassOf<ABateria>` preenchida no editor com `BP_Bateria`. Se você passar `ABateria::StaticClass()`, nasce a versão sem modelo 3D, e parece que nada aconteceu. `SpawnActor` pode devolver nulo, por exemplo quando o lugar está ocupado.

> [!atencao] A peça sem raiz
>
> Criar componentes e esquecer o `SetRootComponent` deixa a escolha com a engine: ela usa o primeiro que encontrar. O sintoma é a malha que cai e deixa a área de coleta parada no ar. Diga sempre quem é o chassi.
