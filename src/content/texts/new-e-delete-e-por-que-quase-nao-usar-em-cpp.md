> [!definicao]
>
> **`new`** pega um pedaço do heap, constrói um objeto nele e entrega o endereço. **`delete`** destrói o objeto e devolve o pedaço. Os dois são a base de tudo o que virá, e são também a maior fonte de erros do C++ antigo.

> [!analogia] A mesa alugada para a festa
>
> Você aluga uma mesa para a festa. O contrato é claro: **quem pegou, devolve**. Se esquecer, paga aluguel para sempre. Se devolver **duas vezes**, a loja leva a mesa de outro cliente. Se continuar usando depois de devolver, está servindo bolo na mesa alheia. Uma mesa, tudo bem. Agora imagine **mil mesas**, e dez pessoas da família, cada uma achando que a outra devolveu.

```animacao
mesa-alugada-cpp
```

## Como funciona

```cpp aluguel.cpp
#include <print>

struct Robo {
  int vida = 100;
  Robo() { std::println("monta o robô"); }
  ~Robo() { std::println("desmonta o robô"); }
};

int main() {
  Robo* r = new Robo;
  r->vida -= 10;
  std::println("vida {}", r->vida);
  delete r;

  int* notas = new int[3]{7, 8, 9};
  std::println("{}", notas[1]);
  delete[] notas;
}
```

```bash
g++ -std=c++23 -Wall -Wextra aluguel.cpp -o aluguel && ./aluguel
```

```text saída
monta o robô
vida 90
desmonta o robô
8
```

| Pegou com | Devolva com |
| --- | --- |
| `new Robo` | `delete r` |
| `new int[3]` | `delete[] notas`, com colchetes |
| `std::make_unique<Robo>()` | Nada: ele devolve sozinho |

## Tropeço 1: esqueceu de devolver

```cpp vaza.cpp
#include <print>

struct Fase {
  int casas[1000];
};

bool carregar(int numero) {
  Fase* fase = new Fase{};
  if (numero > 10) return false;
  fase->casas[0] = numero;
  delete fase;
  return true;
}

int main() {
  carregar(3);
  carregar(99);
  std::println("parece tudo certo");
}
```

```bash
g++ -std=c++23 -Wall -Wextra -g -fsanitize=address vaza.cpp -o vaza && ./vaza
```

```text saída
parece tudo certo
ERROR: LeakSanitizer: detected memory leaks
Direct leak of 4000 byte(s) in 1 object(s) allocated from:
    #1 0x… in carregar(int) vaza.cpp:8
SUMMARY: AddressSanitizer: 4000 byte(s) leaked in 1 allocation(s).
```

Essas são as linhas principais do relatório. O `delete` está lá. Só que o `return false` saiu **antes** dele. Quatro mil bytes ficaram alugados para sempre. Em um jogo que tenta carregar fases a noite toda, isso cresce até o sistema encerrar o programa.

Uma exceção no meio da função faz o mesmo estrago, e nem aparece na leitura.

## Os outros três

| Tropeço | Código | O que acontece |
| --- | --- | --- |
| Devolver duas vezes | `delete p; delete p;` | *Double free*: o programa cai ou corrompe a memória |
| Usar depois | `delete p; p->vida = 1;` | *Use after free*: mexe no que já é de outro |
| Trocar os pares | `new int[3]` com `delete p` | Comportamento indefinido |

Exemplos de cada um, com o relatório das ferramentas, estão em [Erros clássicos](/conceitos/erros-classicos-vazamento-uso-apos-liberar-em-cpp).

## O mesmo programa, sem aluguel

```cpp certo.cpp
#include <memory>
#include <print>

struct Fase {
  int casas[1000];
  ~Fase() { std::println("  devolveu a fase"); }
};

bool carregar(int numero) {
  auto fase = std::make_unique<Fase>();
  if (numero > 10) return false;
  fase->casas[0] = numero;
  return true;
}

int main() {
  std::println("fase 3: {}", carregar(3));
  std::println("fase 99: {}", carregar(99));
}
```

```bash
g++ -std=c++23 -Wall -Wextra certo.cpp -o certo && ./certo
```

```text saída
  devolveu a fase
fase 3: true
  devolveu a fase
fase 99: false
```

Todos os caminhos devolvem, inclusive os que você ainda vai inventar. A memória pertence a um objeto comum, e objetos comuns morrem na chave que fecha. É [RAII](/conceitos/raii-em-cpp).

## O que usar no lugar

```ramos
Por que você ia escrever new?
Preciso de uma lista -> vector
Preciso de um texto -> string
Preciso de um objeto no heap, com um dono -> make_unique
Vários donos de verdade -> make_shared
Devolver um objeto de uma função -> Devolva por valor
```

## Onde você ainda vai ver new

- **Código antigo.** Saber ler é obrigatório.
- **Dentro de estruturas** que gerenciam a própria memória, como um [alocador](/conceitos/alocadores-arena-pool-e-stack-em-cpp).
- **Em frameworks com dono próprio.** No Qt, um botão recebe a janela como mãe, e ela o destrói. Na Unreal, objetos do jogo se criam com funções da engine, como `NewObject`, e um coletor cuida deles.

> [!nao] E o malloc?
>
> `malloc` e `free` vêm do C. Eles pegam e devolvem bytes, sem construir nem destruir o objeto. Nunca misture: o que veio de `new` não volta com `free`.

> [!atencao] Uma regra para o projeto
>
> Procure por `delete` no seu código. Cada um que aparecer fora de uma classe de baixo nível é uma pergunta: por que não é um `unique_ptr`? Em projetos novos, a resposta costuma ser "por nenhum motivo".
