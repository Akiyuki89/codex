> [!definicao]
>
> **Replicar** é copiar uma variável do **servidor** para as máquinas dos jogadores, toda vez que ela muda. Na Unreal, você etiqueta a variável, e a engine compara, envia e aplica. O caminho tem uma mão só: do servidor para os clientes.

> [!analogia] A lousa da matriz
>
> A matriz escreve o preço do dia na **lousa da entrada**. Cada filial tem uma lousa igual, e um funcionário copia o que mudou. Se a filial apaga e escreve outro preço na dela, **a matriz não fica sabendo**, e as outras também não. E se a matriz mudou três vezes em um minuto, a filial talvez copie só a última.

```animacao
lousa-da-matriz-cpp
```

## Os três passos

```cpp Robo.h trecho
UPROPERTY(ReplicatedUsing = OnRep_Baterias)
int32 Baterias = 0;

UFUNCTION()
void OnRep_Baterias();

virtual void GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& Lista) const override;
```

```cpp Robo.cpp trecho
#include "Net/UnrealNetwork.h"

ARobo::ARobo() {
  bReplicates = true;                         // 1: este Actor viaja (o Character já vem assim)
}

void ARobo::GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& Lista) const {
  Super::GetLifetimeReplicatedProps(Lista);
  DOREPLIFETIME(ARobo, Baterias);             // 3: esta variável viaja (a 2 é a etiqueta)
}

void ARobo::SomarBateria() {
  if (!HasAuthority()) return;                // só o servidor muda
  ++Baterias;
  OnRep_Baterias();                           // no C++, o servidor chama por conta própria
}

void ARobo::OnRep_Baterias() {
  AoMudarBaterias.Broadcast(Baterias);        // a tela escuta
}
```

Esquecer o `Super::GetLifetimeReplicatedProps` é um clássico: as variáveis da classe-mãe param de viajar, e o personagem congela para os outros. O trecho precisa de um projeto; teste com dois jogadores.

Uma diferença importante: **no C++**, a função `OnRep_` só é chamada sozinha no cliente. No Blueprint, o nó de mudar a variável também a chama no servidor.

## O que viaja, em miniatura

Um servidor com três mudanças entre dois envios, em C++ comum:

```cpp replica.cpp
#include <print>
#include <string>
#include <vector>

struct Estado { int baterias = 0; int vida = 100; bool operator==(const Estado&) const = default; };

struct Cliente {
  std::string nome;
  Estado copia, recebido;                       // recebido: o último que o servidor lhe mandou
  void chegou(const Estado& novo) {
    if (novo.baterias != copia.baterias) std::println("    {}: OnRep_Baterias, era {} e agora é {}", nome, copia.baterias, novo.baterias);
    if (novo.vida != copia.vida) std::println("    {}: OnRep_Vida, era {} e agora é {}", nome, copia.vida, novo.vida);
    copia = novo;
  }
};

struct Servidor {
  Estado verdade;
  std::vector<Cliente> clientes{{"Ana", {}, {}}, {"Beto", {}, {}}};
  void enviar(int quadro) {
    std::println("envio no quadro {}", quadro);
    for (Cliente& c : clientes) {
      if (c.recebido == verdade) { std::println("    {}: nada mudou, nada vai", c.nome); continue; }
      c.recebido = verdade;
      c.chegou(verdade);
    }
  }
};

int main() {
  Servidor s;
  s.verdade.baterias = 1;
  s.verdade.vida = 40;
  s.verdade.vida = 100;                         // levou dano e curou antes do envio
  s.verdade.baterias = 2;
  s.enviar(1);
  s.enviar(2);
  s.clientes[1].copia.baterias = 99;            // Beto mexe na cópia dele
  s.enviar(3);
  std::println("Beto vê {}, a verdade é {}", s.clientes[1].copia.baterias, s.verdade.baterias);
}
```

```bash
g++ -std=c++23 -Wall -Wextra replica.cpp -o replica && ./replica
```

```text saída
envio no quadro 1
    Ana: OnRep_Baterias, era 0 e agora é 2
    Beto: OnRep_Baterias, era 0 e agora é 2
envio no quadro 2
    Ana: nada mudou, nada vai
    Beto: nada mudou, nada vai
envio no quadro 3
    Ana: nada mudou, nada vai
    Beto: nada mudou, nada vai
Beto vê 99, a verdade é 2
```

Três lições estão aí:

1. Ninguém viu a bateria 1 nem o dano que foi curado. Replicação leva **estado**, não história. Um efeito sonoro de dano pede um [RPC](/conceitos/rpcs-e-predicao-de-movimento-na-unreal).
2. Sem mudança, nada é enviado.
3. O Beto trapaceou só a própria tela, e **ficou** com ela errada, porque o servidor não sabe que a cópia mudou. Nunca escreva em variável replicada no cliente.

## Mandar só para quem precisa

```cpp Robo.cpp trecho
DOREPLIFETIME_CONDITION(ARobo, Municao, COND_OwnerOnly);    // só o dono vê a própria munição
```

| Condição | Vai para |
| --- | --- |
| (nenhuma) | Todos |
| `COND_OwnerOnly` | O dono |
| `COND_SkipOwner` | Todos, menos o dono |
| `COND_InitialOnly` | Todos, uma vez, na criação |

Esconder do adversário é também defesa: o que não foi enviado não pode ser lido por um programa de trapaça.

Há ainda a **relevância**: um Actor longe demais de um jogador deixa de ser enviado para ele, e some da máquina dele. `bAlwaysRelevant = true` obriga o envio, e deve ficar para coisas como o placar. A frequência por Actor também se ajusta, com `SetNetUpdateFrequency`.

## Não está replicando: a lista

| Confira | Por quê |
| --- | --- |
| A mudança acontece no servidor? | `HasAuthority()` tem de ser verdadeiro |
| `bReplicates` está ligado? | Sem ele, nada viaja |
| A linha `DOREPLIFETIME` existe? | A etiqueta sozinha não registra |
| O `Super` foi chamado? | Sem ele, a classe-mãe para |
| O componente também é replicado? | Ele tem a própria chave: `SetIsReplicatedByDefault(true)` |
| O objeto está longe? | Pode estar fora da relevância |

> [!nao] Iris
>
> A Unreal tem um segundo sistema de replicação, o **Iris**, feito para muitos jogadores e objetos. Na 5.9 ele é opcional e a documentação o marca como experimental; o padrão segue sendo o descrito aqui. As etiquetas e macros são quase as mesmas.

> [!atencao] Testar com uma pessoa
>
> Sozinho, você é servidor e cliente, e tudo funciona. No botão ao lado do **Play**, ponha **Number of Players** em 2 e **Net Mode** em *Play As Client* desde o primeiro dia. Metade dos defeitos de rede aparece ao olhar as duas janelas lado a lado.
