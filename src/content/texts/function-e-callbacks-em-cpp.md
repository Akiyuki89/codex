> [!definicao]
>
> Um **callback** ("ligue de volta") é uma função que você entrega a outra parte do programa para ela chamar **quando chegar a hora**. **`std::function`** é a variável que guarda esse tipo de coisa, qualquer que seja a forma: lambda, função comum ou objeto.

> [!analogia] Deixe o telefone
>
> Você encomenda um carrinho na oficina e pergunta: "fica pronto quando?". Seu Tião não sabe. Em vez de você passar lá todo dia, ele diz: "**deixe o telefone**, eu ligo". Ele não quer saber o que você vai fazer quando atender. Ele só precisa de um número para discar.

```animacao
deixe-o-telefone-cpp
```

## Um botão que aceita qualquer ação

```cpp botao.cpp
#include <functional>
#include <print>
#include <string>

class Botao {
public:
  Botao(std::string texto, std::function<void()> acao) : texto_(texto), acao_(acao) {}

  void clicar() {
    std::print("[{}] ", texto_);
    if (acao_) acao_();
    else std::println("nada ligado");
  }

private:
  std::string texto_;
  std::function<void()> acao_;
};

void sair() { std::println("até logo"); }

int main() {
  int volume = 50;
  Botao mais("+", [&volume] { volume += 10; std::println("volume {}", volume); });
  Botao fim("sair", sair);
  Botao quebrado("?", {});

  mais.clicar();
  mais.clicar();
  fim.clicar();
  quebrado.clicar();
}
```

```bash
g++ -std=c++23 -Wall -Wextra botao.cpp -o botao && ./botao
```

```text saída
[+] volume 60
[+] volume 70
[sair] até logo
[?] nada ligado
```

- `std::function<void()>` se lê: "algo que não recebe nada e não devolve nada".
- O mesmo campo guardou uma [lambda](/conceitos/lambdas-em-cpp) com captura e uma função comum.
- `if (acao_)` pergunta se há algo guardado.

A classe `Botao` não conhece volume nem saída. Ela só sabe discar.

## A assinatura

O que vai entre `< >` é o formato da chamada: primeiro o retorno, depois os parâmetros.

| Tipo | Cabe |
| --- | --- |
| `std::function<void()>` | Uma ação, sem receber nada |
| `std::function<void(int)>` | Recebe o dano, por exemplo |
| `std::function<bool(const Inimigo&)>` | Um filtro: "este serve?" |
| `std::function<int(int, int)>` | Uma conta entre dois números |

## Uma lista de quem quer saber

Várias partes do jogo querem saber quando uma bateria é recolhida: o placar, o som, as conquistas. Cada uma deixa o telefone:

```cpp avisos.cpp
#include <functional>
#include <print>
#include <vector>

class Aviso {
public:
  void quando(std::function<void(int)> f) { interessados_.push_back(f); }
  void disparar(int valor) const {
    for (const auto& f : interessados_) f(valor);
  }

private:
  std::vector<std::function<void(int)>> interessados_;
};

int main() {
  Aviso bateria_recolhida;
  int total = 0;

  bateria_recolhida.quando([&total](int carga) { total += carga; });
  bateria_recolhida.quando([](int carga) { if (carga > 50) std::println("som especial"); });
  bateria_recolhida.quando([](int) { std::println("plim"); });

  bateria_recolhida.disparar(20);
  bateria_recolhida.disparar(80);
  std::println("total {}", total);
}
```

```bash
g++ -std=c++23 -Wall -Wextra avisos.cpp -o avisos && ./avisos
```

```text saída
plim
som especial
plim
total 100
```

Essa é a semente do padrão [Observer](/conceitos/observer-e-sistema-de-eventos-em-cpp), que ensina também a **retirar** alguém da lista.

Uma `std::function` vazia, chamada sem o `if`, lança a [exceção](/conceitos/excecoes-e-noexcept-em-cpp) `std::bad_function_call`. Se ninguém a tratar, o programa termina ali.

## Quando a lambda não se copia

Uma lambda que carrega um `unique_ptr` não pode ser copiada, e `std::function` exige cópia. Para isso o C++23 trouxe a `std::move_only_function`:

```cpp unica.cpp
#include <functional>
#include <memory>
#include <print>
#include <utility>

struct Fase { int numero; };

int main() {
  auto fase = std::make_unique<Fase>(3);

  std::move_only_function<void()> ao_abrir = [f = std::move(fase)] {
    std::println("abrindo a fase {}", f->numero);
  };
  ao_abrir();
}
```

```bash
g++ -std=c++23 -Wall -Wextra unica.cpp -o unica && ./unica
```

```text saída
abrindo a fase 3
```

## Quanto custa

Para aceitar qualquer forma, a `std::function` esconde o tipo atrás de um salto, parecido com uma chamada virtual. Se a lambda for grande, ela ainda pede memória ao heap. Por isso, quando a função é usada **na hora** e não guardada, há um caminho mais leve:

```cpp agora.cpp
#include <print>

void repetir(int vezes, const auto& acao) {
  for (int i = 0; i < vezes; ++i) acao(i);
}

int main() {
  repetir(3, [](int i) { std::print("{} ", i); });
  std::println("");
}
```

```bash
g++ -std=c++23 -Wall -Wextra agora.cpp -o agora && ./agora
```

```text saída
0 1 2 
```

```ramos
Como receber uma função?
Vou chamar agora e esquecer -> Parâmetro auto, um template
Vou guardar para depois, e pode ser copiada -> function, com o formato da chamada
Vou guardar, e ela carrega um dono único -> move_only_function
Preciso entregar a uma biblioteca em C -> Ponteiro para função
```

> [!nao] O que vem no C++26
>
> O C++26 acrescenta `std::function_ref`, que recebe uma função sem copiar nem guardar, e `std::copyable_function`. Pela documentação, o GCC 16 já traz as duas; o GCC 15 desta trilha, não.

> [!atencao] O telefone de quem já se mudou
>
> O callback que captura `this` ou uma referência continua na lista depois que o objeto morre. A próxima ligação cai em memória liberada. Quem se inscreve precisa **se retirar** antes de morrer.
