> [!definicao]
>
> **`std::flat_map`** se usa como um [std::map](/conceitos/map-e-set-em-cpp): chaves em ordem, sem repetição. Por dentro, ele guarda **duas fileiras**, uma de chaves e outra de valores, em vez de uma árvore espalhada pelo heap. Veio no C++23, junto com o **`std::flat_set`**.

> [!analogia] A lista de chamada
>
> A professora poderia ter uma **ficha solta** por aluno, cada uma em uma gaveta, com um bilhete dizendo onde está a próxima. Em vez disso, ela usa uma **folha impressa**, em ordem alfabética. Ler é correr o dedo. Aluno novo no meio do ano dá trabalho: é preciso reimprimir dali para baixo. Mas aluno novo aparece duas vezes por ano, e a chamada é todo dia.

```animacao
lista-de-chamada-cpp
```

## Usar

```cpp precos.cpp
#include <flat_map>
#include <print>
#include <string>

int main() {
  std::flat_map<std::string, int> precos{{"corda", 5}, {"bateria", 20}, {"chave", 50}};
  precos["lanterna"] = 15;

  for (auto [item, preco] : precos) std::println("{:<10}{:>3}", item, preco);

  std::println("{}", precos.keys());
  std::println("{}", precos.values());
  std::println("{}", precos.contains("mapa"));
}
```

```bash
g++ -std=c++23 -Wall -Wextra precos.cpp -o precos && ./precos
```

```text saída
bateria    20
chave      50
corda       5
lanterna   15
["bateria", "chave", "corda", "lanterna"]
[20, 50, 5, 15]
false
```

Trocar `std::map` por `std::flat_map` costuma funcionar sem mexer no resto. A novidade é `keys()` e `values()`, que mostram as duas fileiras. A busca é a mesma [busca binária](/conceitos/busca-binaria), sobre itens encostados.

Repare em `auto [item, preco]`, **sem** `&`. Cada volta entrega um par de referências montado na hora, porque a chave e o valor moram em fileiras diferentes.

## Montar de uma vez

Inserir um por um empurra os de trás a cada vez. Melhor entregar tudo junto:

```cpp montar.cpp
#include <flat_map>
#include <print>
#include <string>
#include <vector>

int main() {
  std::vector<int> ids{30, 10, 20};
  std::vector<std::string> nomes{"chefe", "drone", "aspirador"};

  std::flat_map<int, std::string> catalogo(std::move(ids), std::move(nomes));
  std::println("{}", catalogo);

  std::flat_map<int, int> pronto(std::sorted_unique, {{1, 100}, {2, 250}, {3, 450}});
  std::println("nível 2: {}", pronto.at(2));
}
```

```bash
g++ -std=c++23 -Wall -Wextra montar.cpp -o montar && ./montar
```

```text saída
{10: "drone", 20: "aspirador", 30: "chefe"}
nível 2: 250
```

O primeiro construtor recebe as duas fileiras, ordena **as duas juntas** e joga fora as chaves repetidas. `std::sorted_unique` é um aviso: "já está em ordem e sem repetição, pode confiar". Se for mentira, as buscas dão respostas erradas.

## Quanto muda

```cpp mede.cpp
#include <chrono>
#include <flat_map>
#include <map>
#include <print>

template <typename Mapa>
double percorrer(const Mapa& m) {
  long soma = 0;
  auto inicio = std::chrono::steady_clock::now();
  for (int volta = 0; volta < 50; ++volta) for (auto&& [chave, valor] : m) soma += valor;
  double t = std::chrono::duration<double>(std::chrono::steady_clock::now() - inicio).count();
  return soma > 0 ? t : 0;
}

int main() {
  std::map<int, int> arvore;
  for (int i = 0; i < 100'000; ++i) arvore[(i * 7919) % 100'003] = 1;
  std::flat_map<int, int> fileira(arvore.begin(), arvore.end());

  std::println("itens: {} e {}", arvore.size(), fileira.size());
  std::println("percorrer a fileira foi 5 vezes mais rápido ou mais? {}",
               percorrer(fileira) * 5 < percorrer(arvore));
}
```

```bash
g++ -std=c++23 -O2 mede.cpp -o mede && ./mede
```

```text saída
itens: 100000 e 100000
percorrer a fileira foi 5 vezes mais rápido ou mais? true
```

Na árvore, cada item é uma viagem. Na fileira, o processador traz vários de uma vez. Em **procurar**, a diferença é menor, e com muitas chaves o [unordered_map](/conceitos/unordered-map-e-unordered-set-em-cpp) costuma ganhar dos dois.

## Os três mapas

| | `map` | `flat_map` | `unordered_map` |
| --- | --- | --- | --- |
| Em ordem | Sim | Sim | Não |
| Percorrer | Lento | O mais rápido | Médio |
| Procurar | Bom | Bom | O melhor com muitas chaves |
| Inserir no meio de muitos | Bom | **Lento** | Bom |
| Memória extra por item | Alta | Quase nenhuma | Alta |
| Referências depois de inserir | Valem | Não valem | Valem |

```ramos
Quantas vezes o mapa muda depois de montado?
Nunca ou quase nunca: preços, itens, teclas, níveis -> flat_map
Muda sempre, e preciso da ordem -> map
Muda sempre, e a ordem não importa -> unordered_map
```

Em um jogo, quase todas as tabelas de dados são do primeiro tipo: carregadas no início da fase e lidas a cada quadro.

> [!nao] Antes do C++23
>
> Muitos projetos já faziam isso à mão: um `std::vector` de pares, ordenado uma vez, consultado com `std::ranges::lower_bound`. Se o seu compilador ainda não tem `<flat_map>`, essa receita funciona em qualquer edição e está em [Ordenar e buscar](/conceitos/ordenar-e-buscar-com-algoritmos-em-cpp).

> [!atencao] Inserir em laço
>
> Encher um `flat_map` com cem mil chaves embaralhadas, uma por uma, empurra a fileira cem mil vezes. Junte tudo em listas e monte no fim, ou monte em um `map` e converta, como no exemplo da medição.
