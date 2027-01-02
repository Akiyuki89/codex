> [!definicao]
>
> **Material** é a receita da aparência de uma superfície: cor, brilho, aspereza, transparência. **Niagara** é o sistema de efeitos da Unreal: fumaça, faíscas, chuva. Os dois são feitos no editor, em gráficos. O C++ muda **parâmetros** neles: "fique mais vermelho", "solte o dobro de faíscas".

> [!analogia] A vela de faísca do bolo
>
> A confeiteira tem **uma receita de cobertura**. Para a festa de hoje, mais corante azul; para a de amanhã, menos açúcar. A receita não muda, mudam as medidas. Na hora do parabéns, alguém acende a **vela de faísca**. Ela dispara, brilha por uns segundos e acaba sozinha.

```animacao
vela-de-faisca-cpp
```

## Três níveis de material

| | O que é | Quem muda | Custo de criar |
| --- | --- | --- | --- |
| **Material** | O gráfico, com cálculos | O artista, no editor | Gera shaders novos: demora a compilar |
| **Material Instance** | Os mesmos cálculos, outros valores | O artista, no editor | Leve |
| **Material Instance Dynamic** | Uma instância criada com o jogo rodando | O seu C++ | Leve |

Uma boa casa tem poucos materiais e muitas instâncias: `M_Metal`, e dele `MI_Metal_Ferrugem`, `MI_Metal_Novo`. Cada gráfico diferente vira [shaders](/conceitos/vertex-e-fragment-shaders) diferentes, e é isso que aparece como "Compiling Shaders" no canto do editor.

Para um valor ser mudado, ele precisa ser um **parâmetro** no gráfico, com nome. Um número solto fica preso.

## Mudar a cor pelo C++

```cpp Aspirador.cpp trecho
#include "Materials/MaterialInstanceDynamic.h"

void AAspirador::BeginPlay() {
  Super::BeginPlay();
  Pele = Malha->CreateDynamicMaterialInstance(/*material de índice*/ 0);   // UPROPERTY
}

void AAspirador::Irritar() {
  if (!Pele) return;
  Pele->SetVectorParameterValue(TEXT("Cor"), FLinearColor(1.0f, 0.1f, 0.05f));
  Pele->SetScalarParameterValue(TEXT("Brilho"), 4.0f);
}
```

Os textos `"Cor"` e `"Brilho"` têm de ser iguais aos do gráfico. Errou uma letra, **nada acontece e nada avisa**. Por isso muita gente guarda esses nomes em `FName` constantes, em um lugar só. O trecho é para o seu projeto.

Crie a instância uma vez e mude o valor quantas vezes quiser. Criar uma nova a cada quadro enche a memória até a próxima coleta.

Quando mil caixas precisam de uma cor levemente diferente, a instância dinâmica quebra o desenho em grupo. Para isso existe o **Custom Primitive Data**, uns números que viajam com cada objeto e o material lê.

## Soltar um efeito

```cpp Bateria.cpp trecho
#include "NiagaraFunctionLibrary.h"
#include "NiagaraComponent.h"

void ABateria::Explodir(float Carga) {
  UNiagaraComponent* Efeito = UNiagaraFunctionLibrary::SpawnSystemAtLocation(
      this, Faiscas, GetActorLocation());           // Faiscas: TObjectPtr<UNiagaraSystem>
  if (Efeito) {
    Efeito->SetVariableFloat(TEXT("User.Intensidade"), Carga / 25.0f);
  }
  Destroy();
}
```

`Niagara` entra no [Build.cs](/conceitos/modulos-target-e-build-cs-na-unreal). O efeito se destrói quando acaba, porque esse é o padrão da função. Para um que segue o objeto, como a fumaça do motor, use `SpawnSystemAttached`.

## Como um efeito é montado

```arvore
NS_Faiscas/ (o sistema: o que o código solta)
├── Faiscas/ (emissor 1)
│   ├── Spawn (quantas e quando)
│   ├── Update (gravidade, cor ao longo da vida)
│   └── Render (um risco, uma imagem, uma malha)
└── Fumaca/ (emissor 2)
```

Os parâmetros do grupo **User** são a porta de entrada do código. A lógica é a do [sistema de partículas](/conceitos/sistema-de-particulas-em-jogos) que você já viu: nascer, mover, morrer.

Cada emissor roda na CPU ou na GPU:

| | CPU | GPU |
| --- | --- | --- |
| Quantidade | Centenas, poucos milhares | Dezenas de milhares |
| Conversa com o jogo | Pode avisar colisões e ler dados | Limitada |
| Precisa de limites fixos | Não, calcula sozinho | Sim: defina os *Fixed Bounds* |

Se um efeito na GPU some quando você vira um pouco a câmera, os limites dele estão pequenos demais. A engine acha que ele está fora da tela.

## O que mais pesa

Nem sempre é a quantidade. Fumaça grande e transparente, com muitas camadas uma sobre a outra, faz a placa pintar **o mesmo ponto** dezenas de vezes. Veja com **Quad Overdraw**, em *Optimization Viewmodes*. Menos partículas, maiores e com imagem melhor, costumam ficar mais bonitas e mais baratas.

> [!atencao] Efeito que decide a regra
>
> Não conte acertos por partícula. Efeito pode ser reduzido nas opções gráficas, cortado por distância ou nem existir no servidor. O dano da explosão é uma [consulta de colisão](/conceitos/colisao-canais-e-traces-na-unreal) em esfera. A faísca só mostra o que já foi decidido.
