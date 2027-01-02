> [!definicao]
>
> **`std::deque`** (diz-se "déqui") é uma fila de blocos de memória que cresce **pelas duas pontas**. **`std::list`** é uma **lista ligada**: cada item mora em um lugar qualquer e guarda o endereço do anterior e do próximo.

> [!analogia] A roda de mãos dadas
>
> Na ciranda, cada criança segura a mão de duas. Para entrar alguém, **dois** soltam as mãos, a nova criança segura, e ninguém mais se mexe. Mas para achar a **sétima** criança não há número no chão: é preciso começar de uma e ir contando, mão por mão. E elas podem estar espalhadas pelo pátio inteiro.

```animacao
roda-de-maos-dadas-cpp
```

## deque: as duas pontas

O rastro de Faísca mostra as últimas quatro posições. Entra uma na frente, sai uma atrás:

```cpp rastro.cpp
#include <deque>
#include <print>

int main() {
  std::deque<int> rastro;
  for (int x = 1; x <= 7; ++x) {
    rastro.push_front(x);
    if (rastro.size() > 4) rastro.pop_back();
  }
  std::println("{}", rastro);
  std::println("posição anterior: {}", rastro[1]);
}
```

```bash
g++ -std=c++23 -Wall -Wextra rastro.cpp -o rastro && ./rastro
```

```text saída
[7, 6, 5, 4]
posição anterior: 6
```

Um `std::vector` não tem `push_front`: pôr no começo empurraria todos. O `deque` guarda vários blocos e uma lista de onde estão. Quando a ponta enche, ele acrescenta um bloco, sem mudar os outros de lugar. Por isso `push_front` e `push_back` **não invalidam referências** aos itens que já estavam lá.

## list: encaixar no meio

```cpp ciranda.cpp
#include <iterator>
#include <list>
#include <print>
#include <string>

int main() {
  std::list<std::string> roda{"Nina", "Beto", "Caio"};

  auto aqui = std::next(roda.begin());
  roda.insert(aqui, "Duda");
  std::println("{}", roda);

  std::string& beto = *aqui;
  roda.push_front("Lia");
  roda.remove("Caio");
  std::println("{} e {}", roda, beto);

  std::list<std::string> outra{"Téo", "Iara"};
  roda.splice(roda.end(), outra);
  std::println("{} | sobrou {}", roda, outra);
}
```

```bash
g++ -std=c++23 -Wall -Wextra ciranda.cpp -o ciranda && ./ciranda
```

```text saída
["Nina", "Duda", "Beto", "Caio"]
["Lia", "Nina", "Duda", "Beto"] e Beto
["Lia", "Nina", "Duda", "Beto", "Téo", "Iara"] | sobrou []
```

- `std::next(x)` é um passo adiante. Não há `roda[1]`.
- A referência `beto` continuou valendo depois de entrar e sair gente. Na `list`, **ninguém muda de lugar**.
- `splice` passa os itens de uma lista para outra trocando só as mãos dadas. Nenhum texto foi copiado.

## Então list é melhor para o meio?

A teoria diz que sim. Agora a medição: inserir em ordem, procurando o lugar a cada vez, que é o caso real.

```cpp mede.cpp
#include <chrono>
#include <list>
#include <print>
#include <random>
#include <vector>

template <typename Conteiner>
double ordenar_inserindo(int quantos) {
  std::mt19937 sorte(7);
  Conteiner c;
  auto inicio = std::chrono::steady_clock::now();
  for (int i = 0; i < quantos; ++i) {
    int novo = static_cast<int>(sorte() % 1'000'000);
    auto it = c.begin();
    while (it != c.end() && *it < novo) ++it;
    c.insert(it, novo);
  }
  std::chrono::duration<double, std::milli> tempo = std::chrono::steady_clock::now() - inicio;
  return tempo.count();
}

int main() {
  double v = ordenar_inserindo<std::vector<int>>(20'000);
  double l = ordenar_inserindo<std::list<int>>(20'000);
  std::println("vector ganhou? {}", v < l);
  std::println("a list levou mais que o triplo? {}", l > 3 * v);
}
```

```bash
g++ -std=c++23 -O2 mede.cpp -o mede && ./mede
```

```text saída
vector ganhou? true
a list levou mais que o triplo? true
```

O `vector` empurrou milhares de itens a cada inserção e mesmo assim ganhou com folga. Achar o lugar custa mais do que encaixar. No `vector`, os itens estão encostados, e o processador carrega vários de uma vez. Na `list`, cada passo é uma viagem a outro canto da memória. Os detalhes estão em [Cache da CPU e localidade](/conceitos/cache-da-cpu-e-localidade-em-cpp).

Os tempos mudam de máquina para máquina. Por isso o programa só mostra a comparação.

## Lado a lado

| | `vector` | `deque` | `list` |
| --- | --- | --- | --- |
| Índice `c[i]` | Imediato | Quase imediato | Não tem |
| Pôr no fim | Rápido | Rápido | Rápido |
| Pôr no começo | Lento | Rápido | Rápido |
| Encaixar no meio | Empurra todos | Empurra metade | Rápido, **depois** de achar o lugar |
| Percorrer | O mais rápido | Perto | O mais lento |
| Memória extra por item | Nenhuma | Pouca | Dois ponteiros |
| Endereços continuam valendo | Não | Ao entrar pelas pontas, sim | Sim, até o item sair |

## Quando cada um tem vez

```ramos
De onde os itens entram e saem?
Só do fim -> vector
Das duas pontas -> deque
De qualquer lugar, e os endereços não podem mudar -> list, se a medição confirmar
De qualquer lugar, e a ordem não importa -> vector, trocando com o último
```

O último caso é muito comum em jogos e tem um truque próprio, em [Remover elementos](/conceitos/remover-elementos-erase-if-e-a-troca-com-o-ultimo-em-cpp).

> [!nao] E a forward_list?
>
> `std::forward_list` segura só uma mão: cada item conhece o próximo, e não o anterior. Economiza um ponteiro por item e só anda para a frente. É rara.

> [!atencao] "Lista ligada é rápida"
>
> Essa frase vem de quando buscar um dado na memória custava o mesmo que uma conta. Hoje custa centenas de vezes mais. Escolha `vector`, meça, e só então troque.
