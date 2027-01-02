> [!definicao]
>
> Este projeto é um jogo **pequeno e inteiro** na Unreal 5: o Faísca recolhe dez baterias na oficina, à noite, antes de o tempo acabar, e foge dos aspiradores. Cada peça já tem o seu artigo no módulo da Unreal. Aqui está a **ordem** de montar e a divisão que salva o projeto: regra de um lado, engine do outro.

> [!analogia] A receita na mala
>
> A cozinheira muda de restaurante e leva o caderno. O fogão novo é outro, as panelas também, e o bolo sai igual, porque a **receita** não fala da marca do forno. Se ela tivesse anotado "gire o botão azul duas vezes", a receita morreria com o fogão velho.

```animacao
receita-na-mala-cpp
```

O que tem tipo da Unreal nesta página é **trecho para o seu projeto**: não há Unreal na máquina em que o texto foi escrito. A parte em C++ comum foi compilada e rodada.

## A receita: regras sem engine

A Unreal 5 compila em C++20 por padrão, e por isso o arquivo evita novidades do C++23.

```cpp Partida.h
#pragma once
#include <algorithm>

namespace faisca {
enum class Estado { Jogando, Venceu, Perdeu };

class Partida {
  int meta, baterias = 0, vidas = 3;
  float tempo, protegido = 0;                                // segundos sem poder levar outro encontrão
  Estado estado = Estado::Jogando;
 public:
  Partida(int quantas, float segundos) : meta(quantas), tempo(segundos) {}

  void passar(float dt) {
    if (estado != Estado::Jogando) return;
    protegido = std::max(0.0f, protegido - dt);
    tempo = std::max(0.0f, tempo - dt);
    if (tempo == 0) estado = Estado::Perdeu;
  }
  void pegarBateria() {
    if (estado == Estado::Jogando && ++baterias == meta) estado = Estado::Venceu;
  }
  bool levarEncontrao() {                                    // devolve se machucou
    if (estado != Estado::Jogando || protegido > 0) return false;
    protegido = 1.5f;
    if (--vidas == 0) estado = Estado::Perdeu;
    return true;
  }
  Estado como() const { return estado; }
  int faltam() const { return meta - baterias; }
  int restamVidas() const { return vidas; }
  float resta() const { return tempo; }
};
}
```

```cpp teste.cpp
#include <cassert>
#include <iostream>
#include "Partida.h"
using namespace faisca;

int main() {
  Partida p(2, 60);
  assert(p.levarEncontrao() && !p.levarEncontrao());         // encostado no aspirador: machuca uma vez só
  p.passar(2);
  assert(p.levarEncontrao() && p.restamVidas() == 1);
  p.pegarBateria(), p.pegarBateria();
  assert(p.como() == Estado::Venceu && p.faltam() == 0);
  p.passar(100);
  assert(p.como() == Estado::Venceu);                        // ganhou: o relógio não tira a vitória
  Partida lenta(1, 10);
  for (int q = 0; q < 700; ++q) lenta.passar(1.0f / 60);
  assert(lenta.como() == Estado::Perdeu);
  std::cout << "regras certas\n";
}
```

O resultado:

```text saída
regras certas
```

Isso roda em um piscar de olhos, a cada mudança, sem abrir o editor. Copie `Partida.h` para `Source/Faisca/Private` e pronto: a engine compila junto.

## O fogão: as classes que traduzem

O [GameMode](/conceitos/gameplay-framework-gamemode-playercontroller-e-gamestate-na-unreal) guarda a partida, faz o tempo andar e espalha o resultado no `GameState`, de onde a tela lê.

```cpp FaiscaGameMode.h trecho
#pragma once
#include "CoreMinimal.h"
#include "GameFramework/GameModeBase.h"
#include "Partida.h"
#include "FaiscaGameMode.generated.h"

UCLASS()
class AFaiscaGameMode : public AGameModeBase {
  GENERATED_BODY()

public:
  AFaiscaGameMode() { PrimaryActorTick.bCanEverTick = true; }
  virtual void Tick(float DeltaSeconds) override;
  void BateriaRecolhida();

private:
  faisca::Partida Partida{10, 120.0f};                       // C++ comum, sem UPROPERTY: não é objeto da engine
};
```

```cpp FaiscaGameMode.cpp trecho
void AFaiscaGameMode::BateriaRecolhida() { Partida.pegarBateria(); }

void AFaiscaGameMode::Tick(float DeltaSeconds) {
  Super::Tick(DeltaSeconds);
  Partida.passar(DeltaSeconds);
  if (AFaiscaGameState* Placar = GetGameState<AFaiscaGameState>()) {
    Placar->Faltam = Partida.faltam();                       // propriedades replicadas: a tela lê daqui
    Placar->Resta = Partida.resta();
  }
}
```

```cpp Bateria.cpp trecho
void ABateria::AoEncostar(UPrimitiveComponent* Area, AActor* Outro, UPrimitiveComponent* OutraPeca,
                          int32 Indice, bool bVarredura, const FHitResult& Batida) {
  if (!Cast<ARobo>(Outro)) return;                           // só o Faísca recolhe
  if (AFaiscaGameMode* Juiz = GetWorld()->GetAuthGameMode<AFaiscaGameMode>()) {
    Juiz->BateriaRecolhida();
    Destroy();
  }
}
```

Repare no que **não** está ali: quantas faltam, se ganhou, quanto tempo sobra. A bateria só avisa.

## A ordem de montar

| Passo | Fica pronto quando | Artigo |
| --- | --- | --- |
| 1. Projeto vazio no Git, com LFS | Outra pessoa baixa e abre | [Criar o projeto](/conceitos/instalar-e-criar-um-projeto-na-unreal), [LFS](/conceitos/git-lfs-e-arquivos-grandes) |
| 2. Sala de caixas cinza, robô que anda | Dá gosto andar | [Character](/conceitos/movimento-com-o-character-na-unreal), [entrada](/conceitos/enhanced-input-na-unreal) |
| 3. Baterias e regras | Dá para ganhar | [Actors](/conceitos/actors-components-e-pawns-na-unreal), [colisão](/conceitos/colisao-canais-e-traces-na-unreal) |
| 4. Aspirador que vê e persegue | Dá para perder | [Behavior Trees](/conceitos/behavior-trees-na-unreal) |
| 5. Placar, início e fim | Alguém joga sem você explicar | [UMG](/conceitos/umg-e-interface-na-unreal) |
| 6. Modelos, luz, som, faíscas | A foto convida | [Materiais e Niagara](/conceitos/materiais-e-niagara-na-unreal) |
| 7. Pacote | Roda em outro computador | [Empacotar](/conceitos/empacotar-o-jogo-na-unreal) |

Arte só no passo 6. Antes disso, cada sala vai mudar de tamanho três vezes. E faça um pacote de teste já no passo 3: erro de empacotamento descoberto cedo é pequeno.

## C++ ou Blueprint?

```ramos
Onde mora esta coisa?
Regra do jogo -> C++ comum, com teste
Classe-mãe, rede, conta pesada -> C++ da Unreal
Qual modelo, que cor, quantos pontos -> Blueprint filho, com UPROPERTY
Efeito de uma vez: porta que treme -> Blueprint
```

> [!nao] E a Unreal 6?
>
> A Epic anunciou que a 6 não terá Blueprints, Actors nem as classes de jogo em C++: as regras passam para a linguagem Verse. A Unreal 5 segue com os dois. Um jogo como este se faz na 5, e a divisão ajuda de qualquer forma: a receita muda de fogão. O que se sabe está em [O C++ da Unreal é diferente](/conceitos/o-cpp-da-unreal-e-diferente).

> [!atencao] O projeto grande demais
>
> Mundo aberto, rede e inventário no primeiro jogo terminam em pasta abandonada. Este tem uma sala, um inimigo e dez baterias. Pronto, ele vale mais do que um começo enorme. Se sobrar vontade, faça a **segunda sala**.
