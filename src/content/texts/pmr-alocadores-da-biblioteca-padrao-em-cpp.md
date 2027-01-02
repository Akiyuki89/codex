> [!definicao]
>
> **`std::pmr`** (sigla inglesa para "recurso de memória polimórfico") é a parte da biblioteca padrão que deixa você escolher **de onde** uma lista ou um texto tira memória. Chegou no C++17. Já traz prontos uma arena e um pool.

> [!analogia] A torneira e a caixa-d'água
>
> A torneira da cozinha não sabe de onde vem a água. Pode ser da **rua**, pode ser da **caixa** no telhado. Quem decide é um **registro** lá atrás. Você vira o registro, e a torneira continua a mesma, com o mesmo giro. Para encher um copo no meio do almoço, a caixa é melhor: já está cheia e está perto.

```animacao
torneira-e-caixa-dagua-cpp
```

## Virar o registro

Este programa conta quantas vezes o heap foi chamado:

```cpp registro.cpp
#include <array>
#include <cstddef>
#include <cstdlib>
#include <memory_resource>
#include <new>
#include <print>
#include <vector>

int idasAoHeap = 0;

void* operator new(std::size_t n) {
  ++idasAoHeap;
  if (void* p = std::malloc(n)) return p;
  throw std::bad_alloc{};
}
void operator delete(void* p) noexcept { std::free(p); }
void operator delete(void* p, std::size_t) noexcept { std::free(p); }

int contar(auto acao) {
  idasAoHeap = 0;
  acao();
  return idasAoHeap;
}

int main() {
  int comum = contar([] {
    std::vector<int> v;
    for (int i = 0; i < 1000; ++i) v.push_back(i);
  });

  int comCaixa = contar([] {
    std::array<std::byte, 16384> caixa;
    std::pmr::monotonic_buffer_resource fornecedor(caixa.data(), caixa.size());
    std::pmr::vector<int> v(&fornecedor);
    for (int i = 0; i < 1000; ++i) v.push_back(i);
  });

  std::println("vector comum: {} idas ao heap", comum);
  std::println("com a caixa: {} idas ao heap", comCaixa);
}
```

```bash
g++ -std=c++23 -Wall -Wextra registro.cpp -o registro && ./registro
```

```text saída
vector comum: 11 idas ao heap
com a caixa: 0 idas ao heap
```

As funções do alto trocam o `new` do programa inteiro por um que conta; servem só para medir. Repare na parte de baixo: entre um caso e outro, mudou **de onde** a lista tira memória. O `push_back` é o mesmo.

A `caixa` é um array na stack, de 16 KB. Nada de heap.

## Os fornecedores prontos

| Fornecedor | É o quê | Quando usar |
| --- | --- | --- |
| `monotonic_buffer_resource` | [Arena](/conceitos/alocadores-arena-pool-e-stack-em-cpp) | Tudo morre junto: um quadro, uma fase |
| `unsynchronized_pool_resource` | Vários pools, um por tamanho | Muitos objetos pequenos, uma thread só |
| `synchronized_pool_resource` | O mesmo, com trava | Várias threads |
| `new_delete_resource()` | O `new` de sempre | O padrão |
| `null_memory_resource()` | Recusa tudo | Garantir que nada escape |

## E se a caixa acabar

A arena, quando enche, pede mais ao fornecedor **de trás**, que por padrão é o heap. Isso evita uma queda, e também esconde que a caixa ficou pequena. Para descobrir durante o desenvolvimento, ponha atrás um fornecedor que recusa:

```cpp cheia.cpp
#include <array>
#include <cstddef>
#include <memory_resource>
#include <new>
#include <print>
#include <vector>

int main() {
  std::array<std::byte, 64> caixa;
  std::pmr::monotonic_buffer_resource fornecedor(caixa.data(), caixa.size(), std::pmr::null_memory_resource());
  std::pmr::vector<int> v(&fornecedor);
  try {
    for (int i = 0; i < 1000; ++i) v.push_back(i);
  } catch (const std::bad_alloc&) {
    std::println("a caixa acabou com {} itens", v.size());
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra cheia.cpp -o cheia && ./cheia
```

```text saída
a caixa acabou com 8 itens
```

Por que tão cedo, se 64 bytes guardam 16 `int`? A lista, ao crescer, muda para um espaço **maior** e abandona o anterior, e a arena nunca reaproveita. Foram 1, 2, 4 e 8 itens, 60 bytes ao todo. O próximo pedido, de 16 itens, não coube. Com `v.reserve(16)` no começo, caberiam os 16.

## Textos dentro de listas

```cpp textos.cpp
#include <array>
#include <cstddef>
#include <memory_resource>
#include <print>
#include <string>
#include <vector>

int main() {
  std::array<std::byte, 4096> caixa;
  std::pmr::monotonic_buffer_resource fornecedor(caixa.data(), caixa.size(), std::pmr::null_memory_resource());

  std::pmr::vector<std::pmr::string> falas(&fornecedor);
  falas.reserve(2);
  falas.emplace_back("Cuidado com o aspirador que dorme atrás do sofá!");
  falas.emplace_back("Há uma bateria escondida no armário da cozinha.");

  const auto* inicio = reinterpret_cast<const char*>(caixa.data());
  for (const auto& f : falas) {
    bool dentro = f.data() >= inicio && f.data() < inicio + caixa.size();
    std::println("o texto está na caixa? {}", dentro);
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra textos.cpp -o textos && ./textos
```

```text saída
o texto está na caixa? true
o texto está na caixa? true
```

A lista passou o fornecedor adiante para os textos. Isso só acontece porque os dois são `pmr`. Um `std::pmr::vector<std::string>` guardaria as fichas na caixa e as letras no heap.

## Uso em um jogo

**O quadro com arena**

```fluxo
No começo do jogo | Reserve alguns megabytes, uma vez
A cada quadro | Crie as listas temporárias com esse fornecedor
No fim do quadro | Listas destruídas, e fornecedor.release()
Resultado | Nenhuma ida ao heap enquanto se joga
```

O `release()` é o "volte ao zero". Como ele não olha quem ainda usa, as listas precisam **já ter morrido**.

> [!nao] O custo
>
> Cada pedido passa por uma [chamada virtual](/conceitos/funcoes-virtuais-e-polimorfismo-em-cpp), e cada lista guarda 8 bytes a mais, com o endereço do fornecedor. É pouco perto de uma ida ao heap. E `std::pmr::vector` é **outro tipo**: não se passa onde se pede um `std::vector` comum. Nesses casos, `std::span` resolve.

> [!atencao] A caixa precisa durar mais que a torneira
>
> Declare o fornecedor **antes** das listas: os objetos morrem na ordem contrária, e assim as listas vão primeiro. Devolver um `std::pmr::vector` de uma função cuja caixa é local entrega uma torneira ligada a uma caixa-d'água demolida.
