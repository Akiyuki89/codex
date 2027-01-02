> [!definicao]
>
> Um **módulo** é um pacote de código com nome e fronteira. A Unreal inteira é feita deles: `Engine`, `UMG`, `Niagara`. O arquivo **Build.cs** diz de quais módulos o seu precisa. O **Target.cs** diz que programa montar com eles. Quem lê os dois é a **UnrealBuildTool**, a ferramenta de montagem da engine.

> [!analogia] Os boxes do mercado municipal
>
> Cada box tem uma placa com **os fornecedores dele**: o da pastelaria compra do box da farinha e do box do óleo. O que está no balcão qualquer um vê. O que está no fundo é só da casa. Se a pastelaria esquecer o óleo na placa, ninguém entrega, e o pastel não sai.

```animacao
boxes-do-mercado-cpp
```

## O Build.cs

Ele é escrito em C#, com poucas linhas que você realmente muda:

```csharp Faisca.Build.cs trecho
using UnrealBuildTool;

public class Faisca : ModuleRules {
  public Faisca(ReadOnlyTargetRules Target) : base(Target) {
    PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;

    PublicDependencyModuleNames.AddRange(new string[] {
      "Core", "CoreUObject", "Engine", "EnhancedInput"
    });
    PrivateDependencyModuleNames.AddRange(new string[] {
      "UMG", "Niagara"
    });
  }
}
```

Qual lista usar? Pergunte onde a classe do outro módulo aparece:

```ramos
Onde eu uso a classe do outro módulo?
Em um .h da minha pasta Public -> Lista pública
Só em arquivos .cpp -> Lista privada
Não uso mais -> Tire das duas
```

A privada é melhor sempre que der: quem depende de você não herda a dependência, e a compilação fica menor. É a mesma ideia do `PUBLIC` e `PRIVATE` do [CMake](/conceitos/cmake-moderno-targets-e-propriedades).

## O erro que ela conserta

Você inclui `Blueprint/UserWidget.h`, o editor de código para de reclamar, e a montagem termina com **unresolved external symbol**. O compilador viu a declaração. O [linker](/conceitos/a-regra-de-uma-definicao-odr-e-o-linker-em-cpp) não achou o código pronto, porque `UMG` não está na lista.

Os que mais faltam:

| Se você usa | Acrescente |
| --- | --- |
| `UUserWidget` e outras peças de tela | `UMG`, e às vezes `Slate` e `SlateCore` |
| `UEnhancedInputComponent` | `EnhancedInput` |
| `UNiagaraComponent` | `Niagara` |
| `AAIController`, Behavior Tree | `AIModule` |
| `FGameplayTag` | `GameplayTags` |

Para qualquer outra classe, abra a página dela na referência da Epic: o nome do módulo está no alto. Depois de mexer no `Build.cs`, feche o editor e compile pelo Visual Studio.

## O Target.cs

Um projeto novo traz dois. Eles dizem o **que** montar:

```csharp Faisca.Target.cs trecho
using UnrealBuildTool;

public class FaiscaTarget : TargetRules {
  public FaiscaTarget(TargetInfo Target) : base(Target) {
    Type = TargetType.Game;
    DefaultBuildSettings = BuildSettingsVersion.Latest;
    IncludeOrderVersion = EngineIncludeOrderVersion.Latest;
    ExtraModuleNames.Add("Faisca");
  }
}
```

| `TargetType` | Produz |
| --- | --- |
| `Game` | O jogo, que precisa do conteúdo já preparado |
| `Editor` | O editor com o seu código dentro |
| `Client` | O jogo sem a parte de servidor |
| `Server` | O servidor dedicado, sem a parte de cliente |

`Client` e `Server` pedem a engine compilada a partir do código, que a Epic oferece no GitHub. A instalada pelo launcher não monta esses dois.

O nome da classe é o do arquivo mais a palavra `Target`. Ao atualizar a engine, `Latest` liga as regras novas de uma vez, e pode trazer erros de montagem. Quem prefere ir aos poucos fixa uma versão no lugar.

## Um segundo módulo

Um módulo resolve um jogo pequeno. Quando a parte de inventário ficar grande e servir a outro projeto, separe. São quatro passos:

**Criar o módulo Inventario**

```fluxo
Pasta Source/Inventario | Com Public, Private e um Inventario.Build.cs
Private/InventarioModule.cpp | Uma linha: IMPLEMENT_MODULE(FDefaultModuleImpl, Inventario)
Faisca.uproject | Uma entrada na lista Modules, com Type igual a Runtime
Faisca.Build.cs | "Inventario" na lista de dependências
```

Para uma classe ser vista de fora, ela precisa de uma marca com o nome do módulo em maiúsculas: `class INVENTARIO_API UMochila`. A engine cria essa palavra para cada módulo. Sem ela, o outro módulo enxerga o cabeçalho e cai no mesmo erro de linker.

Estes arquivos são lidos pela UnrealBuildTool: teste na sua máquina, com um projeto aberto.

> [!atencao] O círculo de boxes
>
> Se `Faisca` depende de `Inventario`, e `Inventario` inclui algo de `Faisca`, um espera pelo outro. O conserto é o de sempre: o módulo de baixo não conhece o de cima. Quando ele precisa avisar algo, usa um [evento](/conceitos/delegates-e-eventos-na-unreal).
