> [!definicao]
>
> Todo contêiner guarda itens. A diferença é **quais operações são baratas**. Para escolher, descubra o que o programa faz **mais vezes** com aquela lista, e pegue o que é bom nisso.

> [!analogia] As vasilhas da cozinha
>
> Arroz vai no pote grande, tempero no vidrinho, sopa na panela. Ninguém guarda sopa em peneira, por mais bonita que ela seja. E na dúvida, a tigela comum resolve quase tudo. A pergunta nunca é "qual vasilha é a melhor?". É "**o que eu vou pôr, e como vou tirar?**".

```animacao
vasilhas-da-cozinha-cpp
```

## O caminho

```ramos
O que você mais faz com os itens?
Percorro todos, ou pego pela posição -> vector
A quantidade é fixa e conhecida -> array
Procuro por um nome ou id, e a ordem não importa -> unordered_map
Procuro, e preciso deles em ordem ou do vizinho mais perto -> map
Monto uma vez e só consulto -> flat_map
Só quero saber se já tem -> unordered_set, ou bitset se forem números pequenos
Ponho em uma ponta e tiro na outra -> queue, ou anel de tamanho fixo
Quero sempre o mais urgente -> priority_queue
```

## O custo de cada um

| | Achar pela posição | Achar pela chave | Pôr no fim | Pôr no meio | Em ordem |
| --- | --- | --- | --- | --- | --- |
| [array](/conceitos/array-e-span-em-cpp) | Imediato | Olha todos | Não cresce | Não cresce | Não |
| [vector](/conceitos/vector-em-cpp) | Imediato | Olha todos | Imediato | Empurra | Não |
| [deque](/conceitos/deque-e-list-em-cpp) | Imediato | Olha todos | Imediato, nas duas pontas | Empurra | Não |
| [list](/conceitos/deque-e-list-em-cpp) | Anda até lá | Olha todos | Imediato | Imediato, já estando no lugar | Não |
| [map, set](/conceitos/map-e-set-em-cpp) | Não tem | Uns 20 passos em um milhão | Conforme a chave | 20 passos | Sim |
| [flat_map](/conceitos/flat-map-e-flat-set-em-cpp) | Não tem | 20 passos, e mais perto | Conforme a chave | Empurra | Sim |
| [unordered_map](/conceitos/unordered-map-e-unordered-set-em-cpp) | Não tem | Um passo | Um passo | Não se aplica | Não |

"Um milhão" e "20 passos" são a medida de como o custo cresce. A linguagem para falar disso com precisão é a [notação Big O](/conceitos/complexidade-big-o).

## Poucos itens mudam tudo

A tabela descreve o que acontece com **muitos**. Com poucos, o `vector` percorrido do começo ao fim costuma ganhar de quem faz contas:

```cpp poucos.cpp
#include <algorithm>
#include <chrono>
#include <print>
#include <unordered_map>
#include <utility>
#include <vector>

double medir(int itens) {
  std::vector<std::pair<int, int>> lista;
  std::unordered_map<int, int> tabela;
  for (int i = 0; i < itens; ++i) {
    lista.push_back({i * 37, i});
    tabela[i * 37] = i;
  }
  const int vezes = 2'000'000 / itens + 100'000;
  long soma = 0;
  auto cronometrar = [&](auto&& achar) {
    auto inicio = std::chrono::steady_clock::now();
    for (int v = 0; v < vezes; ++v) soma += achar((v % itens) * 37);
    return std::chrono::duration<double>(std::chrono::steady_clock::now() - inicio).count();
  };
  double l = cronometrar([&](int c) { return std::ranges::find(lista, c, &std::pair<int, int>::first)->second; });
  double t = cronometrar([&](int c) { return tabela.find(c)->second; });
  return soma >= 0 ? l / t : 0;
}

int main() {
  double quatro = medir(4), mil = medir(1000);
  std::println("com 4 itens, o vector ganha?    {}", quatro < 1);
  std::println("com 1000 itens, o vector ganha? {}", mil < 1);
}
```

```bash
g++ -std=c++23 -O2 poucos.cpp -o poucos && ./poucos
```

```text saída
com 4 itens, o vector ganha?    true
com 1000 itens, o vector ganha? false
```

Onde fica a virada depende da máquina e do tipo da chave. Para uma dúzia de itens na mochila, não se preocupe: use o que deixar o código mais claro.

## Em um jogo

| O que guardar | Contêiner | Por quê |
| --- | --- | --- |
| Inimigos da fase | `vector` | Todos são atualizados a cada quadro |
| Balas e partículas | `vector` com [troca pelo último](/conceitos/remover-elementos-erase-if-e-a-troca-com-o-ultimo-em-cpp) | Entram e saem muitas, sem ordem |
| Casas do mapa | `vector` com linha e coluna | [Grade](/conceitos/mdspan-grades-e-matrizes-em-cpp) encostada |
| Texturas por nome | `unordered_map` | Muitas buscas, sem ordem |
| Preços e níveis | `flat_map` | Montados uma vez, lidos sempre |
| Últimos 60 tempos de quadro | [Anel](/conceitos/fila-circular-feita-a-mao-em-cpp) | Tamanho fixo |
| Conquistas | `bitset` | Sim ou não, com nome |
| Tarefas por urgência | `priority_queue` | Só interessa a próxima |
| Quatro direções | `array` | Nunca muda |

## Duas vasilhas para a mesma comida

Às vezes há duas perguntas frequentes: desenhar todos **e** achar pelo id. Use os dois: um `vector` com os objetos e um `unordered_map` do id para a posição. O preço é manter os dois combinados, e por isso esconda a dupla dentro de uma classe, com `adicionar` e `remover`. O restante do programa não precisa saber.

## Trocar depois

Esconder o contêiner em uma classe também deixa a decisão barata. Se `Fase` oferece `para_cada` e `achar`, trocar `vector` por outro mexe em **um arquivo**. Um apelido ajuda no mesmo sentido: `using Precos = std::flat_map<std::string, int>;`.

> [!nao] E os que não estão aqui?
>
> Bibliotecas de fora trazem variações: mapas com hash mais rápidos, vetores que guardam os primeiros itens sem usar o heap. O C++26 traz `std::inplace_vector`, com limite fixo e sem heap; pela documentação, o GCC 16 já o inclui. Só procure depois de medir e achar o problema.

> [!atencao] Escolher pela fama
>
> "Hash é O(1), então é sempre melhor" leva gente a guardar cinco itens em uma tabela e a percorrer, a cada quadro, um contêiner feito para buscar. Olhe o que o **seu** laço faz mil vezes por segundo.
