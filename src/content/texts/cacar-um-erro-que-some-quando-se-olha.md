> [!definicao]
>
> Um **heisenbug** é um defeito que muda ou desaparece quando você tenta observá-lo. Acontece no jogo pronto e não acontece no depurador. O apelido brinca com o físico Werner Heisenberg. Não há mistério: **observar mudou alguma condição** de que o defeito depende.

> [!analogia] O barulho do carro
>
> O carro faz um **téc-téc** há uma semana. Você leva ao mecânico, e o barulho some. Ele dá a volta no quarteirão: nada. Aí pergunta: "acontece frio ou quente? Com o porta-malas cheio? Na lombada?". Era só **de manhã, com o motor frio**. No caminho até a oficina, o motor esquentava. Não era birra, era uma condição.

```animacao
barulho-do-carro-cpp
```

## Ver acontecer

Um erro de verdade, pequeno: um campo sem valor inicial.

```cpp chefe.cpp
#include <cstdio>
#include <cstring>
#include <new>

struct Chefe {
  int vida = 100;
  int furia;                                   // esqueceram o valor inicial
};

alignas(Chefe) static unsigned char vaga[sizeof(Chefe)];

Chefe* nascer() { return new (vaga) Chefe; }   // reaproveita a mesma vaga

int main() {
  Chefe* primeiro = nascer();
  std::printf("primeiro chefe: fúria %d\n", primeiro->furia);
  primeiro->furia = 80;
  primeiro->~Chefe();

  Chefe* segundo = nascer();
  std::printf("segundo chefe: fúria %d\n", segundo->furia);
}
```

```bash
g++ -std=c++23 -O0 chefe.cpp -o chefe && ./chefe
```

```text saída
primeiro chefe: fúria 0
segundo chefe: fúria 80
```

Na primeira luta, tudo certo: a memória nova veio zerada, **por sorte**. Na segunda, o chefe já nasce furioso, com a raiva do anterior. O testador que abre o jogo direto na luta nunca vê. Quem perde e tenta de novo vê sempre. E o relato chega assim: "às vezes o chefe fica impossível".

## Por que ele foge

| Você faz | O que muda |
| --- | --- |
| Roda no depurador | O tempo entre as threads, e às vezes o preenchimento da memória |
| Põe um `printf` | Atrasa uma thread, e a corrida deixa de acontecer |
| Compila em Debug | Variáveis ficam na memória, em outra posição, sem otimização |
| Liga o AddressSanitizer | Os blocos mudam de lugar e ganham folga em volta |
| Começa por outra fase | A memória tem outro passado |

Cada linha é também uma **pista**. Some com um atraso? Suspeite de threads. Só em Release? Variável sem valor ou [comportamento indefinido](/conceitos/comportamento-indefinido-o-que-e-e-por-que-evitar-em-cpp).

## Passo 1: fazer acontecer mais

Não procure a causa de algo que aparece uma vez por dia. Mude as condições até aparecer **sempre**:

- repita o trecho mil vezes em um laço, com sementes diferentes;
- para suspeita de thread, use **mais** threads que núcleos e espalhe esperas curtas;
- para suspeita de memória, encha cada variável esquecida com um valor **horrível**.

O GCC e o Clang fazem a última sozinhos:

```bash
g++ -std=c++23 -O2 -ftrivial-auto-var-init=pattern jogo.cpp -o jogo
```

Ela preenche as variáveis **locais**. Para objetos criados em uma vaga reaproveitada, como o nosso chefe, pinte você mesmo ao devolver:

```cpp
void morrer(Chefe* c) { c->~Chefe(); std::memset(static_cast<void*>(c), 0xDD, sizeof(Chefe)); }
```

Agora a fúria errada vale `-572662307`, e o defeito pula na cara na primeira repetição. É o que a versão Debug do Visual Studio faz, com aqueles [números que são recados](/conceitos/depurar-no-visual-studio).

## Passo 2: chamar o vigia certo

| Suspeita | Ferramenta |
| --- | --- |
| Variável sem valor | `-Wall -O2`, Valgrind, MemorySanitizer |
| Memória estragada | AddressSanitizer, watchpoint |
| Corrida entre threads | ThreadSanitizer |
| Conta fora do limite | UBSan |

No nosso caso, o Valgrind conhece cada byte que nunca recebeu valor:

```bash
g++ -std=c++23 -g -O0 heap.cpp -o heap      # o mesmo Chefe, criado com new
valgrind ./heap
```

```text saída
Conditional jump or move depends on uninitialised value(s)
   at 0x…: main (heap.cpp:10)
 Uninitialised value was created by a heap allocation
   by 0x…: main (heap.cpp:9)
vida 100
```

Ele aponta a linha do `if` e, com `--track-origins=yes`, também a do `new` de onde veio o lixo.

## Passo 3: anotar sem atrapalhar

Um `printf` custa muito e muda o tempo. Guarde os acontecimentos em uma **lista na memória**, sem trava e sem disco, e só escreva quando o erro aparecer. É a caixa-preta mostrada em [Logs em uma engine](/conceitos/logs-em-uma-engine). Pontos que [só anotam](/conceitos/pontos-de-parada-que-ajudam-de-verdade) também mexem menos do que uma parada.

Melhor ainda é uma [partida gravada](/conceitos/gravar-e-repetir-uma-partida): o defeito raro vira um arquivo que o repete.

## Passo 4: cortar ao meio

Funcionava na versão 400 e falha na 500. Teste a 450. Falhou? A 425. Em sete testes, você chega à mudança culpada entre cem. O Git faz as contas com `git bisect`.

O mesmo vale dentro do jogo. Desligue metade dos sistemas: som, partículas, IA. O defeito continua? Está na outra metade. Divida de novo.

**O método inteiro**

```fluxo
Anotar tudo do relato | Versão, aparelho, tempo de jogo, o que fez antes
Repetir | Até acontecer em metade das tentativas, pelo menos
Uma hipótese por vez | "Se for X, então mudar Y faz sumir"
Testar a hipótese | E escrever o resultado, mesmo o negativo
Explicar | Só acaba quando você sabe dizer POR QUE acontecia
```

> [!atencao] Sumiu, então está consertado
>
> Você acrescenta uma linha qualquer, e o defeito desaparece. A tentação é fechar a tarefa. Se você não sabe explicar por que aquela linha resolve, só **mudou o defeito de lugar**. Ele volta, em outro aparelho, na semana do lançamento.
