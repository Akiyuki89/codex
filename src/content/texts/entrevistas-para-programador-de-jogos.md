> [!definicao]
>
> A entrevista em jogos costuma ter quatro partes: uma conversa, perguntas de **C++**, um pouco de **matemática** e um exercício. E quase sempre alguém abre o seu projeto e pergunta: "por que você fez assim?"

> [!analogia] A prova do carpinteiro
>
> O seu Tião não pergunta a história da madeira. Ele entrega uma tábua e um serrote, e **olha as mãos**. Mede antes de cortar? Percebe o nó? Um corte torto com uma boa explicação passa. Um corte perfeito que a pessoa não sabe repetir, não.

```animacao
prova-do-carpinteiro-cpp
```

## C++

| Pergunta | Resposta em trinta segundos |
| --- | --- |
| Pilha e heap? | A pilha é automática e rápida, some no fim da função. O heap dura o quanto você mandar, e custa mais |
| Ponteiro e referência? | O ponteiro pode ser nulo e mudar de alvo. A referência, não |
| `unique_ptr` e `shared_ptr`? | Um dono, ou vários contados. Comece pelo primeiro |
| O que é RAII? | Quem nasce pega o recurso, e quem morre devolve |
| Para que destrutor virtual? | Apagar pelo ponteiro da base chama o destrutor certo |
| `vector` ou `list`? | `vector`, quase sempre. Vizinho na memória é mais rápido |
| Quando um `vector` invalida ponteiros? | Quando cresce e se muda de lugar |

E uma para ler. O que aparece?

```cpp leia.cpp
#include <iostream>
#include <vector>
#include <memory>

struct Peca {
    int id;
    Peca(int i) : id{i} { std::cout << "+" << id << ' '; }
    ~Peca() { std::cout << "-" << id << ' '; }
};

int main() {
    Peca a{1};
    {
        auto b = std::make_unique<Peca>(2);
        Peca c{3};
    }
    std::vector<int> v;
    v.reserve(2); v.push_back(7);
    int* p = &v[0];
    v.push_back(8);
    std::cout << "| " << *p << ' ';
    std::cout << "| " << sizeof(Peca) << ' ' << (7 / 2) << ' ' << (-7 % 3) << " | ";
}
```

```bash
g++ leia.cpp -o leia && ./leia
```

```text saída
+1 +2 +3 -3 -2 | 7 | 4 3 -1 | -1 
```

Quem morre primeiro é o **último** a nascer. E o ponteiro `p` só continua válido porque o `reserve(2)` já tinha guardado lugar.

## Matemática

| Pergunta | Caminho |
| --- | --- |
| O inimigo está na minha frente? | Produto escalar com a direção: maior que zero |
| Está dentro do meu cone de visão? | Escalar dos vetores normalizados, comparado ao cosseno da metade do ângulo |
| À esquerda ou à direita? | O sinal do produto vetorial |
| Distância sem raiz? | Compare os **quadrados** |
| Como andar igual em qualquer máquina? | Multiplique pelo tempo do quadro |

## Situação

**"O jogo cai uma vez por hora. O que você faz?"** Pego o relatório da queda e a pilha de chamadas. Procuro o que é comum aos casos. Tento repetir com os *sanitizers* ligados. Conserto, e deixo um teste ou um aviso no lugar.

**"Está a 40 quadros por segundo."** Primeiro: é processador ou placa de vídeo? Baixo a resolução. Mudou? É placa. Não mudou? É processador. Só então abro o medidor.

## O exercício

Pode ser um jogo pequeno em alguns dias. Combine o tempo, entregue **menos e terminado**, com um `LEIAME` que diz o que ficou de fora e por quê. Teste que pede semanas de trabalho sem pagar é um aviso sobre a empresa.

## Pergunte também

O que a pessoa desta vaga vai fazer no primeiro mês? Como foi o último trimestre antes de um lançamento? Quem usa a ferramenta que eu faria?

> [!nao] Não sei
>
> "Não sei. Eu começaria olhando tal coisa" é uma resposta forte. Inventar, diante de quem sabe, encerra a conversa.

> [!atencao] Treine falando
>
> Explique o seu projeto a alguém que não programa, em dois minutos, três vezes. Na terceira sai bem. Essa é a pergunta que **sempre** vem.
