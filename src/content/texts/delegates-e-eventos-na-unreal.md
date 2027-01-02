> [!definicao]
>
> Um **delegate** é uma variável que guarda **funções para chamar depois**. Quem tem a notícia declara o delegate. Quem quer saber se inscreve. Na hora certa, uma linha chama todos os inscritos, e quem avisou não precisa conhecer nenhum deles.

> [!analogia] O carro do ovo
>
> Ele passa na rua com o alto-falante: "olha o ovo!". Não sabe quem mora ali, nem quantos vão sair. Dona Cida desce com a vasilha, o padeiro manda o ajudante, e a maioria fica em casa. Se uma família se mudou, **o carro não toca a campainha dela**: anuncia, e quem estiver lá ouve.

```animacao
carro-do-ovo-cpp
```

## Por que não chamar direto

O componente de vida sabe que a vida mudou. Interessados: a barra na tela, o som de dor, a câmera que treme, a missão "não leve dano". Se ele chamasse cada um, teria de conhecer a tela, o som, a câmera e as missões. É a ideia do [Observer](/conceitos/observer-e-sistema-de-eventos-em-cpp), com macros.

```cpp VidaComponent.h trecho
DECLARE_DYNAMIC_MULTICAST_DELEGATE_TwoParams(FAoMudarVida, float, Atual, float, Maxima);

UCLASS(meta = (BlueprintSpawnableComponent))
class FAISCA_API UVidaComponent : public UActorComponent {
  GENERATED_BODY()
public:
  UPROPERTY(BlueprintAssignable, Category = "Vida")
  FAoMudarVida AoMudarVida;

  UFUNCTION(BlueprintCallable, Category = "Vida")
  void Ferir(float Quanto);
};
```

```cpp VidaComponent.cpp trecho
void UVidaComponent::Ferir(float Quanto) {
  Atual = FMath::Clamp(Atual - Quanto, 0.0f, Maxima);
  AoMudarVida.Broadcast(Atual, Maxima);          // avisa quem estiver ouvindo
}
```

Do outro lado:

```cpp Robo.cpp trecho
void ARobo::BeginPlay() {
  Super::BeginPlay();
  Vida->AoMudarVida.AddDynamic(this, &ARobo::TremerCamera);   // TremerCamera é UFUNCTION
}
```

Com `BlueprintAssignable`, o evento aparece também no Blueprint: selecione o componente e clique no **+** ao lado de *Ao Mudar Vida*. Os trechos são para o seu projeto.

## Qual macro escolher

Duas perguntas: **uma função ou várias?** e **o Blueprint participa?**

| Macro | Quantos ouvem | Blueprint | Chamar |
| --- | --- | --- | --- |
| `DECLARE_DELEGATE` | Um | Não | `ExecuteIfBound()` |
| `DECLARE_MULTICAST_DELEGATE` | Vários | Não | `Broadcast()` |
| `DECLARE_DYNAMIC_DELEGATE` | Um | Sim | `ExecuteIfBound()` |
| `DECLARE_DYNAMIC_MULTICAST_DELEGATE` | Vários | Sim | `Broadcast()` |

Com parâmetros, o nome ganha um final: `_OneParam`, `_TwoParams`. Nas versões *dynamic*, cada parâmetro leva tipo **e** nome. Elas procuram a função pelo nome, usando a [reflexão](/conceitos/uobject-e-o-sistema-de-reflexao-na-unreal), e por isso são mais lentas e pedem `UFUNCTION`. Se só o C++ vai ouvir, prefira a sem *dynamic*.

`Execute()` sem nada ligado para o programa. Use `ExecuteIfBound()`, salvo quando a função devolve um valor: aí pergunte antes com `IsBound()`.

## O ouvinte que foi embora

O que acontece se um inscrito for destruído? Depende de como se inscreveu. Um modelo em C++ comum, em que a lista guarda um [ponteiro fraco](/conceitos/shared-ptr-e-weak-ptr-em-cpp) para cada dono:

```cpp evento.cpp
#include <functional>
#include <memory>
#include <print>
#include <string>
#include <vector>

template <class... Args>
class Evento {
  struct Inscrito { std::weak_ptr<void> dono; std::function<void(Args...)> chamar; };
  std::vector<Inscrito> lista;
public:
  template <class T>
  void adicionar(const std::shared_ptr<T>& dono, void (T::*funcao)(Args...)) {
    T* cru = dono.get();
    lista.push_back({dono, [cru, funcao](Args... a) { (cru->*funcao)(a...); }});
  }
  void avisar(Args... a) {
    std::erase_if(lista, [](const Inscrito& i) { return i.dono.expired(); });
    for (const Inscrito& i : lista)
      if (auto vivo = i.dono.lock()) i.chamar(a...);
  }
  std::size_t inscritos() const { return lista.size(); }
};

struct Barra { void mudou(int v) { std::println("  barra desenha {}", v); } };
struct Som   { void mudou(int v) { if (v < 30) std::println("  som de alerta"); } };

int main() {
  Evento<int> aoMudarVida;
  auto barra = std::make_shared<Barra>();
  auto som = std::make_shared<Som>();
  aoMudarVida.adicionar(barra, &Barra::mudou);
  aoMudarVida.adicionar(som, &Som::mudou);

  std::println("vida 60"); aoMudarVida.avisar(60);
  std::println("vida 20"); aoMudarVida.avisar(20);
  barra.reset();                                   // a tela foi fechada
  std::println("vida 10"); aoMudarVida.avisar(10);
  std::println("inscritos: {}", aoMudarVida.inscritos());
}
```

```bash
g++ -std=c++23 -Wall -Wextra evento.cpp -o evento && ./evento
```

```text saída
vida 60
  barra desenha 60
vida 20
  barra desenha 20
  som de alerta
vida 10
  som de alerta
inscritos: 1
```

A barra sumiu, e o aviso seguinte a pulou sem cair. Na Unreal:

| Como ligou | Se o dono morrer |
| --- | --- |
| `AddUObject`, `BindUObject`, `AddDynamic` | A chamada é pulada |
| `AddWeakLambda(this, ...)` | A chamada é pulada |
| `AddLambda(...)` que usa `this` | **Queda**: ninguém avisou a lambda |
| `AddRaw(...)` | **Queda**, se você não retirar antes |

## Inscrever e sair

`AddUObject` devolve um `FDelegateHandle`, que serve para sair com `Remove(Handle)`. Com `AddDynamic`, sai-se com `RemoveDynamic`, repetindo os mesmos dados. Se o ouvinte entra e sai da fase, inscreva no `BeginPlay` e retire no `EndPlay`.

> [!atencao] Inscrito duas vezes
>
> Chamar `AddDynamic` duas vezes com a mesma função faz a engine reclamar em tempo de desenvolvimento. Com `AddUObject` ela aceita, e o dano passa a tremer a câmera em dobro. Quando um efeito acontece duas vezes, procure a inscrição que está em um lugar que roda mais de uma vez, como um menu que reabre.
