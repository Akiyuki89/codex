> [!definicao]
>
> Uma **corrotina** é uma função que pode **parar no meio**, devolver o controle a quem a chamou e, mais tarde, **continuar da linha seguinte**, com as variáveis do jeito que estavam. Em C++20, a função vira corrotina ao usar `co_await`, `co_yield` ou `co_return`.

> [!analogia] O marcador de página
>
> Você lê um capítulo, põe o **marcador** e vai jantar. Depois volta **na mesma página**, lembrando quem é quem. Uma função comum é um livro sem marcador: fechou, recomeça do início. A corrotina tem marcador. E repare: há **um leitor só**. Ele alterna entre três livros, um pouco de cada, sem chamar ajudantes.

```animacao
marcador-de-pagina-cpp
```

## O problema que ela resolve

Uma cena do jogo: a porta abre, **dois quadros depois** Faísca entra, **três quadros depois** ele fala. Sem corrotina, isso vira uma máquina de estados, com um `switch`, um contador e um número para cada passo. Com corrotina, escreve-se na ordem em que acontece:

```cpp cena.cpp
#include <coroutine>
#include <print>
#include <utility>
#include <vector>

struct Quadros { int n; };                             // "espere n quadros"

class Cena {
 public:
  struct promise_type {                                // as regras desta corrotina
    int esperar = 0;
    Cena get_return_object() { return Cena(std::coroutine_handle<promise_type>::from_promise(*this)); }
    std::suspend_always initial_suspend() noexcept { return {}; }   // nasce pausada
    std::suspend_always final_suspend() noexcept { return {}; }     // no fim, espera ser destruída
    std::suspend_always await_transform(Quadros q) { esperar = q.n; return {}; }
    void return_void() {}
    void unhandled_exception() { throw; }
  };

  explicit Cena(std::coroutine_handle<promise_type> h) : h_(h) {}
  Cena(Cena&& o) noexcept : h_(std::exchange(o.h_, {})) {}
  ~Cena() { if (h_) h_.destroy(); }

  bool quadro() {                                      // chamada uma vez por quadro
    if (h_.promise().esperar > 0) --h_.promise().esperar;
    if (h_.promise().esperar == 0 && !h_.done()) h_.resume();
    return !h_.done();
  }

 private:
  std::coroutine_handle<promise_type> h_;
};

Cena abertura() {
  std::println("  a porta abre");
  co_await Quadros{2};
  std::println("  Faísca entra");
  co_await Quadros{3};
  std::println("  Faísca: cheguei!");
}

Cena luz() {
  for (int i = 1; i <= 2; ++i) {
    std::println("  a luz pisca ({})", i);              // i sobrevive à pausa
    co_await Quadros{3};
  }
}

int main() {
  std::vector<Cena> cenas;
  cenas.push_back(abertura());
  cenas.push_back(luz());
  for (int q = 0; q < 7; ++q) {
    std::println("quadro {}", q);
    for (auto& c : cenas) c.quadro();
  }
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra cena.cpp -o cena && ./cena
```

```text saída
quadro 0
  a porta abre
  a luz pisca (1)
quadro 1
quadro 2
  Faísca entra
quadro 3
  a luz pisca (2)
quadro 4
quadro 5
  Faísca: cheguei!
quadro 6
```

Duas cenas andaram juntas, **em uma thread só**. Leia de novo a função `abertura`: parece um roteiro, e é.

## As três palavras

| Palavra | Quer dizer |
| --- | --- |
| `co_await x` | Pause até `x` estar pronto |
| `co_yield v` | Entregue `v` e pause. É o coração do [std::generator](/conceitos/generator-e-sequencias-preguicosas-em-cpp) |
| `co_return` | Acabou |

## A parte trabalhosa

O C++ não entrega uma corrotina pronta, e sim as peças para fabricar um tipo de corrotina. A classe `Cena` é esse trabalho, feito uma vez. O que cada peça faz:

- **`promise_type`**: o painel de controle. O compilador procura esse nome dentro do tipo devolvido pela função.
- **`initial_suspend`**: começa andando ou parada?
- **`await_transform`**: o que fazer quando a função diz `co_await Quadros{2}`.
- **`coroutine_handle`**: o marcador de página. `resume()` continua, `done()` pergunta se acabou, `destroy()` joga fora.

Quem usa só escreve `abertura()`. Para entrada e saída, rede e tarefas entre threads, há bibliotecas prontas, como a **cppcoro**, a **Boost.Asio** e a **libcoro**. O `std::generator` do C++23 é a única corrotina pronta do padrão; o C++26 traz a `std::execution::task`.

## Corrotina não é thread

| | Thread | Corrotina |
| --- | --- | --- |
| Roda ao mesmo tempo que as outras? | Sim | Não, uma de cada vez |
| Quem decide a pausa | O sistema, a qualquer momento | Ela mesma, no `co_await` |
| Precisa de [mutex](/conceitos/mutex-lock-guard-e-scoped-lock-em-cpp)? | Sim, para dados divididos | Não, enquanto todas vivem na mesma thread |
| Custo | Uma pilha inteira, de megabytes | Um bloco com as variáveis, de dezenas a centenas de bytes |

Mil cenas esperando são mil blocos pequenos. Mil threads dormindo seriam um problema.

O bloco é pedido ao [heap](/conceitos/stack-e-heap-em-cpp) quando a corrotina nasce. Se você cria muitas por quadro, isso [conta](/conceitos/evitar-alocacoes-no-quadro-em-cpp).

## Onde usar em jogos

Cenas, tutoriais, missões, sequência de ataques de um chefe, mensagem que some depois de dois segundos. Muitos jogos fazem isso no [script](/conceitos/corrotinas-no-gameplay-em-jogos), em Lua ou C#, em que a corrotina já vem pronta.

> [!atencao] A referência que morre na pausa
>
> Os parâmetros por valor são copiados para dentro da corrotina. Os **por referência**, não: se ela recebe `const std::string& nome` e pausa, o texto pode já ter morrido quando ela voltar. Em corrotinas, receba por valor. O mesmo cuidado vale para lambdas com captura: a lambda precisa viver mais que a corrotina.
