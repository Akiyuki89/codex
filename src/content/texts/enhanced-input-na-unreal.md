> [!definicao]
>
> O **Enhanced Input** é o sistema de entrada da Unreal, ligado por padrão. Ele separa **o que a pessoa quer fazer** (uma *Input Action*, como "pular") de **qual tecla faz isso** (um *Input Mapping Context*). Os dois são arquivos no editor, e o C++ só conhece o primeiro.

> [!analogia] Os sinais do truco
>
> No truco, a dupla combina: piscar quer dizer uma carta, encostar a língua na bochecha, outra. O parceiro reage ao **recado**, e não ao olho. Se mudam de jogo, os mesmos gestos passam a valer **outra coisa**. E dá para combinar sinais novos sem ensinar o parceiro a jogar de novo.

```animacao
sinais-do-truco-cpp
```

## As quatro peças

| Peça | O que é | Exemplo na Faísca |
| --- | --- | --- |
| **Input Action** | A intenção, com o tipo do valor | `IA_Andar` (dois eixos), `IA_Pular` (sim ou não) |
| **Mapping Context** | A lista de tecla para ação | `IMC_APe`, `IMC_Carrinho`, `IMC_Menu` |
| **Modifier** | Mexe no valor antes da ação | Inverter, zona morta, trocar eixo |
| **Trigger** | Decide quando dispara | Apertou, soltou, segurou por 1 s |

O tipo do valor pode ser `bool`, um número (`Axis1D`), dois (`Axis2D`) ou três (`Axis3D`).

O contexto é a parte nova para quem vem de outros sistemas. Ao entrar no carrinho, você tira o `IMC_APe` e põe o `IMC_Carrinho`. A tecla **E** deixa de ser "pegar" e vira "buzinar". Se dois contextos ativos usam a mesma tecla, vence o de prioridade maior.

## WASD em um eixo só

`IA_Andar` recebe um par: para o lado e para a frente. Uma tecla só sabe dizer 1. Os modificadores fazem o resto:

| Tecla | Modificadores | Resultado |
| --- | --- | --- |
| D | nenhum | (1, 0) |
| A | Negate | (-1, 0) |
| W | Swizzle (troca x por y) | (0, 1) |
| S | Swizzle e Negate | (0, -1) |
| Alavanca do controle | Dead Zone | O par inteiro |

## Ligar no C++

Primeiro, acrescente `EnhancedInput` ao [Build.cs](/conceitos/modulos-target-e-build-cs-na-unreal). O controlador adiciona o contexto:

```cpp FaiscaPlayerController.cpp trecho
#include "EnhancedInputSubsystems.h"

void AFaiscaPlayerController::BeginPlay() {
  Super::BeginPlay();
  if (const ULocalPlayer* Pessoa = GetLocalPlayer()) {
    if (auto* Entrada = Pessoa->GetSubsystem<UEnhancedInputLocalPlayerSubsystem>()) {
      Entrada->AddMappingContext(ContextoAPe, /*prioridade*/ 0);
    }
  }
}
```

O robô liga cada ação a uma função:

```cpp Robo.cpp trecho
#include "EnhancedInputComponent.h"

void ARobo::SetupPlayerInputComponent(UInputComponent* Comum) {
  Super::SetupPlayerInputComponent(Comum);
  if (auto* Entrada = Cast<UEnhancedInputComponent>(Comum)) {
    Entrada->BindAction(AcaoAndar, ETriggerEvent::Triggered, this, &ARobo::Andar);
    Entrada->BindAction(AcaoPular, ETriggerEvent::Started, this, &ACharacter::Jump);
    Entrada->BindAction(AcaoPular, ETriggerEvent::Completed, this, &ACharacter::StopJumping);
  }
}

void ARobo::Andar(const FInputActionValue& Valor) {
  const FVector2D Eixo = Valor.Get<FVector2D>();
  const FRotator Rumo(0.0, GetControlRotation().Yaw, 0.0);      // para onde a câmera olha
  AddMovementInput(Rumo.RotateVector(FVector::ForwardVector), Eixo.Y);
  AddMovementInput(Rumo.RotateVector(FVector::RightVector), Eixo.X);
}
```

`ContextoAPe` é uma `UPROPERTY(EditDefaultsOnly)` do tipo `TObjectPtr<UInputMappingContext>`, e as ações são `TObjectPtr<UInputAction>`. Você escolhe os arquivos no Blueprint. O trecho é para o seu projeto.

## Qual evento ouvir

| `ETriggerEvent` | Dispara | Serve para |
| --- | --- | --- |
| `Started` | Uma vez, quando a avaliação começa | Pular, abrir o menu |
| `Triggered` | Enquanto o gatilho estiver satisfeito: sem gatilho, a cada quadro | Andar, mirar |
| `Ongoing` | Enquanto espera completar, como no Hold | Encher uma barra |
| `Completed` | Uma vez, ao terminar | Soltar o pulo |
| `Canceled` | Soltou antes da hora | Esvaziar a barra |

Abrir o inventário com `Triggered` faz a janela piscar: abre e fecha a cada quadro. Troque por `Started`, ou ponha o gatilho **Pressed** na ação.

## Não responde: a lista

**Confira nesta ordem**

```fluxo
Contexto | O AddMappingContext rodou? Escreva uma linha de log
Arquivos | As UPROPERTY estão preenchidas no Blueprint?
Ação | A tecla foi posta no contexto que está ativo?
Tela | Um menu com foco pode estar ficando com a entrada
Console | showdebug enhancedinput mostra o que está ligado
```

Para abrir o console durante o jogo, use a tecla de crase ou de aspas, à esquerda do 1. O comando `showdebug enhancedinput` escreve na tela os contextos e o valor de cada ação.

> [!atencao] Perguntar pela tecla
>
> Chamar `IsInputKeyDown(EKeys::E)` no meio da regra funciona no seu teclado e quebra com controle, tela de toque e quem trocou as teclas. Escreva a regra sobre a **ação**. Trocar teclas passa a ser só editar o contexto, sem encostar no código. A ideia geral está em [Mapeamento de ações](/conceitos/entrada-do-jogador-e-mapeamento-de-acoes).
