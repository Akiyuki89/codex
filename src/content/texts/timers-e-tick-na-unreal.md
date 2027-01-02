> [!definicao]
>
> **Tick** é a função que a engine chama em um objeto **a cada quadro**. **Timer** é um pedido: "chame esta função daqui a dois segundos" ou "a cada meio segundo". O primeiro serve para o que se mexe sem parar. O segundo, para o que tem hora.

> [!analogia] O mingau e o bolo
>
> O **mingau** pede colher o tempo todo: parou de mexer, empelotou. O **bolo** pede um relógio: quarenta minutos, e até lá você vai estender a roupa. Quem fica em pé na frente do forno abrindo a porta a cada instante não assa mais rápido. Só perde a tarde.

```animacao
mingau-e-bolo-cpp
```

## Mexer a cada quadro

```cpp Bateria.cpp trecho
ABateria::ABateria() {
  PrimaryActorTick.bCanEverTick = true;
}

void ABateria::Tick(float DeltaTime) {
  Super::Tick(DeltaTime);
  AddActorLocalRotation(FRotator(0.0f, 90.0f * DeltaTime, 0.0f));   // 90 graus por SEGUNDO
}
```

`DeltaTime` é quanto durou o quadro anterior, em segundos. Sem ele, a bateria giraria o dobro da velocidade em um monitor de 120 quadros por segundo. É a conta de [passo de tempo variável](/conceitos/passo-de-tempo-fixo-e-variavel).

## Marcar hora

```cpp Aspirador.cpp trecho
// no .h: FTimerHandle RelogioDeBusca;

void AAspirador::BeginPlay() {
  Super::BeginPlay();
  GetWorldTimerManager().SetTimer(
      RelogioDeBusca, this, &AAspirador::ProcurarRobo, 0.5f, /*repetir*/ true);
}

void AAspirador::Desligar() {
  GetWorldTimerManager().ClearTimer(RelogioDeBusca);
}
```

O `FTimerHandle` é o canhoto do pedido: com ele você cancela (`ClearTimer`), pausa (`PauseTimer`) ou pergunta quanto falta (`GetTimerRemaining`). Chamar `SetTimer` de novo com o mesmo canhoto troca o pedido antigo. Para "no próximo quadro", existe `SetTimerForNextTick`. São trechos para o seu projeto.

Se o aspirador for destruído, o timer dele é cancelado. Você não precisa se preocupar com a função chamada em um objeto morto.

## A diferença em números

Três segundos de jogo, a 60 quadros por segundo, com 200 aspiradores procurando o robô. Em C++ comum:

```cpp relogio.cpp
#include <functional>
#include <print>
#include <vector>

struct Relogio { double periodo, falta; std::function<void()> chamar; };

class GerenteDeTimers {
  std::vector<Relogio> lista;
public:
  void marcar(double periodo, std::function<void()> f) { lista.push_back({periodo, periodo, std::move(f)}); }
  void passar(double dt) {                       // uma vez por quadro
    for (Relogio& r : lista) {
      r.falta -= dt;
      while (r.falta <= 1e-9) { r.chamar(); r.falta += r.periodo; }
    }
  }
};

int main() {
  const double dt = 1.0 / 60;
  int buscasNoTick = 0, buscasNoTimer = 0;
  GerenteDeTimers timers;
  for (int i = 0; i < 200; ++i) timers.marcar(0.5, [&] { ++buscasNoTimer; });

  for (int quadro = 0; quadro < 180; ++quadro) {
    for (int i = 0; i < 200; ++i) ++buscasNoTick;   // todos, em todo quadro
    timers.passar(dt);
  }
  std::println("no Tick:  {:>6} buscas", buscasNoTick);
  std::println("no timer: {:>6} buscas", buscasNoTimer);
  std::println("o Tick fez {} vezes mais", buscasNoTick / buscasNoTimer);
}
```

```bash
g++ -std=c++23 -Wall -Wextra relogio.cpp -o relogio && ./relogio
```

```text saída
no Tick:   36000 buscas
no timer:   1200 buscas
o Tick fez 30 vezes mais
```

O jogador não percebe a diferença entre procurar 60 vezes por segundo e procurar duas. O processador percebe.

Um defeito ficou no exemplo: os 200 relógios disparam **no mesmo quadro**. Na Unreal, o último parâmetro de `SetTimer` é o atraso da primeira vez. Sorteie um valor entre 0 e 0,5 para cada aspirador, e as buscas se espalham.

## Como decidir

```ramos
Com que frequência isso precisa acontecer?
O tempo todo, e o olho acompanha o movimento -> Tick, com DeltaTime
De tempos em tempos -> Timer que repete
Uma vez, daqui a pouco -> Timer sem repetir
Quando algo acontecer -> Evento, e nenhum dos dois
```

A última linha é a mais esquecida. "A porta já foi aberta?", perguntado a cada quadro, vira um [evento](/conceitos/delegates-e-eventos-na-unreal) que a porta dispara uma vez.

Entre o Tick e o timer há um meio-termo: `PrimaryActorTick.TickInterval = 0.1f` faz o Tick rodar com menos frequência. E `SetActorTickEnabled(false)` desliga enquanto o objeto está longe ou parado.

## Antes ou depois da física

A ordem do Tick dentro do quadro também se escolhe, pelo `PrimaryActorTick.TickGroup`:

| Grupo | Use para |
| --- | --- |
| `TG_PrePhysics` | O padrão: mover coisas que vão colidir |
| `TG_DuringPhysics` | O que aceita dados de um quadro atrás |
| `TG_PostPhysics` | O que precisa da posição final, como uma mira a laser |
| `TG_PostUpdateWork` | O que depende da câmera já posicionada |

Se um objeto só precisa vir depois de **outro**, use `AddTickPrerequisiteActor` no lugar de mudar o grupo.

> [!atencao] O timer não é mais preciso do que o quadro
>
> A engine confere os relógios uma vez por quadro. Pedir 0,001 segundo não chama a função mil vezes espaçadas: chama várias seguidas no mesmo quadro. Para uma metralhadora muito rápida, calcule quantos tiros cabem no `DeltaTime` e dispare todos.
