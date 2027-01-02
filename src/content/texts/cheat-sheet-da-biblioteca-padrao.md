> [!definicao]
>
> A **biblioteca padrão** em uma página: onde guardar, como mexer, e uma linha de exemplo para cada coisa.

> [!analogia] O quadro de ferramentas
>
> Cada ferramenta tem o **contorno pintado** na parede. Você não decora: olha o desenho e a mão vai.

## Onde guardar

| Contêiner | Use quando | Custa |
| --- | --- | --- |
| `vector<T>` | Quase sempre | Tirar do meio empurra todos |
| `array<T, N>` | O tamanho é fixo e conhecido | Nada |
| `unordered_map<K, V>` | Achar pela chave | Memória, e sem ordem |
| `map<K, V>` | Chaves **em ordem** | Mais lento, cada nó em um lugar |
| `set`, `unordered_set` | Só saber se está lá | Como os dois acima |
| `deque<T>` | Pôr e tirar nas **duas** pontas | Um pouco mais que `vector` |
| `queue`, `stack` | Fila, pilha | |
| `priority_queue<T>` | Sai o **maior** primeiro | |
| `optional<T>` | Pode não haver valor | |
| `variant<A, B>` | Um **ou** outro | Do tamanho do maior |
| `span<T>` | Espiar um pedaço contínuo | Não é dono |

## vector e mapas

```cpp guardar.cpp
#include <algorithm>
#include <map>
#include <numeric>
#include <print>
#include <queue>
#include <ranges>
#include <string>
#include <unordered_map>
#include <vector>
namespace vistas = std::views;

int main() {
    std::vector<int> v{3, 1, 4};
    v.push_back(1); v.insert(v.begin(), 9); v.erase(v.begin()); v.reserve(100);
    std::println("{} itens, primeiro {}, último {}, cabem {}", v.size(), v.front(), v.back(), v.capacity());
    std::erase_if(v, [](int x) { return x == 1; });                    // tira todos os que servem
    std::println("{}", v);

    std::unordered_map<std::string, int> estoque{{"roda", 4}, {"eixo", 2}};
    estoque["parafuso"] += 10;                                         // cria com zero, e soma
    if (auto it = estoque.find("roda"); it != estoque.end()) std::println("rodas: {}", it->second);
    std::println("tem asa? {}", estoque.contains("asa"));
    std::map<std::string, int> em_ordem(estoque.begin(), estoque.end());
    for (const auto& [nome, n] : em_ordem) std::print("{}={} ", nome, n);
    std::println("");

    std::priority_queue<int, std::vector<int>, std::greater<>> menor_antes;
    for (int x : {5, 2, 8}) menor_antes.push(x);
    std::println("sai antes: {}", menor_antes.top());
```

## Algoritmos

```cpp algoritmos.cpp
    std::vector<int> n{5, 3, 8, 3, 1};
    namespace r = std::ranges;
    r::sort(n);                                     std::println("sort           {}", n);
    r::sort(n, r::greater{});                       std::println("ao contrário   {}", n);
    std::println("find           posição {}", r::find(n, 8) - n.begin());
    std::println("count_if       {}", r::count_if(n, [](int x) { return x > 2; }));
    std::println("any_of, all_of {} {}", r::any_of(n, [](int x) { return x > 7; }), r::all_of(n, [](int x) { return x > 2; }));
    std::println("max, min       {} {}", r::max(n), r::min(n));
    std::println("accumulate     {}", std::accumulate(n.begin(), n.end(), 0));
    r::reverse(n);                                  std::println("reverse        {}", n);
    auto [fim, _] = r::unique(n); n.erase(fim, n.end()); std::println("unique         {}", n);
    std::println("lower_bound    {}", *r::lower_bound(n, 4));          // em lista ordenada
    std::println("clamp          {}", std::clamp(99, 0, 20));
    r::fill(n, 7);                                  std::println("fill           {}", n);
    std::vector<int> i(5); std::iota(i.begin(), i.end(), 1); std::println("iota           {}", i);
    std::println("vistas         {}", i | vistas::filter([](int x) { return x % 2; }) | vistas::transform([](int x) { return x * x; }));
    std::println("com índice     {}", std::vector{"a", "b"} | vistas::enumerate);
}
```

```text os dois blocos, rodando
4 itens, primeiro 3, último 1, cabem 100
[3, 4]
rodas: 4
tem asa? false
eixo=2 parafuso=10 roda=4 
sai antes: 2
sort           [1, 3, 3, 5, 8]
ao contrário   [8, 5, 3, 3, 1]
find           posição 0
count_if       4
any_of, all_of true false
max, min       8 1
accumulate     20
reverse        [1, 3, 3, 5, 8]
unique         [1, 3, 5, 8]
lower_bound    5
clamp          20
fill           [7, 7, 7, 7]
iota           [1, 2, 3, 4, 5]
vistas         [1, 9, 25]
com índice     [(0, "a"), (1, "b")]
```

`vistas` não calculam nada até alguém ler, e não copiam.

## Textos e arquivos

| Quero | Escreva |
| --- | --- |
| Montar | `std::format("{} de {}", a, b)` |
| Número para texto | `std::to_string(7)` |
| Texto para número | `std::stoi("7")`, ou `std::from_chars`, que não lança exceção |
| Um pedaço | `s.substr(2, 3)` |
| Achar | `s.find("x") != std::string::npos` |
| Começa com | `s.starts_with("rob")` |
| Ler linha a linha | `std::ifstream f{"a.txt"}; while (std::getline(f, linha))` |
| Existe? | `std::filesystem::exists("a.txt")` |
| Percorrer pasta | `for (auto& e : std::filesystem::directory_iterator{"fases"})` |

## Tempo, sorte e threads

| Quero | Escreva |
| --- | --- |
| Medir | `auto t = std::chrono::steady_clock::now();` |
| Milissegundos | `std::chrono::duration<double, std::milli>(b - a).count()` |
| Sortear | `std::mt19937 g{semente}; std::uniform_int_distribution d{1, 6}; d(g)` |
| Outra thread | `std::jthread t{[] { … }};` |
| Trancar | `std::scoped_lock trava{mutex};` |
| Um número entre threads | `std::atomic<int>` |

> [!atencao] Mexer enquanto percorre
>
> `push_back` dentro de um `for (auto& x : v)` pode mudar a lista inteira de lugar, e o `for` continua no endereço antigo. Junte em outra lista, e acrescente depois.
