> [!definicao]
>
> **Ordenar** é pôr a lista em ordem por algum critério. **Buscar** em uma lista ordenada é muito mais rápido, porque cada comparação descarta metade dela. A biblioteca padrão tem os dois prontos.

> [!analogia] As cartas na mão
>
> Quem joga baralho arruma as cartas na mão antes de começar. Custa alguns segundos, uma vez. Depois, a cada rodada, o olho vai direto ao lugar do sete. Quem não arruma **procura de novo a cada jogada**. Em uma partida de duas rodadas, tanto faz. Em uma de cem, não.

```animacao
cartas-na-mao-cpp
```

## Ordenar

```cpp ordenar.cpp
#include <algorithm>
#include <functional>
#include <print>
#include <string>
#include <vector>

struct Recorde { std::string nome; int pontos; };

void mostrar(const std::vector<Recorde>& v) {
  for (const auto& r : v) std::print("{} {}  ", r.nome, r.pontos);
  std::println("");
}

int main() {
  std::vector<int> n{30, 5, 18};
  std::ranges::sort(n);
  std::println("{}", n);

  std::vector<Recorde> placar{{"Nina", 300}, {"Beto", 500}, {"Caio", 120}, {"Duda", 300}};
  std::ranges::sort(placar, {}, &Recorde::nome);
  mostrar(placar);

  std::ranges::stable_sort(placar, std::ranges::greater{}, &Recorde::pontos);
  mostrar(placar);
}
```

```bash
g++ -std=c++23 -Wall -Wextra ordenar.cpp -o ordenar && ./ordenar
```

```text saída
[5, 18, 30]
Beto 500  Caio 120  Duda 300  Nina 300  
Beto 500  Duda 300  Nina 300  Caio 120  
```

- `&Recorde::nome` é a **projeção**: ordene olhando este campo.
- `std::ranges::greater{}` inverte: o maior primeiro.
- `stable_sort` promete que empatados ficam **na ordem em que estavam**. Duda e Nina têm 300; como a lista vinha por nome, Duda continuou antes. O `sort` comum não promete isso.

Ordenar por dois critérios, em duas linhas: primeiro pelo menos importante, depois, com `stable_sort`, pelo mais importante. Ou em uma só, com [std::tie ou o operador `<=>`](/conceitos/comparar-com-o-operador-nave-espacial-em-cpp).

## Buscar

```cpp buscar.cpp
#include <algorithm>
#include <print>
#include <vector>

int main() {
  std::vector<int> ids{3, 8, 15, 21, 42, 57};

  std::println("tem 21? {}", std::ranges::binary_search(ids, 21));

  auto it = std::ranges::lower_bound(ids, 20);
  std::println("primeiro a partir de 20: {}", *it);

  int novo = 30;
  ids.insert(std::ranges::lower_bound(ids, novo), novo);
  std::println("{}", ids);
}
```

```bash
g++ -std=c++23 -Wall -Wextra buscar.cpp -o buscar && ./buscar
```

```text saída
tem 21? true
primeiro a partir de 20: 21
[3, 8, 15, 21, 30, 42, 57]
```

`lower_bound` acha o **primeiro que não é menor**. Serve para buscar e também para descobrir onde encaixar mantendo a ordem. Se todos forem menores, ele devolve `end()`: confira antes de usar `*it`.

Quantas comparações cada jeito faz em um milhão de itens? Conte:

```cpp contar.cpp
#include <algorithm>
#include <numeric>
#include <print>
#include <vector>

int main() {
  std::vector<int> v(1'000'000);
  std::iota(v.begin(), v.end(), 0);

  long uma_a_uma = 0, metade = 0;
  (void)std::ranges::find_if(v, [&](int x) { ++uma_a_uma; return x == 765'432; });
  (void)std::ranges::lower_bound(v, 765'432, [&](int a, int b) { ++metade; return a < b; });
  std::println("{} contra {}", uma_a_uma, metade);
}
```

```bash
g++ -std=c++23 -Wall -Wextra contar.cpp -o contar && ./contar
```

```text saída
765433 contra 20
```

O `(void)` diz ao compilador que o resultado foi ignorado de propósito. O funcionamento passo a passo está em [Busca binária](/conceitos/busca-binaria).

## Só os melhores

Mostrar os três primeiros do placar não exige ordenar dez mil nomes:

```cpp melhores.cpp
#include <algorithm>
#include <functional>
#include <print>
#include <vector>

int main() {
  std::vector<int> pontos{40, 90, 10, 70, 30, 85, 60};

  std::ranges::partial_sort(pontos, pontos.begin() + 3, std::ranges::greater{});
  std::println("{} {} {}", pontos[0], pontos[1], pontos[2]);

  std::ranges::nth_element(pontos, pontos.begin() + 3);
  std::println("o do meio: {}", pontos[3]);
}
```

```bash
g++ -std=c++23 -Wall -Wextra melhores.cpp -o melhores && ./melhores
```

```text saída
90 85 70
o do meio: 60
```

`partial_sort` garante as três primeiras casas e deixa o resto em qualquer ordem. `nth_element` garante **uma** casa: a quarta fica com o valor que estaria ali se tudo estivesse ordenado.

| Preciso de | Use |
| --- | --- |
| Tudo em ordem | `sort` |
| Tudo em ordem, respeitando empates | `stable_sort` |
| Os N primeiros, em ordem | `partial_sort` |
| O do meio, ou o décimo | `nth_element` |
| Só o maior | `max_element` |
| Saber se já está em ordem | `is_sorted` |

## Ordenar o jogo a cada quadro

Em um jogo visto de cima, quem está mais abaixo na tela é desenhado depois, para ficar na frente. Isso é um `sort` por `y` a cada quadro. Com mil objetos, o custo é pequeno. Com muitos mais, ordene **índices** em vez dos objetos inteiros, para mover números em vez de structs grandes.

> [!nao] Qual algoritmo há por dentro?
>
> O `std::sort` do GCC mistura três: quicksort, heapsort para os casos ruins e insertion sort para pedaços pequenos. O conjunto se chama introsort. Quer ver cada um funcionando? A enciclopédia tem artigos com animação de todos.

> [!atencao] A comparação precisa ser coerente
>
> Uma regra como `a.pontos <= b.pontos`, com **igual**, diz que dois empatados vêm um antes do outro ao mesmo tempo. Isso é [comportamento indefinido](/conceitos/comportamento-indefinido-o-que-e-e-por-que-evitar-em-cpp), e o `sort` pode ler fora da lista. Use sempre `<` ou `>`, sem o igual.
