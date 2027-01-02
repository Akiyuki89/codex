> [!definicao]
>
> **Alocar** é pedir memória ao [heap](/conceitos/stack-e-heap-em-cpp). Um pedido leva dezenas de nanossegundos e, de vez em quando, muito mais, porque o sistema entra na história. Dentro do quadro, que se repete 60 vezes por segundo, a regra dos jogos é pedir **zero** vezes.

> [!analogia] O copo descartável
>
> No bebedouro da oficina, cada gole gastava um **copo descartável**: pega, bebe, joga fora, pega outro. No fim do dia, um saco de lixo e o pacote vazio. Seu Tião deu uma **caneca** a cada aprendiz. Ela não fica mais cheia que o copo. Só não precisa ser buscada de novo.

```animacao
copo-e-caneca-cpp
```

## Contar os pedidos

Todo `new`, e quase tudo na biblioteca padrão, passa por uma função chamada `operator new`. O C++ deixa você escrever a sua:

```cpp contador.h
#pragma once
#include <cstdlib>
#include <new>

inline long pedidos = 0;

void* operator new(std::size_t bytes) {
  ++pedidos;
  if (void* p = std::malloc(bytes)) return p;
  throw std::bad_alloc();
}
void operator delete(void* p) noexcept { std::free(p); }
void operator delete(void* p, std::size_t) noexcept { std::free(p); }
```

Inclua esse arquivo em **um** `.cpp` só, e o programa inteiro passa a contar.

## Um quadro inocente

```cpp antes.cpp
#include <print>
#include <string>
#include <vector>
#include "contador.h"

struct Inimigo { std::string nome; int vida; };

std::vector<Inimigo> vivos(std::vector<Inimigo> todos) {            // recebe uma cópia
  std::vector<Inimigo> r;
  for (auto i : todos) if (i.vida > 0) r.push_back(i);              // e copia mais duas vezes
  return r;
}

int main() {
  std::vector<Inimigo> sala;
  for (int i = 0; i < 50; ++i) sala.push_back({"aspirador de teto número " + std::to_string(i), i % 5});

  for (int quadro = 1; quadro <= 3; ++quadro) {
    long antes = pedidos;
    auto lista = vivos(sala);
    std::string placar = "Inimigos restantes: " + std::to_string(lista.size());
    std::println("quadro {}: {} pedidos ({})", quadro, pedidos - antes, placar);
  }
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra antes.cpp -o antes && ./antes
```

```text saída
quadro 1: 149 pedidos (Inimigos restantes: 40)
quadro 2: 149 pedidos (Inimigos restantes: 40)
quadro 3: 149 pedidos (Inimigos restantes: 40)
```

Nenhuma linha tem `new`, e são mais de cem pedidos por quadro, todo quadro. Vieram das cópias de texto, do vetor que cresceu aos poucos e do placar.

## Com as canecas

```cpp depois.cpp
#include <format>
#include <print>
#include <string>
#include <vector>
#include "contador.h"

struct Inimigo { std::string nome; int vida; };

void vivos(const std::vector<Inimigo>& todos, std::vector<const Inimigo*>& saida) {
  saida.clear();                                       // esvazia, e guarda o espaço
  for (const auto& i : todos) if (i.vida > 0) saida.push_back(&i);
}

int main() {
  std::vector<Inimigo> sala;
  for (int i = 0; i < 50; ++i) sala.push_back({"aspirador de teto número " + std::to_string(i), i % 5});

  std::vector<const Inimigo*> lista;                   // as canecas: nascem fora do laço
  std::string placar;

  for (int quadro = 1; quadro <= 3; ++quadro) {
    long antes = pedidos;
    vivos(sala, lista);
    placar.clear();
    std::format_to(std::back_inserter(placar), "Inimigos restantes: {}", lista.size());
    std::println("quadro {}: {} pedidos ({})", quadro, pedidos - antes, placar);
  }
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra depois.cpp -o depois && ./depois
```

```text saída
quadro 1: 8 pedidos (Inimigos restantes: 40)
quadro 2: 0 pedidos (Inimigos restantes: 40)
quadro 3: 0 pedidos (Inimigos restantes: 40)
```

O primeiro quadro ainda pede: as canecas estão sendo compradas. Do segundo em diante, nada. Um `lista.reserve(50)` antes do laço zeraria quase todos os do primeiro também.

## De onde vêm os pedidos escondidos

| Código | Por que pede | Troque por |
| --- | --- | --- |
| `std::string a = b + c;` | Cria um texto novo | `clear()` e `format_to` no mesmo texto |
| Parâmetro `std::vector<T> v` | Copia a lista | `const std::vector<T>&` ou `std::span` |
| `for (auto i : lista)` | Copia cada item | `for (const auto& i : lista)` |
| `push_back` sem aviso | Cresce várias vezes | `reserve` uma vez |
| `std::map` que ganha e perde itens | Um pedido por item | Vetor, ou um [pool](/conceitos/alocadores-arena-pool-e-stack-em-cpp) |
| `std::function` com captura grande | Guarda a captura no heap | Um template, ou capturar menos |

Textos curtos, de até 15 letras no GCC, cabem dentro do próprio `std::string` e não pedem nada.

## Quando a quantidade não cabe na caneca

Dados que nascem e morrem dentro do quadro, em quantidade variável, pedem uma **arena**: um bloco que se esvazia de uma vez no fim. Com [std::pmr](/conceitos/pmr-alocadores-da-biblioteca-padrao-em-cpp), os contêineres comuns usam uma.

> [!nao] Um aviso no próprio jogo
>
> Muitos estúdios deixam esse contador ligado na versão de desenvolvimento, e a tela mostra em vermelho quando o quadro pede memória. O culpado aparece no dia em que foi escrito, e não um mês depois.

> [!atencao] Carregar a fase pode pedir à vontade
>
> A regra é do quadro, não do programa inteiro. Ao abrir o jogo ou trocar de fase, peça tudo o que precisar. É nessa hora que se enchem os armários.
