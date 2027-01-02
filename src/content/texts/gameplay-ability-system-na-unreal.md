> [!definicao]
>
> O **Gameplay Ability System** (GAS) é um plugin da Unreal para jogos com **habilidades**: magias, golpes, poções, venenos. Ele traz prontos os **atributos** (vida, energia), os **efeitos** que mexem neles, as **habilidades** que os aplicam e a parte difícil, que é fazer isso funcionar em rede.

> [!analogia] A mesa de RPG
>
> Cada pessoa tem uma **ficha** com força, vida e energia. Para usar uma **carta de magia**, ela paga o custo e espera três rodadas para repetir. A magia põe um **marcador** em cima da ficha do alvo: "fraco, por duas rodadas". Quando o marcador sai, o número original continua ali embaixo, intacto.

```animacao
mesa-de-rpg-cpp
```

## As peças

| Peça | Na mesa | Classe |
| --- | --- | --- |
| Ability System Component | A ficha inteira | `UAbilitySystemComponent` |
| Atributos | Força, vida, energia | `UAttributeSet` |
| Gameplay Effect | O marcador ou o dano | `UGameplayEffect` |
| Gameplay Ability | A carta de magia | `UGameplayAbility` |
| Gameplay Tag | "Fraco", "Queimando" | `FGameplayTag` |
| Gameplay Cue | O som e o brilho | Só enfeite, pode não chegar em rede |

## Base e atual

A ideia que mais confunde é o atributo ter **dois** números. O **base** muda de vez, como ao subir de nível. O **atual** é o base com os marcadores por cima. Em C++ comum:

```cpp atributo.cpp
#include <print>
#include <string>
#include <vector>

struct Marcador { std::string nome; double fator; int turnos; };

class Atributo {
  double base;
  std::vector<Marcador> ativos;
public:
  explicit Atributo(double b) : base(b) {}
  void instantaneo(double soma) { base += soma; }               // muda a base
  void porUmTempo(Marcador m) { ativos.push_back(std::move(m)); }
  void passarTurno() {
    for (Marcador& m : ativos) --m.turnos;
    std::erase_if(ativos, [](const Marcador& m) { return m.turnos <= 0; });
  }
  double atual() const {
    double fator = 1.0;
    for (const Marcador& m : ativos) fator += m.fator - 1.0;    // os fatores se somam
    return base * fator;
  }
  void mostrar(const char* quando) const { std::println("{:<22} base {:>5.1f}   atual {:>5.1f}", quando, base, atual()); }
};

int main() {
  Atributo pulo(100);
  pulo.mostrar("inicio");
  pulo.porUmTempo({"cansaco", 0.7, 2});
  pulo.mostrar("cansaco, 2 turnos");
  pulo.instantaneo(10);
  pulo.mostrar("subiu de nivel");
  pulo.porUmTempo({"mola", 1.5, 1});
  pulo.mostrar("pegou uma mola");
  pulo.passarTurno();
  pulo.mostrar("1 turno depois");
  pulo.passarTurno();
  pulo.mostrar("2 turnos depois");
}
```

```bash
g++ -std=c++23 -Wall -Wextra atributo.cpp -o atributo && ./atributo
```

```text saída
inicio                 base 100.0   atual 100.0
cansaco, 2 turnos      base 100.0   atual  70.0
subiu de nivel         base 110.0   atual  77.0
pegou uma mola         base 110.0   atual 132.0
1 turno depois         base 110.0   atual  77.0
2 turnos depois        base 110.0   atual 110.0
```

Ninguém precisou lembrar de "devolver" os 30%. Quem desfaz na mão erra a conta quando dois efeitos se cruzam, como aqui.

Repare na mola: 0,7 e 1,5 juntos deram 1,2, e não 1,05. O GAS também **soma** os multiplicadores do mesmo tipo antes de aplicar, por padrão. Se o seu jogo precisa multiplicar um pelo outro, isso se configura.

## Os três tipos de efeito

| Duração | Mexe em | Exemplo |
| --- | --- | --- |
| *Instant* | Base | Dano, cura |
| *Has Duration* | Atual, e volta sozinho | Lentidão por 3 s |
| *Infinite* | Atual, até alguém retirar | Bônus de um equipamento |

Um efeito com **período** age como vários instantâneos: veneno, 5 de dano por segundo. Você cria efeitos como Blueprints de `GameplayEffect`, sem gráfico, só com os campos preenchidos.

## Ligar no projeto

Ative o plugin **Gameplay Abilities** e acrescente ao [Build.cs](/conceitos/modulos-target-e-build-cs-na-unreal): `GameplayAbilities`, `GameplayTags` e `GameplayTasks`.

```cpp AtributosDoRobo.h trecho
UCLASS()
class FAISCA_API UAtributosDoRobo : public UAttributeSet {
  GENERATED_BODY()
public:
  UPROPERTY(BlueprintReadOnly, Category = "Atributos")
  FGameplayAttributeData Energia;
  GAMEPLAYATTRIBUTE_PROPERTY_GETTER(UAtributosDoRobo, Energia)
  GAMEPLAYATTRIBUTE_VALUE_GETTER(Energia)
  GAMEPLAYATTRIBUTE_VALUE_SETTER(Energia)
  GAMEPLAYATTRIBUTE_VALUE_INITTER(Energia)
};
```

```cpp Robo.cpp trecho
// ARobo também deriva de IAbilitySystemInterface, para todos acharem o componente
void ARobo::PossessedBy(AController* Novo) {
  Super::PossessedBy(Novo);
  Habilidades->InitAbilityActorInfo(/*dono*/ this, /*corpo*/ this);
  Habilidades->GiveAbility(FGameplayAbilitySpec(ClasseDoImpulso, 1));
}
```

Uma habilidade segue sempre o mesmo roteiro:

```cpp Impulso.cpp trecho
void UImpulso::ActivateAbility(const FGameplayAbilitySpecHandle Handle,
                               const FGameplayAbilityActorInfo* Info,
                               const FGameplayAbilityActivationInfo Ativacao,
                               const FGameplayEventData* Evento) {
  if (!CommitAbility(Handle, Info, Ativacao)) {          // paga o custo e inicia a espera
    EndAbility(Handle, Info, Ativacao, true, true);
    return;
  }
  if (ACharacter* Corpo = Cast<ACharacter>(Info->AvatarActor.Get())) {
    Corpo->LaunchCharacter(Corpo->GetActorForwardVector() * 900.0, true, false);
  }
  EndAbility(Handle, Info, Ativacao, true, false);       // esquecer isto trava a habilidade
}
```

Os trechos dependem do plugin e não foram executados aqui. O modelo de atributo, sim.

## No corpo ou na ficha do jogador?

O componente pode ficar no Pawn ou no `PlayerState`. Se o personagem morre e renasce, tudo o que está no corpo some. A documentação recomenda o `PlayerState` quando algo deve sobreviver, como uma espera longa. Para inimigos, o corpo resolve. Com o `PlayerState`, a máquina do jogador também precisa chamar `InitAbilityActorInfo`, em `OnRep_PlayerState`.

## Preciso dele?

```ramos
Como é o seu jogo?
Poucas ações, sem rede -> Escreva as suas, com um componente
Muitas habilidades que se combinam -> GAS
Habilidades em rede, com resposta imediata -> GAS
Estou aprendendo a engine -> Depois; primeiro faça uma à mão
```

Ele cobra um bom tempo de estudo antes do primeiro resultado. As ideias estão em [Habilidades e tempo de recarga](/conceitos/habilidades-e-tempo-de-recarga), sem engine.

> [!atencao] Mudar o atributo direto
>
> `Energia = 50` no meio do código passa por fora dos efeitos: a rede não prevê, o histórico não mostra, e os marcadores podem sobrescrever. Toda mudança entra por um Gameplay Effect, até a cura mais boba.
