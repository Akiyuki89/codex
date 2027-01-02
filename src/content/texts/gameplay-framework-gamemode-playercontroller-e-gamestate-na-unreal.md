> [!definicao]
>
> O **Gameplay Framework** é o conjunto de classes que a Unreal já traz para organizar uma partida. Cada uma responde a uma pergunta: quais são as **regras** (`GameMode`), como está o **jogo** (`GameState`), como vai **cada jogador** (`PlayerState`), quem está **no comando** (`PlayerController`) e qual é o **corpo** em cena (`Pawn`).

> [!analogia] A partida na várzea
>
> O **juiz** conhece as regras e decide o pênalti; ele fica de um lado só do campo, e ninguém lê o pensamento dele. O **placar** de madeira é visto por todos. Cada jogador tem a sua **ficha**, com gols e cartões. E o jogador é a pessoa: se ela troca de camisa, continua sendo a mesma.

```animacao
partida-na-varzea-cpp
```

## Quem é quem

| Classe | Responde | Guarda | Existe onde, no jogo em rede |
| --- | --- | --- | --- |
| `AGameModeBase` | Quais são as regras? | Como se entra, onde se nasce, quando se ganha | Só no servidor |
| `AGameStateBase` | Como está a partida? | Tempo, pontos do time, fase da partida | Em todos |
| `APlayerState` | Como vai este jogador? | Nome, pontos, equipe | Em todos |
| `APlayerController` | Quem está no comando? | Entrada, câmera, menus da pessoa | No servidor e na máquina do dono |
| `APawn` | Qual é o corpo? | Vida, posição, animação | Em todos |
| `UGameInstance` | O que dura o programa inteiro? | Opções, sessão | Um por máquina, não viaja |

A última coluna explica a divisão inteira. Se a pontuação ficar no `GameMode`, em rede os outros jogadores **nunca a verão**: para eles, esse objeto não existe.

## Onde eu guardo isto?

```ramos
Até quando esse dado precisa viver?
Até o personagem morrer -> No Pawn, ou em um componente dele
Até o jogador sair da partida -> PlayerState
Até a partida acabar, e é de todos -> GameState
É uma regra que o jogador não deve ver -> GameMode
Atravessa a troca de fase -> GameInstance, ou um subsystem dela
Sobrevive ao fechar o jogo -> Arquivo, com SaveGame
```

O teste mais útil é o primeiro. O robô cai no buraco e nasce de novo: é **outro** Pawn. Se as baterias estavam nele, foram junto.

## As regras da Faísca

```cpp FaiscaGameMode.cpp trecho
AFaiscaGameMode::AFaiscaGameMode() {
  DefaultPawnClass = ARobo::StaticClass();
  PlayerControllerClass = AFaiscaPlayerController::StaticClass();
  GameStateClass = AFaiscaGameState::StaticClass();
  PlayerStateClass = AFaiscaPlayerState::StaticClass();
}

void AFaiscaGameMode::BateriaRecolhida(AController* Quem) {
  if (!Quem) return;
  if (AFaiscaPlayerState* Ficha = Quem->GetPlayerState<AFaiscaPlayerState>()) {
    Ficha->SomarBateria();                        // a ficha de quem pegou
  }
  AFaiscaGameState* Placar = GetGameState<AFaiscaGameState>();
  if (Placar && --Placar->Restantes == 0) {       // o placar de todos
    EncerrarPartida();                            // a decisão é do juiz
  }
}
```

O trecho é para a sua máquina. A bateria não decide nada: avisa o juiz. Ele anota na ficha, muda o placar e vê se acabou.

## O controlador e o corpo

Separar a pessoa do corpo parece exagero até o dia em que o robô entra em um carrinho. Com a divisão, é uma linha:

```cpp Carrinho.cpp trecho
void ACarrinho::Entrar(AController* Pessoa) {
  Pessoa->Possess(this);        // larga o robô e assume o carrinho
}
```

Os comandos passam a ir para o carrinho. Menus, câmera e pontuação continuam com a pessoa. A inteligência artificial usa a mesma porta: um `AAIController` assume um aspirador do mesmo jeito que o jogador assume o robô.

## Como a engine escolhe o GameMode

Da mais fraca para a mais forte:

1. **Project Settings, Maps & Modes**: vale para todas as fases.
2. **World Settings, GameMode Override**: vale para uma fase.
3. A opção `?game=` na linha de comando, usada em servidores.

Se o seu personagem não aparece ao apertar Play, olhe o segundo item antes de desconfiar do código: o modelo do projeto às vezes já traz um valor ali.

> [!nao] Com ou sem Base
>
> `AGameModeBase` é a versão enxuta e serve para quase tudo. `AGameMode` acrescenta os estados de uma partida, como esperando, jogando e encerrada. Se escolher essa, use `AGameState` junto, também sem o `Base`: os dois são um par.

> [!atencao] O GameMode que sabe demais
>
> É tentador pôr tudo nele, porque `GetAuthGameMode()` está sempre à mão. Em rede, essa função devolve **nulo** na máquina do jogador. Um HUD que pergunta ao GameMode funciona no seu teste e quebra no primeiro amigo que entrar. O HUD pergunta ao `GameState` e ao `PlayerState`.
