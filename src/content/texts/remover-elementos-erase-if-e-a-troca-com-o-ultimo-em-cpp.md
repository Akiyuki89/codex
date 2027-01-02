> [!definicao]
>
> Remover do meio de um `std::vector` deixa um buraco, e os itens precisam continuar encostados. Há dois jeitos de tapá-lo: **empurrar** todos os seguintes, mantendo a ordem, ou **trazer o último** para a vaga, sem manter.

> [!analogia] A cadeira vazia na fila
>
> No cinema, alguém do meio da fileira foi embora. Para não sobrar cadeira vazia, ou **todos à direita pulam uma**, na mesma ordem, ou **quem está na ponta** levanta e vem sentar no lugar. Na primeira, vinte pessoas se mexem. Na segunda, uma. Só que ela agora está ao lado de quem não conhece.

```animacao
cadeira-vazia-na-fila-cpp
```

## O laço que erra

```cpp pula.cpp
#include <print>
#include <vector>

int main() {
  std::vector<int> vidas{10, 0, 0, 30, 0, 5};
  for (std::size_t i = 0; i < vidas.size(); ++i) {
    if (vidas[i] == 0) vidas.erase(vidas.begin() + i);
  }
  std::println("{}", vidas);
}
```

```bash
g++ -std=c++23 -Wall -Wextra pula.cpp -o pula && ./pula
```

```text saída
[10, 0, 30, 5]
```

Sobrou um zero. Ao apagar a posição 1, o segundo zero escorregou para a posição 1, e o laço já estava indo para a 2. Ele foi **pulado**. Com o `for` de dois-pontos é pior: o programa usa um iterador que não vale mais.

## O certo, em uma linha

```cpp certo.cpp
#include <print>
#include <string>
#include <vector>

struct Inimigo { std::string nome; int vida; };

int main() {
  std::vector<Inimigo> fase{{"drone", 10}, {"caixa", 0}, {"barril", 0}, {"chefe", 30}};

  auto tirados = std::erase_if(fase, [](const Inimigo& e) { return e.vida <= 0; });

  std::println("saíram {}", tirados);
  for (const auto& e : fase) std::print("{} ", e.nome);
  std::println("");

  std::vector<int> n{1, 7, 3, 7};
  std::erase(n, 7);
  std::println("{}", n);
}
```

```bash
g++ -std=c++23 -Wall -Wextra certo.cpp -o certo && ./certo
```

```text saída
saíram 2
drone chefe 
[1, 3]
```

`std::erase_if` recebe a regra; `std::erase`, um valor. Os dois passam pela lista **uma vez**, cada sobrevivente anda direto para o lugar final, e a ordem se mantém. Funcionam com todos os contêineres padrão, inclusive [map](/conceitos/map-e-set-em-cpp).

Em código anterior ao C++20 você verá a mesma coisa em duas etapas, o *erase-remove*:

```text a forma antiga
v.erase(std::remove(v.begin(), v.end(), 7), v.end());
```

## A troca com o último

Quando a ordem não importa, como em balas, faíscas e fumaça:

```cpp troca.cpp
#include <print>
#include <utility>
#include <vector>

struct Bala { int id; int quadros; };

void atualizar(std::vector<Bala>& balas) {
  for (std::size_t i = 0; i < balas.size();) {
    if (--balas[i].quadros > 0) {
      ++i;
    } else {
      balas[i] = std::move(balas.back());
      balas.pop_back();
    }
  }
}

int main() {
  std::vector<Bala> balas{{1, 3}, {2, 1}, {3, 3}, {4, 2}, {5, 3}};
  for (int quadro = 1; quadro <= 3; ++quadro) {
    atualizar(balas);
    std::print("quadro {}:", quadro);
    for (const auto& b : balas) std::print(" {}", b.id);
    std::println("");
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra troca.cpp -o troca && ./troca
```

```text saída
quadro 1: 1 5 3 4
quadro 2: 1 5 3
quadro 3:
```

Olhe o quadro 1: a bala 2 acabou, e a **5** veio para o lugar dela. O índice `i` **não avança** quando há troca, porque quem chegou ainda não foi olhado. Esse é o detalhe que mais se erra. O truque é conhecido como *swap and pop*.

## Qual usar

| | `erase` de um | `erase_if` | Troca com o último |
| --- | --- | --- | --- |
| Mantém a ordem | Sim | Sim | Não |
| Tirar um, entre mil | Empurra até 999 | Olha todos | Move um |
| Tirar muitos | Empurra a cada vez | Uma passada só | Move um por vez |
| Tirar **durante** a atualização | Perigoso | Depois do laço | Sim, com cuidado |

```ramos
A ordem dos itens significa algo?
Sim: fila de desenho, placar, mochila -> erase_if
Não: balas, partículas, sons tocando -> Troca com o último
Não, e outros guardam o índice -> Marque como morto e reaproveite a vaga
```

A última linha é o [Object Pool](/conceitos/object-pool-reaproveitar-balas-e-particulas-em-cpp).

## Em listas e mapas, com iterador

Quando a decisão é complicada e você precisa do laço, use o que o `erase` devolve:

```cpp mapa.cpp
#include <map>
#include <print>
#include <string>

int main() {
  std::map<std::string, int> mochila{{"bateria", 0}, {"chave", 1}, {"corda", 0}};
  for (auto it = mochila.begin(); it != mochila.end();) {
    if (it->second == 0) {
      std::println("joga fora {}", it->first);
      it = mochila.erase(it);
    } else {
      ++it;
    }
  }
  std::println("{}", mochila);
}
```

```bash
g++ -std=c++23 -Wall -Wextra mapa.cpp -o mapa && ./mapa
```

```text saída
joga fora bateria
joga fora corda
{"chave": 1}
```

A regra é igual à da troca: **ou** apaga e recebe o próximo, **ou** anda. Nunca os dois.

> [!nao] Remover não libera memória
>
> O `size` diminui e a [capacidade](/conceitos/capacidade-reserve-e-invalidacao-de-iteradores-em-cpp) fica. Em um jogo isso é desejável: as próximas balas entram sem pedir espaço.

> [!atencao] remove não remove
>
> `std::remove(v.begin(), v.end(), 7)` sozinho **não muda o tamanho** da lista: ele só junta os que ficam no começo e deixa restos no fim. Sem o `erase` em volta, os restos continuam lá. Prefira `std::erase`.
