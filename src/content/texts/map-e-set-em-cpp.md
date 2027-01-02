> [!definicao]
>
> **`std::map`** liga cada **chave** a um **valor**: "bateria" a 4, "chave" a 1. Você pergunta pela chave. **`std::set`** guarda só as chaves, sem repetir. Os dois mantêm tudo **em ordem** o tempo inteiro.

> [!analogia] A agenda de telefones
>
> Ninguém procura a Nina lendo a agenda desde a primeira folha. Abre-se na letra **N**. A agenda está em ordem alfabética, e cada nome leva a um telefone. Entrou alguém novo? O nome vai para o lugar certo, e não para o fim. Não há duas linhas "Nina": a segunda substitui a primeira.

```animacao
agenda-de-telefones-cpp
```

## Uma mochila com quantidades

```cpp mochila.cpp
#include <map>
#include <print>
#include <string>

int main() {
  std::map<std::string, int> mochila;
  mochila["corda"] = 1;
  mochila["bateria"] = 3;
  ++mochila["bateria"];
  ++mochila["chave"];

  for (const auto& [item, quantos] : mochila) std::println("{} x{}", item, quantos);

  mochila.erase("corda");
  std::println("{} tipos, tem corda? {}", mochila.size(), mochila.contains("corda"));
}
```

```bash
g++ -std=c++23 -Wall -Wextra mochila.cpp -o mochila && ./mochila
```

```text saída
bateria x4
chave x1
corda x1
2 tipos, tem corda? false
```

Eles entraram em uma ordem e saíram em **ordem alfabética**. E `++mochila["chave"]` funcionou sem a chave existir: ela foi criada com zero e depois somada. Para contar coisas, isso é perfeito.

## O colchete que cria

Para **perguntar**, é um problema:

```cpp cria.cpp
#include <map>
#include <print>
#include <string>

int main() {
  std::map<std::string, int> precos{{"corda", 5}};

  if (precos["lanterna"] == 0) std::println("não vendemos lanterna");
  std::println("{}", precos);

  if (auto it = precos.find("mapa"); it != precos.end()) {
    std::println("custa {}", it->second);
  } else {
    std::println("não vendemos mapa");
  }
  std::println("{}", precos);
}
```

```bash
g++ -std=c++23 -Wall -Wextra cria.cpp -o cria && ./cria
```

```text saída
não vendemos lanterna
{"corda": 5, "lanterna": 0}
não vendemos mapa
{"corda": 5, "lanterna": 0}
```

A lanterna entrou na loja só porque alguém perguntou por ela. O `find` olha sem mexer: devolve um [iterador](/conceitos/iteradores-em-cpp) para o par, ou `end()` quando não há. No par, `first` é a chave e `second`, o valor.

| Quero | Escreva |
| --- | --- |
| Contar, ou pôr e trocar sem pensar | `m[chave]` |
| Só saber se existe | `m.contains(chave)` |
| Ler, se existir | `m.find(chave)` |
| Ler, e é erro não existir | `m.at(chave)`, que lança exceção |
| Pôr só se ainda não houver | `m.try_emplace(chave, valor)` |
| Pôr ou trocar, sabendo qual foi | `m.insert_or_assign(chave, valor)` |

## set: já passei por aqui?

```cpp visitadas.cpp
#include <print>
#include <set>
#include <string>

int main() {
  std::set<std::string> visitadas;
  for (const char* sala : {"porão", "cozinha", "porão", "sótão"}) {
    auto [onde, nova] = visitadas.insert(sala);
    std::println("{}: {}", *onde, nova ? "primeira vez" : "já estive aqui");
  }
  std::println("{}", visitadas);
}
```

```bash
g++ -std=c++23 -Wall -Wextra visitadas.cpp -o visitadas && ./visitadas
```

```text saída
porão: primeira vez
cozinha: primeira vez
porão: já estive aqui
sótão: primeira vez
{"cozinha", "porão", "sótão"}
```

`insert` devolve duas coisas: onde o item está e se ele é novo. Uma linha resolve "pergunte e anote".

## Aproveitar a ordem

Se você nunca usa a ordem, há um contêiner mais rápido, o [unordered_map](/conceitos/unordered-map-e-unordered-set-em-cpp). O `map` ganha quando a pergunta é sobre **vizinhos**: qual é o primeiro a partir daqui?

```cpp nivel.cpp
#include <map>
#include <print>
#include <string>

int main() {
  std::map<int, std::string> titulos{{0, "novato"}, {100, "ajudante"}, {500, "mestre"}};

  for (int pontos : {0, 99, 100, 320, 9000}) {
    auto it = titulos.upper_bound(pontos);
    --it;
    std::println("{} pontos: {}", pontos, it->second);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra nivel.cpp -o nivel && ./nivel
```

```text saída
0 pontos: novato
99 pontos: novato
100 pontos: ajudante
320 pontos: ajudante
9000 pontos: mestre
```

`upper_bound(x)` acha a primeira chave **maior** que x. Um passo para trás dá a faixa em que x está. `lower_bound` acha a primeira **maior ou igual**. Tabelas de nível, faixas de preço e animações por tempo usam isso. Como existe a chave zero e os pontos nunca são negativos, sempre há alguém para trás.

## Como ele fica em ordem

Por dentro há uma árvore. Cada pergunta ("é antes ou depois?") descarta metade do que falta, como a [busca binária](/conceitos/busca-binaria). Com um milhão de chaves, são umas vinte comparações. Cada item é um pedaço separado no heap, e por isso:

- referências e iteradores **continuam valendo** enquanto o item existir;
- percorrer é mais lento do que em um `vector`.

Para ver o desenho dessa árvore, leia [Árvores balanceadas](/conceitos/arvores-balanceadas).

> [!nao] Chaves repetidas
>
> `std::multimap` e `std::multiset` aceitam repetição. Muitas vezes um `std::map<Chave, std::vector<Valor>>` fica mais claro: uma chave, uma lista.

> [!atencao] A chave não muda
>
> Dentro do contêiner, a chave é `const`. Mudar uma no lugar bagunçaria a ordem. Para renomear, tire e ponha de novo: `auto no = m.extract("velho"); no.key() = "novo"; m.insert(std::move(no));`.
