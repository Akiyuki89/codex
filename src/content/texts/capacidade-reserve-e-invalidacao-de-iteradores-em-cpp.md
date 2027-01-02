> [!definicao]
>
> Um `std::vector` tem dois números: **`size`**, quantos itens existem, e **`capacity`**, quantos cabem no espaço atual. Quando os dois se igualam e chega mais um, ele arranja um espaço maior, **leva todos** e larga o antigo. Quem guardava um endereço do lugar antigo fica com um endereço inválido.

> [!analogia] O grupo que muda de mesa
>
> Cinco amigos ocupam uma mesa de cinco. Chega a sexta. O garçom não serra a mesa: ele leva **todo mundo** para uma de dez. O sétimo já encontra lugar. Mas o entregador que anotou "pizza para a **mesa 4**" chega lá e encontra outra família.

```animacao
grupo-muda-de-mesa-cpp
```

## Ver a mudança

```cpp cresce.cpp
#include <print>
#include <vector>

int main() {
  std::vector<int> v;
  auto antes = v.capacity();
  for (int i = 1; i <= 100; ++i) {
    v.push_back(i);
    if (v.capacity() != antes) {
      std::println("com {:>3} itens, cabem {}", v.size(), v.capacity());
      antes = v.capacity();
    }
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra cresce.cpp -o cresce && ./cresce
```

```text saída
com   1 itens, cabem 1
com   2 itens, cabem 2
com   3 itens, cabem 4
com   5 itens, cabem 8
com   9 itens, cabem 16
com  17 itens, cabem 32
com  33 itens, cabem 64
com  65 itens, cabem 128
```

No GCC, o espaço **dobra** a cada mudança. Outros compiladores usam outro fator. Dobrar parece exagero e é o que torna o `push_back` barato: em cem itens houve oito mudanças, e em um milhão seriam umas vinte.

## Avisar antes

Se você sabe mais ou menos quantos virão, reserve:

```cpp reserva.cpp
#include <print>
#include <vector>

struct Bala {
  float x = 0, y = 0;
  Bala() = default;
  Bala(const Bala& o) : x(o.x), y(o.y) { ++copias; }
  inline static int copias = 0;
};

int main() {
  std::vector<Bala> sem;
  for (int i = 0; i < 1000; ++i) sem.push_back(Bala{});
  std::println("sem reserve: {} cópias", Bala::copias);

  Bala::copias = 0;
  std::vector<Bala> com;
  com.reserve(1000);
  for (int i = 0; i < 1000; ++i) com.push_back(Bala{});
  std::println("com reserve: {} cópias", Bala::copias);
  std::println("tamanho {}, capacidade {}", com.size(), com.capacity());
}
```

```bash
g++ -std=c++23 -Wall -Wextra reserva.cpp -o reserva && ./reserva
```

```text saída
sem reserve: 2023 cópias
com reserve: 1000 cópias
tamanho 1000, capacidade 1000
```

As mil cópias inevitáveis são as de entrada. As outras são mudanças de mesa. Em um jogo, a lista de balas é reservada **ao carregar a fase**, e nenhum quadro paga por isso.

Não confunda os dois primos:

| | `reserve(1000)` | `resize(1000)` |
| --- | --- | --- |
| Muda | A capacidade | O tamanho |
| Cria itens | Não. A lista continua vazia | Sim, mil itens zerados |
| Depois | `push_back` | `v[i] = ...` |

`v.reserve(1000); v[0] = 5;` é um erro: o espaço existe, o item não.

## O endereço velho

```cpp velho.cpp
#include <print>
#include <string>
#include <vector>

struct Inimigo { std::string nome; int vida; };

int main() {
  std::vector<Inimigo> fase{{"chefe", 500}, {"drone", 10}};
  Inimigo& alvo = fase[0];

  fase.push_back({"aspirador", 30});
  alvo.vida -= 50;
  std::println("{}", fase[0].vida);
}
```

```bash
g++ -std=c++23 -g -fsanitize=address velho.cpp -o velho && ./velho
```

```text saída
ERROR: AddressSanitizer: heap-use-after-free
    in main velho.cpp:12
```

`alvo` era uma referência para o item na mesa antiga. O `push_back` mudou a lista de lugar, e o golpe foi dado em memória devolvida. "heap-use-after-free" é isso: uso depois de liberar. A linha 12 é a do golpe.

Sem o sanitizer, o programa pode imprimir 500, ou 450 por sorte, ou cair.

## O que deixa de valer

| Operação | O que fica inválido |
| --- | --- |
| `push_back`, `insert`, sem espaço sobrando | **Tudo**: referências, ponteiros, iteradores |
| `push_back` com espaço sobrando | Só o `end()` |
| `insert` no meio com espaço sobrando | Da posição inserida em diante |
| `erase` | Da posição apagada em diante |
| `clear` | Tudo |
| `swap` ou mover a lista | Nada: continuam valendo, agora na outra lista |

## Guardar de outro jeito

```ramos
Preciso lembrar de um item da lista. Como?
A lista só cresce no fim -> Guarde o índice: fase[alvo] sobrevive à mudança
Itens também são apagados -> Índice mais uma geração, ou um id que se procura
O endereço precisa ser fixo para sempre -> Lista de unique_ptr: muda a ficha, não o objeto
O uso termina antes de qualquer mudança -> Referência, sem problema
```

O par índice e geração é muito usado em engines, e aparece em [Arquétipos e conjuntos esparsos](/conceitos/arquetipos-e-conjuntos-esparsos).

> [!nao] Devolver espaço
>
> Apagar itens **não** diminui a capacidade. Depois de uma fase com dez mil partículas, o espaço continua reservado. Quase sempre isso é bom, porque a próxima fase vai usar. Para pedir de volta, `v.shrink_to_fit()`; a biblioteca pode não atender.

> [!atencao] reserve dentro do laço
>
> Chamar `v.reserve(v.size() + 1)` antes de cada `push_back` estraga a conta de dobrar: a lista passa a mudar de lugar **a cada item**. Reserve uma vez, com o total.
