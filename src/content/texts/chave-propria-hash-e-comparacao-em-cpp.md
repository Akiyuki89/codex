> [!definicao]
>
> Um contêiner por chave precisa saber **comparar** as suas chaves. O `std::map` pergunta "qual vem antes?". O `std::unordered_map` pergunta "são iguais?" e pede uma **conta de espalhar**, o hash. Com `int` e `std::string` isso já vem pronto. Com a sua struct, você ensina.

> [!analogia] O CEP e o nome
>
> O correio usa o **CEP** para mandar a carta ao bairro certo. Várias pessoas têm o mesmo CEP, e tudo bem: no fim, o carteiro confere **o nome e o número**. O CEP não precisa ser único. Ele precisa ser **sempre o mesmo para a mesma casa**. E se a cidade inteira tivesse um CEP só, a carta chegaria, depois de o carteiro bater em todas as portas.

```animacao
cep-e-nome-cpp
```

## Em um map: a ordem

```cpp ordem.cpp
#include <compare>
#include <map>
#include <print>
#include <string>

struct Casa {
  int linha, coluna;
  auto operator<=>(const Casa&) const = default;
};

int main() {
  std::map<Casa, std::string> mapa;
  mapa[{2, 1}] = "bateria";
  mapa[{0, 5}] = "porta";
  mapa[{2, 0}] = "aspirador";

  for (const auto& [casa, coisa] : mapa) std::println("({}, {}) {}", casa.linha, casa.coluna, coisa);
}
```

```bash
g++ -std=c++23 -Wall -Wextra ordem.cpp -o ordem && ./ordem
```

```text saída
(0, 5) porta
(2, 0) aspirador
(2, 1) bateria
```

Uma linha, o [operador nave espacial](/conceitos/comparar-com-o-operador-nave-espacial-em-cpp), e a struct serve de chave. Ordem por linha, depois por coluna.

## Em um unordered_map: igualdade e hash

Sem o hash, o compilador recusa:

```cpp falta.cpp
#include <unordered_set>

struct Casa {
  int linha, coluna;
  bool operator==(const Casa&) const = default;
};

int main() { std::unordered_set<Casa> visitadas; }
```

```bash
g++ -std=c++23 falta.cpp -o falta
```

```text saída
error: use of deleted function ‘std::hash<Casa>::~hash()’
```

São mais de dez linhas de erro, e esta é a que interessa: `std::hash<Casa>` está **apagado** (*deleted*). É o jeito de ele dizer que não sabe espalhar uma `Casa`. Ensina-se com uma [especialização](/conceitos/especializacao-de-templates-em-cpp) de `std::hash`:

```cpp hash.cpp
#include <functional>
#include <print>
#include <unordered_set>

struct Casa {
  int linha, coluna;
  bool operator==(const Casa&) const = default;
};

template <>
struct std::hash<Casa> {
  std::size_t operator()(const Casa& c) const noexcept {
    std::size_t h = std::hash<int>{}(c.linha);
    return h ^ (std::hash<int>{}(c.coluna) + 0x9e3779b97f4a7c15 + (h << 6) + (h >> 2));
  }
};

int main() {
  std::unordered_set<Casa> visitadas{{0, 0}, {0, 1}};
  std::println("{}", visitadas.contains({0, 1}));
  std::println("{}", visitadas.contains({1, 0}));
  std::println("iguais dão o mesmo número? {}",
               std::hash<Casa>{}({3, 4}) == std::hash<Casa>{}({3, 4}));
}
```

```bash
g++ -std=c++23 -Wall -Wextra hash.cpp -o hash && ./hash
```

```text saída
true
false
iguais dão o mesmo número? true
```

A receita de misturar parece bruxaria. Ela ficou conhecida pela biblioteca Boost: soma uma constante sem padrão, empurra os bits do primeiro para os lados e mistura com o segundo. O que importa é o resultado: (0, 1) e (1, 0) vão para caixas diferentes.

## O CEP único

O que acontece com um hash preguiçoso?

```cpp ruim.cpp
#include <print>
#include <unordered_set>

struct Casa {
  int linha, coluna;
  bool operator==(const Casa&) const = default;
};

struct SoALinha {
  std::size_t operator()(const Casa& c) const { return c.linha; }
};
struct Misturado {
  std::size_t operator()(const Casa& c) const {
    return static_cast<std::size_t>(c.linha) * 73856093u ^ static_cast<std::size_t>(c.coluna) * 19349663u;
  }
};

template <typename Hash>
std::size_t caixa_mais_cheia() {
  std::unordered_set<Casa, Hash> s;
  for (int l = 0; l < 100; ++l) for (int c = 0; c < 100; ++c) s.insert({l, c});
  std::size_t maior = 0;
  for (std::size_t i = 0; i < s.bucket_count(); ++i) maior = std::max(maior, s.bucket_size(i));
  return maior;
}

int main() {
  std::println("só a linha: {} na mesma caixa", caixa_mais_cheia<SoALinha>());
  std::println("misturado:  {}", caixa_mais_cheia<Misturado>());
}
```

```bash
g++ -std=c++23 -Wall -Wextra ruim.cpp -o ruim && ./ruim
```

```text saída
só a linha: 100 na mesma caixa
misturado:  6
```

As duas versões dão respostas **certas**. A primeira compara até cem casas para achar uma. O hash pode ser dado também no segundo lugar do tipo, sem especializar `std::hash`, como aqui.

## As três regras

| Regra | Se quebrar |
| --- | --- |
| Chaves iguais dão o mesmo hash | O item está lá e não é achado |
| O hash usa só o que entra no `==` | A mesma coisa, mais difícil de perceber |
| A chave não muda depois de entrar | Ela fica na caixa errada |

Com números quebrados há uma cilada: duas contas que deveriam dar o mesmo `double` diferem na última casa, e viram chaves diferentes. Para posições, use a casa da grade, em inteiros.

## Procurar sem criar um texto

Com `std::map<std::string, int>`, procurar por `"chave"` cria uma `std::string` só para comparar. Um comparador **transparente** dispensa isso:

```cpp leve.cpp
#include <map>
#include <print>
#include <string>
#include <string_view>

int main() {
  std::map<std::string, int, std::less<>> mochila{{"chave", 1}, {"bateria", 4}};

  std::string_view pedido = "bateria;usar";
  auto nome = pedido.substr(0, pedido.find(';'));
  if (auto it = mochila.find(nome); it != mochila.end()) std::println("{}", it->second);
}
```

```bash
g++ -std=c++23 -Wall -Wextra leve.cpp -o leve && ./leve
```

```text saída
4
```

O `std::less<>`, com os sinais vazios, sabe comparar uma `string` com uma `string_view`. No `unordered_map` é preciso um pouco mais: um hash e um comparador com a linha `using is_transparent = void;`.

> [!nao] Chave pequena, um número só
>
> Linha e coluna cabem em um `std::uint64_t`: `(linha << 32) | coluna`. Uma chave que já é um número usa o hash pronto e compara em um passo. Engines fazem muito isso.

> [!atencao] Hash não é segredo
>
> O `std::hash` serve para espalhar, e não para proteger. Ele muda entre compiladores e não deve ser gravado em arquivo nem usado com senhas. Para senhas, o assunto é [Hash, sal e senhas](/conceitos/hash-sal-e-senhas).
