> [!definicao]
>
> **UCLASS**, **UPROPERTY** e **UFUNCTION** são etiquetas escritas antes de uma classe, de uma variável e de uma função. Entre parênteses vão os **especificadores**: palavras que dizem o que o editor, os Blueprints e a rede podem fazer com aquilo.

> [!analogia] As placas do museu de ciências
>
> Ao lado de cada peça há uma placa. **"Pode mexer"**, no globo de luz. **"Só olhar"**, no esqueleto. **"Só funcionários"**, na porta do laboratório. A peça é a mesma com ou sem placa. O que muda é o que o visitante tem permissão de fazer.

```animacao
placas-do-museu-cpp
```

## Uma classe completa

```cpp Aspirador.h trecho
#pragma once
#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "Aspirador.generated.h"

UENUM(BlueprintType)
enum class EHumor : uint8 { Calmo, Irritado };

UCLASS(Blueprintable)
class FAISCA_API AAspirador : public AActor {
  GENERATED_BODY()

public:
  UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Aspirador",
            meta = (ClampMin = "0", ClampMax = "1200", Units = "cm/s"))
  float Velocidade = 300.0f;

  UPROPERTY(EditDefaultsOnly, Category = "Aspirador")
  TSubclassOf<AActor> OQueLarga;

  UFUNCTION(BlueprintCallable, Category = "Aspirador")
  void Irritar(float Segundos);

  UFUNCTION(BlueprintPure, Category = "Aspirador")
  bool EstaIrritado() const { return Humor == EHumor::Irritado; }

protected:
  UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Aspirador")
  EHumor Humor = EHumor::Calmo;

private:
  UPROPERTY()
  TObjectPtr<AActor> Alvo;               // sem opções: a etiqueta é para o coletor de lixo
};
```

É um trecho para compilar no seu projeto. Ao abrir um Blueprint feito a partir dele, o painel **Details** mostra a seção "Aspirador" com os campos na ordem acima.

## Quem pode mudar no editor

Duas perguntas formam o nome: **mudar ou só ver?** e **no modelo ou em cada cópia?**

| | No modelo e na fase | Só no modelo | Só na cópia da fase |
| --- | --- | --- | --- |
| Mudar | `EditAnywhere` | `EditDefaultsOnly` | `EditInstanceOnly` |
| Só ver | `VisibleAnywhere` | `VisibleDefaultsOnly` | `VisibleInstanceOnly` |

O *modelo* é a classe ou o Blueprint. A *cópia* é cada aspirador colocado na fase. Velocidade costuma ser do modelo. "Qual porta este botão abre" é de cada cópia.

Para um componente, use `VisibleAnywhere`. Parece que ele ficaria travado, mas o que não pode ser trocado é o **ponteiro**: as opções de dentro do componente continuam editáveis.

## Quem pode mexer pelo Blueprint

| Especificador | O Blueprint pode |
| --- | --- |
| `BlueprintReadOnly` | Ler a variável |
| `BlueprintReadWrite` | Ler e mudar |
| `BlueprintCallable` | Chamar a função, com fio de execução |
| `BlueprintPure` | Chamar sem fio, quando ela só responde algo |
| `BlueprintImplementableEvent` | Escrever a função; o C++ só a chama |
| `BlueprintNativeEvent` | Trocar a função; o C++ tem uma versão de reserva |

Variável `private` com acesso pelo Blueprint pede mais uma palavra: `meta = (AllowPrivateAccess = "true")`. Como combinar os dois lados está em [C++ e Blueprints juntos](/conceitos/cpp-e-blueprints-juntos).

## Outras etiquetas que você vai ver

| Onde | Palavra | Efeito |
| --- | --- | --- |
| `UPROPERTY` | `Transient` | Não grava em arquivo |
| `UPROPERTY` | `SaveGame` | Marca o campo para quem grava o progresso |
| `UPROPERTY` | `Replicated` | Vai do servidor para os jogadores |
| `UPROPERTY` | `Config` | O valor vem do arquivo `.ini` |
| `UFUNCTION` | `Exec` | Pode ser digitada no console, em algumas classes |
| `UFUNCTION` | `CallInEditor` | Vira um botão no painel Details |
| `meta` | `ClampMin`, `ClampMax` | Limita o número digitado no editor |
| `meta` | `ToolTip` | O texto que aparece ao parar o mouse |

Os limites do `meta` valem para quem digita no painel. Uma conta no código passa por cima deles: se 1200 é o teto de verdade, limite também no C++, com `FMath::Clamp`.

## Uma struct para dados juntos

```cpp Medidas.h trecho
USTRUCT(BlueprintType)
struct FMedidas {
  GENERATED_BODY()

  UPROPERTY(EditAnywhere, BlueprintReadWrite)
  float Altura = 40.0f;

  UPROPERTY(EditAnywhere, BlueprintReadWrite)
  float Largura = 35.0f;
};
```

Uma `USTRUCT` é um valor: copia-se inteira e não passa pelo coletor de lixo. Pode ter funções comuns, mas não `UFUNCTION`.

> [!atencao] Etiqueta demais
>
> `EditAnywhere, BlueprintReadWrite` em tudo parece prático no começo. Meses depois ninguém sabe quem mudou a vida do robô: foram oito Blueprints. Comece pelo acesso mais fechado, `VisibleAnywhere` ou `EditDefaultsOnly` com `BlueprintReadOnly`, e abra quando alguém precisar.
