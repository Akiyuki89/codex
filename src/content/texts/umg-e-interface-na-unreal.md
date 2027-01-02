> [!definicao]
>
> **UMG** (*Unreal Motion Graphics*) é o sistema de telas da Unreal. Cada tela é um **Widget Blueprint**, montado com textos, imagens, barras e botões. Por trás pode haver uma classe C++ derivada de **UUserWidget**, que recebe os dados do jogo e muda as peças.

> [!analogia] Os ganchos com nome
>
> O decorador arruma a parede do jeito dele: cor, moldura, distância. Combina só uma coisa com o eletricista: haverá um gancho chamado **"relógio"** e outro chamado **"lâmpada"**. O eletricista chega, procura os ganchos pelo nome e liga os fios. Se o decorador esquecer um, a obra para **antes** da inauguração.

```animacao
ganchos-com-nome-cpp
```

## A tela em duas partes

A classe C++ diz quais peças precisa:

```cpp HudDoRobo.h trecho
UCLASS(Abstract)
class FAISCA_API UHudDoRobo : public UUserWidget {
  GENERATED_BODY()

public:
  void Ligar(UVidaComponent* Vida);

protected:
  virtual void NativeDestruct() override;

  UPROPERTY(meta = (BindWidget)) TObjectPtr<UProgressBar> BarraDeVida;
  UPROPERTY(meta = (BindWidget)) TObjectPtr<UTextBlock> TextoDeVida;
  UPROPERTY(Transient, meta = (BindWidgetAnimOptional)) TObjectPtr<UWidgetAnimation> Piscar;

private:
  UFUNCTION() void AoMudarVida(float Atual, float Maxima);
  TWeakObjectPtr<UVidaComponent> Observada;
};
```

No editor, crie um Widget Blueprint com a classe-mãe `HudDoRobo` e ponha uma barra chamada **exatamente** `BarraDeVida`. Se faltar, o editor acusa erro ao compilar o widget. Para peças que podem não existir, use `BindWidgetOptional`.

```cpp HudDoRobo.cpp trecho
void UHudDoRobo::Ligar(UVidaComponent* Vida) {
  if (!Vida) return;
  Observada = Vida;
  Vida->AoMudarVida.AddDynamic(this, &UHudDoRobo::AoMudarVida);
}

void UHudDoRobo::AoMudarVida(float Atual, float Maxima) {
  BarraDeVida->SetPercent(Maxima > 0 ? Atual / Maxima : 0.0f);
  TextoDeVida->SetText(FText::AsNumber(FMath::RoundToInt(Atual)));
  if (Piscar && Atual < 0.25f * Maxima) PlayAnimation(Piscar);
}

void UHudDoRobo::NativeDestruct() {
  if (Observada.IsValid()) Observada->AoMudarVida.RemoveDynamic(this, &UHudDoRobo::AoMudarVida);
  Super::NativeDestruct();
}
```

O HUD é avisado pelo [evento do componente de vida](/conceitos/delegates-e-eventos-na-unreal). Enquanto a vida não muda, ele não gasta nada.

## Pôr na tela

Quem cria é o controlador, a "pessoa", e só na máquina dela:

```cpp FaiscaPlayerController.cpp trecho
void AFaiscaPlayerController::BeginPlay() {
  Super::BeginPlay();
  if (!IsLocalController()) return;                 // o servidor não tem tela
  Hud = CreateWidget<UHudDoRobo>(this, ClasseDoHud);
  if (Hud) Hud->AddToViewport();
}
```

`ClasseDoHud` é uma `TSubclassOf<UHudDoRobo>` preenchida no Blueprint do controlador. `UMG` precisa estar no [Build.cs](/conceitos/modulos-target-e-build-cs-na-unreal). São trechos para o seu projeto.

## A ligação automática que pesa

No editor, ao lado do texto de uma barra há um botão **Bind**, que cria uma função. É tentador. Essa função roda **a cada quadro**, para sempre, mesmo que nada mude. Uma não pesa. Oitenta pesam, e ainda escondem de onde vem o valor.

| Jeito | Atualiza | Quando usar |
| --- | --- | --- |
| Bind no campo | A cada quadro | Protótipo |
| Evento | Quando muda | O caso comum |
| ViewModel | Quando muda, com a ligação feita no editor | Telas grandes, com designer separado |

O **ViewModel** é um plugin que guarda os dados da tela em uma classe à parte. Na 5.9, a Epic ainda o marca como *beta*.

## Abrir um menu

```cpp FaiscaPlayerController.cpp trecho
void AFaiscaPlayerController::AbrirMenu() {
  Menu = CreateWidget<UMenuDePausa>(this, ClasseDoMenu);
  if (!Menu) return;
  Menu->AddToViewport(/*camada*/ 10);
  FInputModeGameAndUI Modo;
  Modo.SetWidgetToFocus(Menu->TakeWidget());
  SetInputMode(Modo);
  SetShowMouseCursor(true);
  SetPause(true);
}
```

Ao fechar, desfaça tudo na ordem inversa: `SetPause(false)`, `SetShowMouseCursor(false)`, `SetInputMode(FInputModeGameOnly())` e `Menu->RemoveFromParent()`. Esquecer o penúltimo dá o defeito "fechei o menu e o robô não anda".

Com controle, a pergunta é **quem está com o foco**. Se ninguém está, o botão A não faz nada. Para jogos com menus dentro de menus e vários aparelhos, o plugin **CommonUI** cuida das camadas, do foco e do desenho do botão certo para cada controle.

> [!nao] O que há por baixo
>
> UMG é uma camada sobre o **Slate**, a biblioteca com que o próprio editor é feito. Você só precisa de Slate para criar uma peça que não existe ou uma janela nova do editor.

> [!atencao] Regra de jogo dentro do botão
>
> Se o botão "Comprar" desconta as moedas no próprio widget, a compra existe só na tela. Com dois menus, são duas regras. O botão **pede** a compra ao jogo, e o jogo responde com o evento que atualiza a tela. Em rede, quem decide é o servidor.
