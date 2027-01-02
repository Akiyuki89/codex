> [!definicao]
>
> Um **subsystem** é uma classe gerente que a Unreal **cria, entrega e encerra sozinha**. Você deriva da classe certa, e passa a existir exatamente um por dono. Serve para o que não pertence a nenhum Actor: missões, conquistas, música, lista de inimigos vivos.

> [!analogia] Os serviços do condomínio
>
> Ninguém contrata um porteiro para cada apartamento, nem o guarda no bolso. **Portaria** existe enquanto o prédio existir. A **equipe do salão** existe enquanto durar a festa. A **vaga da garagem** é de cada morador. Você se muda para lá e os serviços já estão funcionando.

```animacao
servicos-do-condominio-cpp
```

## O problema

Onde mora o sistema de missões? No robô, ele some quando o robô morre. No `GameMode`, some quando a fase troca. Um `static` global sobrevive a tudo, inclusive entre dois testes no editor, e traz a sujeira do teste anterior.

Pôr na `GameInstance` resolve o tempo de vida. Mas depois vêm as conquistas, a música e as estatísticas, e a classe vira a gaveta da bagunça. O subsystem dá uma gaveta para cada assunto.

## Escolher o dono

| Deriva de | Um por | Vive | Exemplo |
| --- | --- | --- | --- |
| `UGameInstanceSubsystem` | Jogo aberto | Do início ao fim, atravessa fases | Missões, progresso |
| `UWorldSubsystem` | Mundo | Enquanto a fase existir | Inimigos vivos, clima |
| `ULocalPlayerSubsystem` | Pessoa nesta máquina | Enquanto ela jogar | Opções de controle |
| `UEngineSubsystem` | Engine | Do carregamento ao encerramento | Ferramenta de depuração |
| `UEditorSubsystem` | Editor | Enquanto o editor estiver aberto | Automação de arquivos |

Um `UWorldSubsystem` que precise agir a cada quadro deriva de `UTickableWorldSubsystem`.

```ramos
O dado deve sobreviver à troca de fase?
Sim, e é do jogo -> UGameInstanceSubsystem
Sim, e é de uma das pessoas na tela dividida -> ULocalPlayerSubsystem
Não -> UWorldSubsystem
```

## Escrever um

```cpp MissoesSubsystem.h trecho
#pragma once
#include "CoreMinimal.h"
#include "Subsystems/GameInstanceSubsystem.h"
#include "MissoesSubsystem.generated.h"

DECLARE_DYNAMIC_MULTICAST_DELEGATE_OneParam(FAoCumprirMissao, FName, Missao);

UCLASS()
class FAISCA_API UMissoesSubsystem : public UGameInstanceSubsystem {
  GENERATED_BODY()

public:
  virtual void Initialize(FSubsystemCollectionBase& Collection) override;
  virtual void Deinitialize() override;

  UFUNCTION(BlueprintCallable, Category = "Missões")
  void Cumprir(FName Missao);

  UFUNCTION(BlueprintPure, Category = "Missões")
  bool FoiCumprida(FName Missao) const { return Cumpridas.Contains(Missao); }

  UPROPERTY(BlueprintAssignable, Category = "Missões")
  FAoCumprirMissao AoCumprir;

private:
  UPROPERTY()
  TSet<FName> Cumpridas;
};
```

```cpp MissoesSubsystem.cpp trecho
void UMissoesSubsystem::Initialize(FSubsystemCollectionBase& Collection) {
  Super::Initialize(Collection);
  // Se este gerente usa outro, peça para ele ligar antes:
  // Collection.InitializeDependency<UProgressoSubsystem>();
}

void UMissoesSubsystem::Deinitialize() {
  Cumpridas.Empty();
  Super::Deinitialize();
}

void UMissoesSubsystem::Cumprir(FName Missao) {
  bool bJaEstava = false;
  Cumpridas.Add(Missao, &bJaEstava);
  if (!bJaEstava) AoCumprir.Broadcast(Missao);
}
```

Não há linha de registro. Compilou, existe: a engine procura as classes que derivam dos tipos da tabela e cria uma de cada. O trecho é para conferir no seu projeto.

## Usar

```cpp Porta.cpp trecho
if (const UGameInstance* Jogo = GetGameInstance()) {
  if (UMissoesSubsystem* Missoes = Jogo->GetSubsystem<UMissoesSubsystem>()) {
    Missoes->Cumprir(TEXT("AbrirPorta"));
  }
}
```

No Blueprint, clique no gráfico com o botão direito e digite o nome da classe: a engine já oferece a caixa pronta.

Para um do mundo, a chamada é `GetWorld()->GetSubsystem<UInimigosSubsystem>()`.

## É um singleton?

Quase: há um só, e alcança-se de qualquer lugar. A diferença para o [singleton](/conceitos/service-locator-e-singleton-cuidado-em-cpp) escrito à mão é o dono. Ele nasce e morre com alguém conhecido, então cada teste no editor começa limpo. Com dois jogadores simulados, cada um tem o seu.

O outro defeito do singleton continua: uma dependência que não aparece na assinatura da função. Se metade do jogo chama `Missoes->Cumprir`, prefira que as peças **avisem** o que aconteceu, e que o gerente escute.

> [!atencao] Não serve para dado compartilhado em rede
>
> Cada máquina cria os próprios subsystems, e nada neles é enviado. O jogador muda a missão no dele, e o servidor continua com a antiga. Em jogo de várias pessoas, o dado que todos precisam ver mora no [GameState](/conceitos/gameplay-framework-gamemode-playercontroller-e-gamestate-na-unreal). O subsystem pode ajudar a consultá-lo.
