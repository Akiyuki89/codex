> [!definicao]
>
> Na Unreal, cada componente com forma tem um **tipo** (o que ele é) e uma lista de **respostas** (o que faz ao encontrar cada tipo). São três: **Block** para, **Overlap** atravessa e avisa, **Ignore** atravessa em silêncio. Um **trace** é um raio invisível que usa as mesmas regras para responder "o que há na minha frente?".

> [!analogia] Porta de vidro, cortina de contas e luz do sol
>
> Na entrada da loja, a **porta de vidro** faz você parar. Na passagem para o estoque, a **cortina de contas** deixa passar, e o barulho avisa o dono. A **luz do sol** atravessa você, e nem um nem outro percebe. Três encontros, três respostas.

```animacao
porta-cortina-luz-cpp
```

## A regra do mais fraco

O robô responde "bloqueio" para a bateria. A bateria responde "sobreponho" para o robô. Quem ganha? A engine fica com **a resposta mais fraca das duas**. Para bloquear, os dois precisam querer. Em C++ comum:

```cpp resposta.cpp
#include <algorithm>
#include <map>
#include <print>
#include <string>

enum class Resposta { Ignora, Sobrepoe, Bloqueia };      // da mais fraca para a mais forte

struct Forma {
  std::string nome, tipo;
  std::map<std::string, Resposta> respostas;
  Resposta para(const std::string& t) const {
    const auto i = respostas.find(t);
    return i == respostas.end() ? Resposta::Bloqueia : i->second;
  }
};

void encontro(const Forma& a, const Forma& b) {
  const Resposta r = std::min(a.para(b.tipo), b.para(a.tipo));
  const char* texto[] = {"passa direto", "atravessa e avisa", "para"};
  std::println("{:<8} x {:<8} -> {}", a.nome, b.nome, texto[static_cast<int>(r)]);
}

int main() {
  using enum Resposta;
  const Forma robo{"robo", "Pawn", {{"Fantasma", Ignora}}};
  const Forma parede{"parede", "WorldStatic", {}};
  const Forma bateria{"bateria", "Item", {{"Pawn", Sobrepoe}}};
  const Forma fantasma{"fantasma", "Fantasma", {}};        // ele quer bloquear todo mundo

  encontro(robo, parede);
  encontro(robo, bateria);
  encontro(robo, fantasma);
  encontro(fantasma, parede);
}
```

```bash
g++ -std=c++23 -Wall -Wextra resposta.cpp -o resposta && ./resposta
```

```text saída
robo     x parede   -> para
robo     x bateria  -> atravessa e avisa
robo     x fantasma -> passa direto
fantasma x parede   -> para
```

O fantasma queria bloquear, e o robô o ignorou: passa direto. Quando a colisão "não funciona", abra os **dois** objetos.

## Saber que aconteceu

| Evento | Dispara quando | Precisa |
| --- | --- | --- |
| `OnComponentBeginOverlap` | Começou a sobrepor | **Generate Overlap Events** ligado nos dois |
| `OnComponentEndOverlap` | Saiu de cima | O mesmo |
| `OnComponentHit` | Bloqueou | Se for corpo com física, **Simulation Generates Hit Events** |

```cpp Bateria.cpp trecho
// no construtor
Area->SetCollisionProfileName(TEXT("OverlapAllDynamic"));
// no BeginPlay
Area->OnComponentBeginOverlap.AddDynamic(this, &ABateria::AoEncostar);

// UFUNCTION() no .h, com exatamente estes parâmetros
void ABateria::AoEncostar(UPrimitiveComponent* Minha, AActor* Quem,
                          UPrimitiveComponent* ParteDele, int32 Indice,
                          bool bVarredura, const FHitResult& Batida) {
  if (ARobo* Robo = Cast<ARobo>(Quem)) {
    Robo->SomarBateria();
    Destroy();
  }
}
```

Um **Collision Preset**, como `OverlapAllDynamic` ou `BlockAll`, é um conjunto de respostas com nome. Crie os da sua equipe em **Project Settings, Collision**. É melhor do que marcar quinze caixas em cada objeto. Os trechos com classes da engine são para o seu projeto.

## Lançar um raio

```cpp Robo.cpp trecho
AActor* ARobo::OQueEstouOlhando() const {
  const FVector Inicio = Camera->GetComponentLocation();
  const FVector Fim = Inicio + Camera->GetForwardVector() * 300.0f;   // 3 metros

  FCollisionQueryParams Opcoes;
  Opcoes.AddIgnoredActor(this);              // senão o raio bate no próprio robô

  FHitResult Batida;
  if (GetWorld()->LineTraceSingleByChannel(Batida, Inicio, Fim, ECC_Visibility, Opcoes)) {
    return Batida.GetActor();
  }
  return nullptr;
}
```

O `FHitResult` traz quem foi atingido, o ponto (`ImpactPoint`), a direção da superfície (`ImpactNormal`) e a distância.

| Quero | Função |
| --- | --- |
| O primeiro que bloqueia | `LineTraceSingleByChannel` |
| Tudo o que atravessa até o primeiro bloqueio | `LineTraceMultiByChannel` |
| Só certos tipos de objeto | `LineTraceSingleByObjectType` |
| Um raio grosso, em forma de esfera ou caixa | `SweepSingleByChannel` |
| Quem está dentro desta esfera agora | `OverlapMultiByChannel` |

Um raio fino passa entre os dedos da mão. Para golpes de espada e para "achar a bateria mais ou menos na frente", use o raio grosso.

## Canais seus

Há dois tipos de canal prontos para raios: **Visibility** e **Camera**. Em **Project Settings, Collision**, crie um **Trace Channel** chamado `Interacao`, com resposta padrão *Ignore*, e mude para *Block* nas coisas que podem ser usadas. O raio de interação deixa de bater em folhas e vidros.

No C++ ele aparece como `ECC_GameTraceChannel1`, um nome que não diz nada. Dê um apelido em um cabeçalho: `constexpr ECollisionChannel CanalInteracao = ECC_GameTraceChannel1;`. O número segue a ordem de criação, gravada no `DefaultEngine.ini`.

> [!atencao] Ver antes de adivinhar
>
> No console do jogo, `show collision` desenha as formas de colisão. E `DrawDebugLine` mostra o seu raio na tela. Metade dos defeitos aparece em segundos: a caixa estava no pé do modelo, o raio saía do umbigo, a malha não tinha forma nenhuma.
