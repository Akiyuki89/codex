> [!definicao]
>
> Um **RPC** (*Remote Procedure Call*) é uma função chamada em uma máquina e executada em **outra**. **Predição de movimento** é o personagem andar **na hora** na sua tela, sem esperar o servidor, e se acertar depois se o servidor discordar.

> [!analogia] O pastel antes do caixa
>
> Na feira, o freguês conhecido pega o pastel e já dá a **primeira mordida**. Enquanto come, avisa o caixa: "um de queijo!". Quase sempre está certo, e ele ganhou tempo. Às vezes o caixa responde "era o último, está reservado". Aí ele devolve, paga a mordida e refaz a conta a partir dali.

```animacao
pastel-antes-do-caixa-cpp
```

## Os três tipos

| Etiqueta | Quem chama | Onde roda | Exemplo |
| --- | --- | --- | --- |
| `Server` | O cliente dono | No servidor | "quero abrir esta porta" |
| `Client` | O servidor | Na máquina do dono | "sua vez de jogar" |
| `NetMulticast` | O servidor | No servidor e em todos que têm o objeto por perto | Som da explosão |

```cpp Robo.h trecho
UFUNCTION(Server, Reliable, WithValidation)
void ServidorUsar(AActor* Coisa);

UFUNCTION(NetMulticast, Unreliable)
void TodosTocarSom(FVector_NetQuantize Onde);
```

```cpp Robo.cpp trecho
void ARobo::Usar() {                                   // rodou no cliente, pela tecla
  if (AActor* Coisa = OQueEstouOlhando()) ServidorUsar(Coisa);
}

bool ARobo::ServidorUsar_Validate(AActor* Coisa) {     // falso DESCONECTA quem chamou
  return true;
}

void ARobo::ServidorUsar_Implementation(AActor* Coisa) {
  if (!IsValid(Coisa)) return;
  if (FVector::Dist(GetActorLocation(), Coisa->GetActorLocation()) > 350.0f) return;  // longe: ignora
  AbrirSePuder(Coisa);                                 // a regra roda aqui
  TodosTocarSom(Coisa->GetActorLocation());
}
```

Você chama `ServidorUsar` e escreve `ServidorUsar_Implementation`. Os trechos são para o seu projeto.

O cliente **pede**, e o servidor **confere**. Ele não acredita na distância que o cliente diz: mede de novo. O `_Validate` é para dados impossíveis em um jogo honesto, porque a punição é a desconexão. Uma porta que se fechou um instante antes não é trapaça: responda com um `return`.

## A chamada que some

O defeito mais comum: o `Server` é chamado e nada acontece, sem erro. Quase sempre é **posse**. Um cliente só pode chamar `Server` em um Actor que é **dele**: o Pawn, o PlayerController, ou algo cujo dono (`Owner`) seja um deles. A porta é do mundo, não sua. Por isso o pedido sai do **robô** e leva a porta como parâmetro.

| Entrega | Garante | Use para |
| --- | --- | --- |
| `Reliable` | Chega, e em ordem | Comprar, abrir, terminar a partida |
| `Unreliable` | Nada; é mais leve | Som, faísca, o que se repete |

`Reliable` dentro do `Tick` enche a fila de espera até a conexão cair.

## RPC ou variável?

```ramos
Quem entrar na partida daqui a um minuto precisa saber?
Sim: a porta está aberta -> Variável replicada
Não: a porta fez um rangido -> NetMulticast
É um pedido do jogador -> Server
```

Abrir a porta com `NetMulticast` parece funcionar, até chegar o terceiro amigo e encontrar a porta fechada.

## Andar sem esperar

Com 100 ms de ida e volta, esperar a resposta a cada passo seria como dirigir com atraso. O [Character](/conceitos/movimento-com-o-character-na-unreal) faz a [predição](/conceitos/predicao-no-cliente-e-reconciliacao) por você. Este programa em C++ comum mostra o mecanismo, com uma parede que só o servidor conhece:

```cpp previsao.cpp
#include <algorithm>
#include <deque>
#include <print>

struct Passo { int numero; int dx; };
struct Resposta { int chegaEm, numero, x; };

int main() {
  const int ATRASO = 3;                  // quadros até a resposta voltar
  const int PAREDE = 35;                 // só o servidor sabe dela
  int xCliente = 0, xServidor = 0;
  std::deque<Passo> guardados;           // feitos aqui, ainda sem resposta
  std::deque<Resposta> respostas;

  for (int q = 1; q <= 8; ++q) {
    while (!respostas.empty() && respostas.front().chegaEm == q) {
      const Resposta r = respostas.front(); respostas.pop_front();
      while (!guardados.empty() && guardados.front().numero <= r.numero) guardados.pop_front();
      int refeito = r.x;
      for (const Passo& p : guardados) refeito += p.dx;       // refaz o que ainda não foi conferido
      if (refeito != xCliente) std::println("  correção do passo {}: {} vira {}", r.numero, xCliente, refeito);
      xCliente = refeito;
    }
    const Passo p{q, q <= 5 ? 10 : 0};                        // segura a tecla por 5 quadros
    xCliente += p.dx;                                         // anda já
    guardados.push_back(p);
    xServidor = std::min(xServidor + p.dx, PAREDE);           // o servidor refaz a conta
    respostas.push_back({q + ATRASO, q, xServidor});
    std::println("quadro {}: cliente {:>2}, servidor {:>2}, sem resposta {}", q, xCliente, xServidor, guardados.size());
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra previsao.cpp -o previsao && ./previsao
```

```text saída
quadro 1: cliente 10, servidor 10, sem resposta 1
quadro 2: cliente 20, servidor 20, sem resposta 2
quadro 3: cliente 30, servidor 30, sem resposta 3
quadro 4: cliente 40, servidor 35, sem resposta 3
quadro 5: cliente 50, servidor 35, sem resposta 3
quadro 6: cliente 50, servidor 35, sem resposta 3
  correção do passo 4: 50 vira 45
quadro 7: cliente 45, servidor 35, sem resposta 3
  correção do passo 5: 45 vira 35
quadro 8: cliente 35, servidor 35, sem resposta 3
```

O robô andou desde o primeiro quadro. Quando veio a resposta do passo 4, com a parede, ele foi puxado de volta. Esse tranco tem nome nos jogos: *rubber banding*.

Na Unreal, os passos guardados são os *saved moves*, e o envio é o `ServerMove`, que usa `Unreliable`: se um se perde, o próximo leva o que faltou. Nos **outros** jogadores, o seu robô não prevê nada. Ele é [suavizado](/conceitos/interpolacao-de-entidades-em-jogos) entre uma posição e outra.

Isso traz uma consequência. Se você muda `MaxWalkSpeed` só no cliente, para correr, o servidor calcula a velocidade antiga e puxa o robô a cada passo. A corrida precisa viajar **junto com o passo guardado**, estendendo `FSavedMove_Character`, ou ser feita pelo [GAS](/conceitos/gameplay-ability-system-na-unreal).

## Testar com rede ruim

Em **Editor Preferences, Play, Multiplayer Options**, ligue **Enable Network Emulation** e escolha o perfil *Bad*. Pelo console, `NetEmulation.PktLag 100` atrasa os pacotes e `NetEmulation.PktLoss 5` perde cinco em cada cem.

> [!atencao] Confiar no número que veio
>
> `ServidorCausarDano(Alvo, 9999)` é um convite. O cliente nunca envia o **resultado**, e sim a **intenção**: "atirei nesta direção". O servidor confere munição, tempo entre tiros e mira, e calcula o dano. Mais exemplos em [Proteção contra trapaça](/conceitos/protecao-contra-trapaca-no-servidor).
