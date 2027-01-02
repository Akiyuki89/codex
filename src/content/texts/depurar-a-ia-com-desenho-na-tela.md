> [!definicao]
>
> **Depurar a IA com desenho** é pintar por cima do jogo o que normalmente fica escondido: o campo de visão, o caminho planejado, o estado atual, a nota de cada opção. Em vez de perguntar "por que ele fez isso?", você **lê a resposta** em cima da cabeça dele.

> [!analogia] O capô aberto
>
> O carro faz um barulho esquisito. Do lado de fora, pode ser qualquer coisa. Seu Tião **abre o capô** e pede para alguém acelerar. Agora ele vê a correia pulando. Não precisou adivinhar nem desmontar o motor. No fim, fecha o capô, e ninguém na rua vê a correia.

```animacao
capo-aberto-cpp
```

## O que mostrar

| Pergunta | Desenho |
| --- | --- |
| O que ele vê? | O cone, e uma linha até o alvo: cheia se livre, falhada se bloqueada |
| Para onde vai? | O caminho, com um ponto no destino |
| O que está fazendo? | O nome do estado, em cima da cabeça |
| Por quê? | O motivo da última troca |
| O que ele lembra? | Um fantasma no último lugar visto |
| Que opções tinha? | As notas, no caso da [Utility AI](/conceitos/utility-ai-em-jogos) |

## Uma tecla, uma camada

O desenho de depuração fica em uma função só, que **lê** o inimigo e não muda nada. Ela é chamada depois do desenho normal, se a camada estiver ligada.

```cpp main.cpp
#include <raylib.h>
#include <raymath.h>
#include <deque>
#include <string>
#include <vector>

struct Inimigo {
  Vector2 pos{70, 110}, olhar{1, 0}, fantasma{260, 60};       // fantasma: onde viu por último
  std::vector<Vector2> caminho{{70, 110}, {190, 110}, {190, 60}, {260, 60}};
  std::string estado = "PROCURAR";
  std::deque<std::string> diario;

  void anotar(const std::string& motivo) {                    // guarda só as duas últimas
    diario.push_back(motivo);
    if (diario.size() > 2) diario.pop_front();
  }
};

void desenharJogo(const Inimigo& i, Vector2 faisca) {
  DrawRectangle(215, 80, 14, 70, GRAY);                       // parede
  DrawCircleV(i.pos, 10, LIGHTGRAY);
  DrawRectangleV(faisca - Vector2{7, 7}, {14, 14}, WHITE);
}

#ifndef NDEBUG
void desenharIA(const Inimigo& i) {
  for (float lado : {-0.6f, 0.6f})                            // as duas bordas do cone
    DrawLineEx(i.pos, i.pos + Vector2Rotate(i.olhar, lado) * 80, 2, GRAY);
  for (std::size_t k = 0; k + 1 < i.caminho.size(); ++k) DrawLineEx(i.caminho[k], i.caminho[k + 1], 3, LIGHTGRAY);
  DrawCircleLinesV(i.fantasma, 12, WHITE);
  DrawText(i.estado.c_str(), int(i.pos.x) - 60, int(i.pos.y) - 50, 30, WHITE);
  int y = 0;
  for (const std::string& d : i.diario) DrawText(d.c_str(), 4, y, 20, WHITE), y += 20;
}
#endif

int main() {
  InitWindow(320, 180, "Depurar");
  SetTargetFPS(60);
  Inimigo inimigo;
  inimigo.anotar("12 s: VIU");
  inimigo.anotar("14 s: PERDEU");
  bool camada = false;
  while (!WindowShouldClose()) {
    if (IsKeyPressed(KEY_F1)) camada = !camada;
    BeginDrawing();
    ClearBackground(BLACK);
    desenharJogo(inimigo, {280, 140});
#ifndef NDEBUG
    if (camada) desenharIA(inimigo);
#endif
    EndDrawing();
  }
  CloseWindow();
}
```

O que a pessoa vê:

```text saída

                                                      ...
                                                     .+++.
                                                     .+++.
               .=+=.                                 .+++.
               #####                                 .+++.
               .-=-.                                 .+++.
                                                     .+++.
                                                     .+++.          +##+
                                                     .+++.          #@@#
                                                      ...
```

Depois de apertar F1:

```text saída
 +.:+  .::.  -  -.+-  -
 ++++  -+*.  .:::.*+::+
 :. .        .::.:::.::.::..::.. .
 +-:*  -++.  +::-*:.+:=-+ ++:: + +
 .  .  .:-   .   -::.  .-:..::.-:-

                                                              ..  ..
  .:::: :::: ::::..:::..   . :::: ::::..:::.   =:::::::::::::=-::  :
  ++--%:*--*:#..-+#...-+:  #:*-=#-%--++#---#   +              ......
  +-...:+.+- #..-+#...-+-..#-*.+- #..-+#.-+.   +      ...
  .     .  . ::::..:::..:--: .  . .   ..   .   +     .+++.
                      ...                      +     .+++.
               .=+=:..                         +     .+++.
               ###**:::::::::::::::::::::::::::-     .+++.
               .-=-...                               .+++.
                      ...                            .+++.
                         ...                         .+++.          +##+
                            ...                      .+++.          #@@#
                               ...                    ...
```

No alto está o diário, com a hora e o motivo. Agora a situação se explica. O aspirador está em PROCURAR, com um caminho que termina no círculo vazio, o lugar onde viu o Faísca pela última vez. O Faísca já está em outro canto, e o aspirador **não sabe**. Está certo. Sem a camada, alguém abriria um aviso de defeito: "inimigo ignora o jogador".

O `#ifndef NDEBUG` tira essa parte do programa quando você compila a versão final com `-DNDEBUG`. O jogador não descobre o F1 por acaso.

## O diário de decisões

A tela mostra o **agora**. O defeito, muitas vezes, aconteceu três segundos atrás. Por isso cada troca de estado anota a hora e o **motivo**, como na tabela de [Máquinas de estados](/conceitos/maquinas-de-estados-finitos). Guarde as últimas e mostre quando o inimigo for selecionado com o mouse.

Com cinquenta inimigos, desenhar tudo vira um borrão. Duas regras: a camada completa só para o **selecionado**, e para os demais apenas o nome do estado.

## Parar, avançar, voltar

| Ferramenta | Para quê |
| --- | --- |
| Pausar e avançar um quadro | Ver a decisão acontecer |
| Câmera livre durante a pausa | Olhar a cena pelos olhos do inimigo |
| [Gravar e repetir](/conceitos/gravar-e-repetir-uma-partida) | Voltar ao defeito quantas vezes precisar |
| Mandar fazer | Forçar um estado, para testar sem esperar |

A gravação é a mais valiosa. Um defeito de IA que aparece "às vezes" vira um defeito que aparece sempre, no mesmo segundo.

## Nas engines

Godot, Unity e Unreal permitem desenhar linhas e textos por cima da cena no editor. A Unreal tem uma ferramenta pronta para IA, o *Gameplay Debugger*, que mostra percepção, árvore e caminho do personagem escolhido. O assunto geral, para física e câmera também, está em [Desenho de depuração na tela](/conceitos/desenho-de-depuracao-na-tela).

> [!nao] Mostre para quem cria a fase
>
> Essa camada ajuda quem programa e, mais ainda, quem posiciona os inimigos. Ver o cone revela na hora que o guarda está olhando para a parede.

> [!atencao] O desenho que decide
>
> Se a função de depuração calcula a visão de novo, com a conta dela, pode mostrar "vê" enquanto a IA respondeu "não vê". Desenhe o **resultado que a IA usou**, guardado por ela, e nunca uma segunda conta.
