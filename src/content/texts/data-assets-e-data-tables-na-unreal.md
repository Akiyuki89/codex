> [!definicao]
>
> **Data Asset** é um arquivo que guarda os dados de **uma coisa**: a ficha de um aspirador. **Data Table** é um arquivo em forma de **planilha**, com uma linha por coisa e colunas iguais. Os dois tiram os números do C++, para mudar sem recompilar.

> [!analogia] O viveiro de plantas
>
> Cada vaso tem uma **ficha** espetada na terra: foto, quanta água, quanto sol, cuidado especial. No escritório há uma **tabela de preços**, com trezentas linhas e três colunas. A ficha é boa para conhecer uma planta. A tabela é boa para aumentar tudo em dez por cento na segunda-feira.

```animacao
viveiro-de-plantas-cpp
```

## Qual escolher

| | Data Asset | Data Table |
| --- | --- | --- |
| Forma | Um arquivo por item | Um arquivo com todas as linhas |
| Bom para | Itens ricos, com listas e imagens | Muitos itens parecidos, só números e nomes |
| Editar em planilha | Não | Sim, por CSV |
| Duas pessoas ao mesmo tempo | Cada uma no seu arquivo | Disputam o mesmo arquivo |
| Apontar de outro lugar | Arrasta o arquivo | Guarda a tabela e o nome da linha |

```ramos
O que você vai guardar?
Dez inimigos, cada um com modelo, sons e golpes -> Data Asset
Cinquenta níveis com experiência e vida -> Data Table
Falas do jogo inteiro -> Data Table ou String Table
```

## Uma ficha por inimigo

```cpp FichaDeAspirador.h trecho
#pragma once
#include "CoreMinimal.h"
#include "Engine/DataAsset.h"
#include "FichaDeAspirador.generated.h"

UCLASS(BlueprintType)
class FAISCA_API UFichaDeAspirador : public UPrimaryDataAsset {
  GENERATED_BODY()

public:
  UPROPERTY(EditDefaultsOnly, BlueprintReadOnly) FText Nome;
  UPROPERTY(EditDefaultsOnly, BlueprintReadOnly) float Velocidade = 300.0f;
  UPROPERTY(EditDefaultsOnly, BlueprintReadOnly) float Visao = 800.0f;
  UPROPERTY(EditDefaultsOnly, BlueprintReadOnly) TSoftObjectPtr<USkeletalMesh> Malha;
};
```

Compile e, no editor, peça no *Content Browser*: **Miscellaneous, Data Asset**, e escolha a classe. Cada arquivo criado, como `DA_Turbo` e `DA_Calmo`, é uma ficha. O aspirador ganha uma variável do tipo `TObjectPtr<UFichaDeAspirador>` e lê dali.

Uma classe C++, um Blueprint, e um novo inimigo vira um arquivo novo. Antes, seria um Blueprint copiado para cada um.

Por que `UPrimaryDataAsset` e não `UDataAsset`? O *primário* tem um identificador que o **Asset Manager** da engine conhece. Com ele você pede "todas as fichas de aspirador" e carrega por partes. Para dados pequenos, ligados direto a quem usa, o `UDataAsset` serve.

## Uma tabela de níveis

A linha é uma struct que deriva de `FTableRowBase`:

```cpp LinhaDeNivel.h trecho
USTRUCT(BlueprintType)
struct FLinhaDeNivel : public FTableRowBase {
  GENERATED_BODY()

  UPROPERTY(EditAnywhere, BlueprintReadOnly) int32 Experiencia = 0;
  UPROPERTY(EditAnywhere, BlueprintReadOnly) int32 VidaExtra = 0;
};
```

A planilha é exportada em CSV. A primeira coluna se chama `Name` e vira a chave:

```text niveis.csv
Name,Experiencia,VidaExtra
1,0,0
2,100,10
3,250,15
```

Arraste o arquivo para o *Content Browser* e escolha `LinhaDeNivel` como tipo da linha. Mudou a planilha? Botão direito, **Reimport**.

Para ler:

```cpp Robo.cpp trecho
// no .h: UPROPERTY(EditDefaultsOnly) FDataTableRowHandle NivelAtual;

if (const FLinhaDeNivel* Linha = NivelAtual.GetRow<FLinhaDeNivel>(TEXT("Robo"))) {
  VidaMaxima += Linha->VidaExtra;
}
```

O `FDataTableRowHandle` mostra no editor duas caixas, a tabela e a linha, o que evita erro de digitação. Quem tem só a tabela usa `Tabela->FindRow<FLinhaDeNivel>(TEXT("2"), TEXT("Robo"))`. O último texto aparece no aviso quando a linha não existe, para você saber quem pediu. Os trechos são para o seu projeto.

## Os dados são a receita, não o prato

O arquivo é **um só**, dividido por todos. Se dez aspiradores apontam para `DA_Turbo`, existe uma ficha na memória. Isso é bom, e traz uma regra: **não escreva nela durante o jogo**. A velocidade máxima fica na ficha. A velocidade de agora, com a bateria fraca, fica no aspirador.

```cpp Aspirador.cpp trecho
VelocidadeAtual = Ficha->Velocidade * (bBateriaFraca ? 0.5f : 1.0f);   // certo
// Ficha->Velocidade *= 0.5f;   muda TODOS os aspiradores, e pode ficar gravado no editor
```

> [!atencao] A tabela que carrega o jogo inteiro
>
> Uma coluna do tipo `TObjectPtr<USkeletalMesh>` em uma tabela de trezentos inimigos carrega os trezentos modelos **ao abrir a tabela**. Use `TSoftObjectPtr` nas colunas de arquivo, como explicado em [referências fortes e fracas](/conceitos/carregar-assets-referencias-fortes-e-fracas-na-unreal). Vale também para Data Asset.
