> [!definicao]
>
> Os três guardam itens e deixam ver **um só**: o próximo. Na **pilha** (`std::stack`), o próximo é o último que chegou. Na **fila** (`std::queue`), o que chegou primeiro. Na **fila de prioridade** (`std::priority_queue`), o mais importante.

> [!analogia] Pratos, padaria e pronto-socorro
>
> Na pilha de **pratos** limpos, pega-se o de cima, o último lavado. Na **padaria**, é por ordem de chegada. No **pronto-socorro**, quem chegou há três horas com um arranhão espera, e quem chegou agora com o braço quebrado entra. Três balcões, três ideias de "próximo".

```animacao
pratos-padaria-e-pronto-socorro-cpp
```

## Pilha: desfazer

```cpp desfazer.cpp
#include <print>
#include <stack>
#include <string>

int main() {
  std::stack<std::string> feitos;
  feitos.push("andou para a direita");
  feitos.push("empurrou a caixa");
  feitos.push("abriu a porta");

  for (int i = 0; i < 2; ++i) {
    std::println("desfaz: {}", feitos.top());
    feitos.pop();
  }
  std::println("ainda há {}", feitos.size());
}
```

```bash
g++ -std=c++23 -Wall -Wextra desfazer.cpp -o desfazer && ./desfazer
```

```text saída
desfaz: abriu a porta
desfaz: empurrou a caixa
ainda há 1
```

`top()` olha o de cima. `pop()` joga fora e **não devolve nada**. As telas do jogo também formam uma pilha: o menu de pausa por cima da partida, a confirmação por cima do menu.

## Fila: na ordem em que chegou

```cpp avisos.cpp
#include <print>
#include <queue>
#include <string>

int main() {
  std::queue<std::string> avisos;
  avisos.push("fase 1");
  avisos.push("nova conquista");
  avisos.push("bateria cheia");

  while (!avisos.empty()) {
    std::println("na tela: {} (faltam {})", avisos.front(), avisos.size() - 1);
    avisos.pop();
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra avisos.cpp -o avisos && ./avisos
```

```text saída
na tela: fase 1 (faltam 2)
na tela: nova conquista (faltam 1)
na tela: bateria cheia (faltam 0)
```

Aqui o próximo é `front()`. Eventos, mensagens de rede e pedidos de som passam por filas: quem produz põe no fim, quem consome tira do começo.

## Prioridade: o mais urgente

```cpp urgente.cpp
#include <functional>
#include <print>
#include <queue>
#include <string>
#include <vector>

struct Tarefa {
  int urgencia;
  std::string nome;
  auto operator<=>(const Tarefa&) const = default;
};

int main() {
  std::priority_queue<Tarefa> tarefas;
  tarefas.push({2, "tocar o som dos passos"});
  tarefas.push({9, "mostrar fim de jogo"});
  tarefas.push({5, "desenhar a explosão"});

  while (!tarefas.empty()) {
    std::println("{} {}", tarefas.top().urgencia, tarefas.top().nome);
    tarefas.pop();
  }

  std::priority_queue<int, std::vector<int>, std::greater<>> distancias;
  for (int d : {7, 3, 12, 1}) distancias.push(d);
  std::println("a menor: {}", distancias.top());
}
```

```bash
g++ -std=c++23 -Wall -Wextra urgente.cpp -o urgente && ./urgente
```

```text saída
9 mostrar fim de jogo
5 desenhar a explosão
2 tocar o som dos passos
a menor: 1
```

Por padrão sai o **maior**. Ele compara com `<`, que a struct ganhou pelo [operador nave espacial](/conceitos/comparar-com-o-operador-nave-espacial-em-cpp). Para sair o **menor**, diga `std::greater<>`, e para isso é preciso escrever também o contêiner de dentro. Achar o menor caminho em um mapa usa essa segunda forma, como em [Grafos e Dijkstra](/conceitos/grafos-e-dijkstra-no-mapa-do-jogo).

Por dentro há uma árvore guardada em um `vector`, chamada *heap*. Pôr e tirar custam poucas comparações: umas vinte com um milhão de itens.

## Lado a lado

| | `stack` | `queue` | `priority_queue` |
| --- | --- | --- | --- |
| Quem sai | O último | O primeiro | O maior |
| Olhar | `top()` | `front()`, `back()` | `top()` |
| Pôr e tirar | `push`, `pop` | `push`, `pop` | `push`, `pop` |
| Percorrer com `for` | Não | Não | Não |
| Construído sobre | `deque` | `deque` | `vector` |

Não dá para percorrer nem olhar o do meio, e isso é de propósito: a classe promete que ninguém fura a fila. Se você precisa espiar todos, use um `vector` ou um `deque` direto. As ideias por trás, sem C++, estão em [O que é uma pilha](/conceitos/o-que-e-uma-pilha) e [O que é uma fila](/conceitos/o-que-e-uma-fila).

## Esvaziar e empatar

- Não existe `clear()`. Troque por uma nova: `avisos = {};`.
- Dois itens com a mesma prioridade saem em ordem **qualquer**. Se a chegada importa no empate, guarde um número de ordem na struct.
- A prioridade de um item que já está dentro não pode mudar. O costume é pôr outra cópia com a prioridade nova e, ao tirar, ignorar a velha.

> [!nao] Por que pop não devolve
>
> Se devolvesse uma cópia e a cópia falhasse no caminho, o item já teria saído e estaria perdido. Separar o olhar do tirar evita isso, a mesma ideia das [garantias de segurança](/conceitos/garantias-de-seguranca-em-excecoes-em-cpp).

> [!atencao] Vazia não avisa
>
> `top()`, `front()` e `pop()` em um contêiner vazio são [comportamento indefinido](/conceitos/comportamento-indefinido-o-que-e-e-por-que-evitar-em-cpp): podem devolver lixo ou derrubar o programa. Pergunte `empty()` sempre.
