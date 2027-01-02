> [!definicao]
>
> O **Animation Blueprint** é um gráfico que decide, a cada quadro, **a pose** do personagem: parado, andando, caindo. Uma **montagem** (*Anim Montage*) é uma animação que o **código manda tocar** por cima disso, em uma hora escolhida: um golpe, um aceno, a recarga.

> [!analogia] O desfile e a baliza
>
> A banda marcha pela avenida: anda, para, vira a esquina. Isso segue sozinho, conforme a rua. De repente o apito toca e a **baliza** faz uma acrobacia ensaiada, com começo, meio e fim. Terminou, ela volta ao passo da banda. Ninguém parou o desfile.

```animacao
desfile-e-baliza-cpp
```

## Duas metades

| | Animation Blueprint | Montagem |
| --- | --- | --- |
| Roda | O tempo todo | Quando alguém chama |
| Decide por | Variáveis: velocidade, no ar | Uma ordem do código |
| Exemplo | Parado, andar, correr, cair | Atacar, acenar, ligar a máquina |
| Por dentro | [Máquina de estados](/conceitos/maquina-de-estados-de-animacao) e [misturas](/conceitos/mistura-de-animacoes-blending) | Trechos com nome, chamados *sections* |

## O C++ alimenta, o gráfico escolhe

Crie uma classe derivada de `UAnimInstance`. Ela lê o personagem e guarda o que o gráfico precisa:

```cpp RoboAnim.h trecho
UCLASS()
class FAISCA_API URoboAnim : public UAnimInstance {
  GENERATED_BODY()

public:
  virtual void NativeInitializeAnimation() override;
  virtual void NativeUpdateAnimation(float DeltaSeconds) override;

protected:
  UPROPERTY(BlueprintReadOnly, Category = "Robo") float Velocidade = 0.0f;
  UPROPERTY(BlueprintReadOnly, Category = "Robo") bool bNoAr = false;

private:
  UPROPERTY() TObjectPtr<ACharacter> Dono;
};
```

```cpp RoboAnim.cpp trecho
void URoboAnim::NativeInitializeAnimation() {
  Super::NativeInitializeAnimation();
  Dono = Cast<ACharacter>(TryGetPawnOwner());
}

void URoboAnim::NativeUpdateAnimation(float DeltaSeconds) {
  Super::NativeUpdateAnimation(DeltaSeconds);
  if (!Dono) return;                                   // no editor não há dono
  Velocidade = Dono->GetVelocity().Size2D();
  bNoAr = Dono->GetCharacterMovement()->IsFalling();
}
```

No editor, crie um Animation Blueprint e troque a classe-mãe para `RoboAnim`. `Velocidade` e `bNoAr` aparecem prontas para ligar. A velocidade costuma entrar em um **Blend Space**, que mistura parado, andar e correr conforme o número. Os trechos dependem da engine: confira no seu projeto.

## Tocar uma montagem

```cpp Robo.cpp trecho
void ARobo::Acenar() {
  if (!MontagemAceno || GetMesh()->GetAnimInstance()->Montage_IsPlaying(MontagemAceno)) return;
  PlayAnimMontage(MontagemAceno, /*velocidade*/ 1.0f);
}

void ARobo::SaltarParaOFim() {
  GetMesh()->GetAnimInstance()->Montage_JumpToSection(TEXT("Fim"), MontagemAceno);
}
```

As *sections* dividem a montagem em pedaços com nome. Um golpe carregado tem `Comeco`, `Segurando`, que se repete, e `Golpe`. O código salta de uma para outra.

## O Slot, o passo esquecido

A montagem toca em um canal com nome, o **slot**. No gráfico do Animation Blueprint tem de haver um nó **Slot** com o mesmo nome, por onde ela entra:

**O caminho da pose até a tela**

```fluxo
Máquina de estados | Parado, andar, cair
Nó Slot 'DefaultSlot' | Se há montagem tocando, ela cobre a pose
Output Pose | O que aparece
```

Sem o nó, `PlayAnimMontage` devolve um tempo de duração normal, e o robô continua parado. É o engano número um com montagens.

Para acenar **andando**, a montagem usa um slot do tronco, e o nó **Layered blend per bone** junta: pernas da máquina de estados, tronco da montagem. São as [camadas e máscaras](/conceitos/camadas-e-mascaras-de-animacao).

## Avisos no meio do movimento

O pé encosta no chão no quadro 12, e o som do passo precisa sair ali. Abra a animação, clique na trilha **Notifies** com o botão direito e crie um **Anim Notify**. Há notify pronto para som e para partículas. Para uma regra sua, derive de `UAnimNotify` e escreva a função `Notify`. Quando o aviso tem começo e fim, como "a espada corta entre aqui e ali", use um **Notify State**.

Pense no que acontece se a animação for interrompida: um notify no fim **pode nunca chegar**. Não guarde nele a única linha que devolve o controle ao jogador. Para saber que a montagem acabou, inteira ou não, use o aviso de fim dela (`Montage_SetEndDelegate`).

> [!nao] Muitos personagens
>
> O `NativeUpdateAnimation` roda na thread principal. Há uma versão que roda em paralelo, `NativeThreadSafeUpdateAnimation`, na qual só se pode ler dados já copiados. Em cenas cheias, o **Warn About Blueprint Usage**, nas configurações da classe, aponta os nós que voltam para a parte lenta.

> [!atencao] Regra de jogo na animação
>
> Se o dano só acontece porque um notify tocou, um servidor sem tela ou um personagem longe, com a animação reduzida, pode não causar dano. Deixe a regra no código do jogo, com o próprio tempo, e use a animação para mostrar. Quando os dois precisam casar, teste o caso da animação cortada.
