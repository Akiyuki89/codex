> [!definicao]
>
> **Character** é o Pawn com forma de gente: uma **cápsula** para colidir, uma **malha** animada e o **CharacterMovementComponent**, que anda, pula, cai, nada e voa. Você informa a direção desejada a cada quadro. Ele resolve chão, rampa, degrau e parede.

> [!analogia] O cavalo da charrete
>
> O charreteiro puxa a rédea para a esquerda. Ele não diz em qual pedra pôr a pata, nem quando levantar o joelho na subida. O **cavalo sabe andar**. Se há um degrau baixo, ele passa. Se há um muro, ele para, por mais que a rédea insista.

```animacao
cavalo-da-charrete-cpp
```

## Um robô que anda

```cpp Robo.cpp trecho
#include "GameFramework/CharacterMovementComponent.h"
#include "GameFramework/SpringArmComponent.h"
#include "Camera/CameraComponent.h"
#include "Components/CapsuleComponent.h"

ARobo::ARobo() {
  GetCapsuleComponent()->InitCapsuleSize(35.0f, 60.0f);   // raio e meia altura, em cm

  bUseControllerRotationYaw = false;                      // a câmera gira sem girar o corpo
  UCharacterMovementComponent* Pernas = GetCharacterMovement();
  Pernas->bOrientRotationToMovement = true;               // o corpo vira para onde anda
  Pernas->RotationRate = FRotator(0.0, 540.0, 0.0);       // graus por segundo
  Pernas->MaxWalkSpeed = 450.0f;
  Pernas->JumpZVelocity = 600.0f;
  Pernas->AirControl = 0.3f;

  Braco = CreateDefaultSubobject<USpringArmComponent>(TEXT("Braco"));
  Braco->SetupAttachment(GetRootComponent());
  Braco->TargetArmLength = 400.0f;
  Braco->bUsePawnControlRotation = true;

  Camera = CreateDefaultSubobject<UCameraComponent>(TEXT("Camera"));
  Camera->SetupAttachment(Braco, USpringArmComponent::SocketName);
}
```

O trecho monta o corpo; para testar, compile e use um Blueprint filho com a malha escolhida. Quem chama `AddMovementInput` é a função ligada no [Enhanced Input](/conceitos/enhanced-input-na-unreal).

O **Spring Arm** é o [braço de câmera](/conceitos/camera-que-nao-atravessa-parede) que encurta quando há parede atrás do robô.

## Os ajustes que mudam a sensação

| Ajuste | O que se sente |
| --- | --- |
| `MaxWalkSpeed` | A velocidade de cruzeiro |
| `MaxAcceleration` | Quanto demora para chegar nela |
| `BrakingDecelerationWalking`, `GroundFriction` | Para na hora ou escorrega |
| `JumpZVelocity` | A força do pulo |
| `GravityScale` | Pulo de lua ou de tijolo |
| `AirControl` | Quanto dá para corrigir no ar, de 0 a 1 |
| `MaxStepHeight` | O degrau que ele sobe sozinho |
| `SetWalkableFloorAngle(...)` | A rampa mais íngreme em que fica de pé |

Dá para calcular a altura do pulo. Com a gravidade padrão de 980 cm/s², a conta é velocidade ao quadrado dividida por duas vezes a gravidade: 600 × 600 ÷ 1960, perto de **184 cm**. Se você dobrar o `GravityScale`, cai para metade.

A folga para pular logo depois da beirada não vem pronta: escreva como em [Pulo que responde bem](/conceitos/pulo-que-responde-bem-coyote-time-e-buffer). Já segurar o botão para pular mais alto é o `JumpMaxHoldTime`.

## Modos de movimento

O componente está sempre em um **modo**, que você lê em `MovementMode`:

| Modo | Quando |
| --- | --- |
| `MOVE_Walking` | No chão |
| `MOVE_Falling` | No ar, subindo ou descendo |
| `MOVE_Swimming` | Em um volume de água |
| `MOVE_Flying` | Voo, ligado por você |
| `MOVE_Custom` | O seu: escalar, deslizar |

Um robô que entra no cano e é sugado para cima troca de modo com `SetMovementMode(MOVE_Flying)`. Para um empurrão, como o de uma explosão, use `LaunchCharacter(Forca, true, true)`. `AddImpulse`, que serve para caixas soltas, tem outro efeito aqui: a cápsula não é um corpo rígido simulado.

## Por que não usar a física

Uma caixa com simulação ligada tomba, quica e escorrega. Um personagem assim seria realista e impossível de jogar. O Character é um corpo **controlado**: o componente decide a posição e usa a física só para perguntar "bati em algo?". É a mesma escolha do [controlador de personagem](/conceitos/controlador-de-personagem-com-colisao) que você escreveu antes.

O preço é ele ser grande e feito para formato de gente em pé. Para uma aranha na parede ou um carro, use um Pawn com outro movimento.

```ramos
O que vai se mover?
Alguém que anda e pula -> Character
Um projétil -> ProjectileMovementComponent
Uma hélice que gira -> RotatingMovementComponent
Uma caixa que tomba -> Simulação de física na malha
Uma multidão de milhares -> Mass, e não Character
```

> [!nao] E o Mover?
>
> A Epic desenvolve um substituto, o plugin **Mover**, com suporte a voltar no tempo em rede. Na 5.9 ele ainda é marcado como experimental, e a Epic diz que o componente atual continua com suporte. Para aprender e para publicar agora, fique com o `CharacterMovementComponent`.

> [!atencao] Mudar a posição na mão
>
> Chamar `SetActorLocation` a cada quadro em um Character atravessa paredes, ignora degraus e, em rede, briga com o servidor, que o puxa de volta. Peça movimento com `AddMovementInput`. Deixe `SetActorLocation` para teletransporte, e mesmo aí prefira `TeleportTo`, que confere se o corpo cabe no lugar.
