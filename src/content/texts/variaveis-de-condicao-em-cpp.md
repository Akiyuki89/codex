> [!definicao]
>
> Uma **variável de condição** (`std::condition_variable`) deixa uma thread **dormir** até que outra avise "mudou". Ela trabalha junto com um [mutex](/conceitos/mutex-lock-guard-e-scoped-lock-em-cpp), que protege o dado, e com uma **condição**, a pergunta que decide se já dá para continuar.

> [!analogia] A sineta da padaria
>
> O pão sai do forno em hora incerta. Dona Lúcia poderia ir à porta **a cada minuto** perguntar "já saiu?". Cansa a ela e atrapalha o padeiro. Em vez disso, ela se senta. Quando sai a fornada, o padeiro toca a **sineta**. Ela levanta e **confere a cesta**, porque alguém pode ter chegado antes e levado tudo. Está vazia? Senta de novo.

```animacao
sineta-da-padaria-cpp
```

## A fila entre duas threads

Uma thread produz pedidos, a outra consome. É o desenho mais comum da programação com threads:

```cpp padaria.cpp
#include <condition_variable>
#include <mutex>
#include <optional>
#include <print>
#include <queue>
#include <string>
#include <thread>

class Cesta {
 public:
  void por(std::string pao) {
    {
      std::scoped_lock chave(m_);
      paes_.push(std::move(pao));
    }
    sineta_.notify_one();                              // acorda um que espera
  }

  void fechar() {
    {
      std::scoped_lock chave(m_);
      fechada_ = true;
    }
    sineta_.notify_all();                              // acorda todos
  }

  std::optional<std::string> tirar() {                 // vazio quer dizer: acabou
    std::unique_lock chave(m_);
    sineta_.wait(chave, [this] { return !paes_.empty() || fechada_; });
    if (paes_.empty()) return std::nullopt;
    std::string p = std::move(paes_.front());
    paes_.pop();
    return p;
  }

 private:
  std::mutex m_;
  std::condition_variable sineta_;
  std::queue<std::string> paes_;
  bool fechada_ = false;
};

int main() {
  Cesta cesta;
  std::jthread lucia([&cesta] {
    while (auto pao = cesta.tirar()) std::println("Lúcia levou: {}", *pao);
    std::println("Lúcia: fechou, vou embora");
  });
  for (const char* p : {"francês", "de milho", "doce"}) {
    std::this_thread::sleep_for(std::chrono::milliseconds(10));
    cesta.por(p);
  }
  cesta.fechar();
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra padaria.cpp -o padaria && ./padaria
```

```text saída
Lúcia levou: francês
Lúcia levou: de milho
Lúcia levou: doce
Lúcia: fechou, vou embora
```

## O que o wait faz

`sineta_.wait(chave, condicao)` é uma sequência, e a ordem importa:

**Dentro do wait**

```fluxo
Confere a condição | Já há pão? Segue direto, sem dormir
Devolve a chave | Para o padeiro poder entrar e pôr o pão
Dorme | Sem gastar processador
Acorda com o aviso | E pega a chave de novo
Confere outra vez | Se ainda não dá, volta a dormir
```

Ele precisa devolver a chave no meio do caminho, e por isso aceita um `std::unique_lock`, e não um `scoped_lock`.

## Por que a condição é obrigatória

Existe a forma sem condição, `sineta_.wait(chave)`. Evite-a por dois motivos:

- A thread pode acordar **sem ninguém ter avisado**. O padrão permite isso, e o nome é *spurious wakeup*, "despertar falso".
- O aviso não fica guardado. Se a sineta tocou **antes** de Lúcia se sentar, ela dormiria para sempre. Com a condição, o `wait` olha a cesta primeiro.

## Dormir ou perguntar sem parar

```cpp gasto.cpp
#include <atomic>
#include <chrono>
#include <condition_variable>
#include <ctime>
#include <mutex>
#include <print>
#include <thread>
using namespace std::chrono_literals;

template <class F>
double processadorMs(F f) {                     // tempo de processador, e não de relógio
  auto c = std::clock();
  f();
  return 1000.0 * (std::clock() - c) / CLOCKS_PER_SEC;
}

int main() {
  double perguntando = processadorMs([] {
    std::atomic<bool> pronto = false;
    std::jthread t([&] { while (!pronto) {} });
    std::this_thread::sleep_for(100ms);
    pronto = true;
  });
  double dormindo = processadorMs([] {
    std::mutex m; std::condition_variable cv; bool pronto = false;
    std::jthread t([&] { std::unique_lock l(m); cv.wait(l, [&] { return pronto; }); });
    std::this_thread::sleep_for(100ms);
    { std::scoped_lock l(m); pronto = true; }
    cv.notify_one();
  });
  std::println("perguntando: {:.0f} ms de processador; dormindo: {:.0f} ms", perguntando, dormindo);
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra gasto.cpp -o gasto && ./gasto
```

```text saída
perguntando: 96 ms de processador; dormindo: 0 ms
```

Nos dois casos a espera foi de um décimo de segundo. Perguntar sem parar queima um núcleo inteiro, esquenta a máquina e rouba tempo do jogo.

## Detalhes que poupam dor

- **Mude o dado com a chave na mão**, mesmo que seja só um `bool`. Sem ela, o aviso pode se perder entre a conferida e o sono.
- Avise **depois** de soltar a chave, como acima. Quem acorda encontra a porta aberta.
- `notify_one` acorda um; `notify_all`, todos. Na dúvida, `notify_all` é o que não deixa ninguém esquecido.
- Com `std::condition_variable_any`, a espera também acorda por um [stop_token](/conceitos/parar-uma-thread-com-stop-token-em-cpp).

> [!atencao] A fila que só cresce
>
> Se quem produz é mais rápido que quem consome, a cesta enche até acabar a memória. Ponha um limite: o produtor também espera, com uma segunda condição, "há lugar". Um [semáforo](/conceitos/semaforos-latch-e-barrier-em-cpp) faz isso em menos linhas.
