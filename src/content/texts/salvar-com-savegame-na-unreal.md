> [!definicao]
>
> **USaveGame** é a classe da Unreal para guardar progresso. Você deriva dela, acrescenta os campos que quer lembrar e pede à engine para gravar em um **slot**, que é um arquivo com nome. Para carregar, recebe o mesmo objeto preenchido.

> [!analogia] O quebra-cabeça e a mesa do jantar
>
> O quebra-cabeça está na mesa, e o jantar vai sair. Ninguém guarda **a mesa**. Você tira uma foto, anota "faltam as peças do céu" e põe tudo na caixa. Amanhã, olha a foto e remonta. Se alguém comprou uma mesa diferente, a anotação continua servindo.

```animacao
quebra-cabeca-e-jantar-cpp
```

## O que vai na caixa

```cpp ProgressoSave.h trecho
#pragma once
#include "CoreMinimal.h"
#include "GameFramework/SaveGame.h"
#include "ProgressoSave.generated.h"

UCLASS()
class FAISCA_API UProgressoSave : public USaveGame {
  GENERATED_BODY()

public:
  UPROPERTY() int32 Versao = 1;
  UPROPERTY() FName Fase = TEXT("Cozinha");
  UPROPERTY() FVector Posicao = FVector::ZeroVector;
  UPROPERTY() int32 Baterias = 0;
  UPROPERTY() TSet<FName> JaRecolhidas;       // nomes, e não ponteiros
};
```

Só entra o que tem `UPROPERTY`. Os valores ao lado são os de quem nunca salvou.

Por que nomes? Um ponteiro é um endereço de memória, e a memória de amanhã será outra. A bateria da prateleira precisa de uma identidade que não mude: um `FName` único, preenchido na fase. Ao abrir, cada bateria pergunta "já fui recolhida?" e, se sim, some.

## Gravar e carregar

```cpp ProgressoSubsystem.cpp trecho
#include "Kismet/GameplayStatics.h"

static const TCHAR* NomeDoSlot = TEXT("Faisca_1");

void UProgressoSubsystem::Salvar() {
  if (!Atual) Atual = Cast<UProgressoSave>(
      UGameplayStatics::CreateSaveGameObject(UProgressoSave::StaticClass()));
  PreencherComOJogo(Atual);

  FAsyncSaveGameToSlotDelegate Pronto;
  Pronto.BindUObject(this, &UProgressoSubsystem::AoSalvar);
  UGameplayStatics::AsyncSaveGameToSlot(Atual, NomeDoSlot, /*usuario*/ 0, Pronto);
}

void UProgressoSubsystem::AoSalvar(const FString& Slot, const int32 Usuario, bool bDeuCerto) {
  if (!bDeuCerto) AvisarQueNaoSalvou.Broadcast();
}

void UProgressoSubsystem::Carregar() {
  if (UGameplayStatics::DoesSaveGameExist(NomeDoSlot, 0)) {
    Atual = Cast<UProgressoSave>(UGameplayStatics::LoadGameFromSlot(NomeDoSlot, 0));
  }
  if (!Atual) ComecarJogoNovo();              // não existe, ou não deu para ler
}
```

O trecho é para o seu projeto. `Atual` é uma `UPROPERTY`, senão o [coletor](/conceitos/coletor-de-lixo-e-ponteiros-da-unreal) leva o progresso embora. Um [GameInstanceSubsystem](/conceitos/subsystems-na-unreal) é um bom dono: atravessa as fases.

| Função | Trava o jogo? | Use em |
| --- | --- | --- |
| `SaveGameToSlot` | Sim, até gravar | Arquivo pequeno, ou jogo já parado |
| `AsyncSaveGameToSlot` | Não na gravação | Ponto de controle durante o jogo |
| `LoadGameFromSlot` | Sim | Atrás de uma tela de carregamento |
| `AsyncLoadGameFromSlot` | Não | Arquivos grandes |

Durante o desenvolvimento, os arquivos `.sav` ficam em `Saved/SaveGames`, na pasta do projeto. Apagar o `.sav` é o jeito de testar o primeiro acesso de um jogador novo.

## Quando a classe muda

Na versão seguinte do jogo, você acrescenta `Moedas`. Quem tinha um save antigo recebe o valor padrão, porque a engine procura os campos **pelo nome**. Campo removido é ignorado. Três mudanças, porém, pedem cuidado:

| Mudança | O que acontece |
| --- | --- |
| Renomear um campo | O valor antigo se perde |
| Mudar o sentido: de segundos para minutos | O número é lido, e está errado |
| Renomear a classe ou o módulo | A engine não acha a classe e o carregamento falha |

Para o segundo caso serve a `Versao`:

```cpp ProgressoSubsystem.cpp trecho
if (Atual->Versao < 2) {
  Atual->TempoDeJogo /= 60.0f;      // antes era em segundos
  Atual->Versao = 2;
}
```

Guarde um `.sav` de cada versão lançada e carregue todos antes de publicar. Mais sobre isso em [Versões de arquivos de save](/conceitos/versoes-do-arquivo-de-save).

## O estado de muitos objetos

Com duzentas caixas espalhadas, criar um campo para cada uma não funciona. Guarde uma lista de structs: o nome da caixa, a posição e o estado. Cada objeto que quer ser salvo implementa uma interface com duas funções, *escrever* e *ler*. Os campos marcados com `SaveGame` na `UPROPERTY` podem ser gravados de uma vez, por quem escreve um serializador que só olha para eles. É o passo seguinte, quando a lista à mão cansar.

> [!atencao] Salvar na hora errada
>
> Gravar com o robô caindo no buraco cria um progresso em que ele nasce morrendo, para sempre. Salve em pontos seguros, com os pés no chão, e guarde também o arquivo **anterior** em outro slot. Os cuidados com queda de energia no meio estão em [Salvar sem corromper](/conceitos/salvar-sem-corromper-em-jogos).
