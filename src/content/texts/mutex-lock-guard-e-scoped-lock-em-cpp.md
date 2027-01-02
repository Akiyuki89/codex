> [!definicao]
>
> Um **mutex** (de *mutual exclusion*, "exclusão mútua") é uma chave que só uma thread pode segurar por vez. Quem quer mexer em um dado compartilhado pega a chave antes e devolve depois. Quem chega no meio espera na porta.

> [!analogia] A chave do banheiro do posto
>
> O banheiro do posto tem **uma chave**, presa a um pedaço de madeira. Quem entra leva a chave. Quem chega depois espera. Ninguém precisa de guarda na porta, e a regra funciona **enquanto todos a seguem**: se alguém pular a janela, a chave não serve de nada.

```animacao
chave-do-banheiro-cpp
```

## Com a chave

Quatro threads somam no mesmo cofre de baterias:

```cpp cofre.cpp
#include <mutex>
#include <print>
#include <thread>
#include <vector>

class Cofre {
 public:
  void guardar(int n) {
    std::scoped_lock chave(porta_);            // pega a chave, ou espera por ela
    baterias_ += n;
  }                                            // devolve aqui, sozinho

  int total() const {
    std::scoped_lock chave(porta_);
    return baterias_;
  }

 private:
  mutable std::mutex porta_;                   // mutable: até ler precisa da chave
  int baterias_ = 0;
};

int main() {
  Cofre cofre;
  {
    std::vector<std::jthread> equipe;
    for (int i = 0; i < 4; ++i)
      equipe.emplace_back([&cofre] { for (int k = 0; k < 100'000; ++k) cofre.guardar(1); });
  }
  std::println("{}", cofre.total());
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra cofre.cpp -o cofre && ./cofre
```

```text saída
400000
```

Quatrocentos mil, sempre. Sem a chave, o número seria menor e diferente a cada vez, como se vê em [Condição de corrida](/conceitos/condicao-de-corrida-e-deadlock-em-cpp).

O `std::scoped_lock` é [RAII](/conceitos/raii-em-cpp): pega no construtor, devolve no destrutor. Com `porta_.lock()` e `porta_.unlock()` à mão, um `return` no meio levaria a chave para casa, e todo o programa pararia.

Repare no desenho da classe: o mutex mora **com** o dado, os dois são `private`, e não existe caminho para mexer no número sem passar pela chave. Ninguém consegue pular a janela.

## As três molduras

| Nome | Quando |
| --- | --- |
| `std::scoped_lock` | O padrão. Segura um mutex ou vários de uma vez |
| `std::lock_guard` | O mais antigo; faz o mesmo com um mutex só |
| `std::unique_lock` | Quando é preciso soltar e pegar de novo, como nas [variáveis de condição](/conceitos/variaveis-de-condicao-em-cpp) |

## Muitos leem, poucos escrevem

O mapa da fase é lido por todos e raramente muda. Com o mutex comum, um leitor atrapalha o outro à toa. O **`std::shared_mutex`** tem dois jeitos de entrar:

```cpp mapa.cpp
#include <map>
#include <mutex>
#include <print>
#include <shared_mutex>
#include <string>
#include <thread>

class Mapa {
 public:
  std::string em(int casa) const {
    std::shared_lock chave(porta_);            // vários leitores juntos
    auto it = casas_.find(casa);
    return it == casas_.end() ? "chão" : it->second;
  }
  void mudar(int casa, std::string o) {
    std::unique_lock chave(porta_);            // sozinho, sem ninguém lendo
    casas_[casa] = std::move(o);
  }

 private:
  mutable std::shared_mutex porta_;
  std::map<int, std::string> casas_;
};

int main() {
  Mapa mapa;
  mapa.mudar(3, "tomada");
  std::jthread a([&] { mapa.mudar(5, "porta"); });
  a.join();
  std::println("{}, {}, {}", mapa.em(3), mapa.em(5), mapa.em(9));
}
```

```bash
g++ -std=c++23 -Wall -Wextra mapa.cpp -o mapa && ./mapa
```

```text saída
tomada, porta, chão
```

Ele é mais pesado que o comum. Só compensa quando as leituras são longas e muitas. Na dúvida, fique no `std::mutex`.

## Segurar pouco

Com a chave na mão, só o indispensável. Compare:

```cpp segurar.cpp trecho
// ruim: lê o disco com a chave na mão, e todo mundo espera
std::scoped_lock chave(porta_);
texturas_[nome] = lerDoDisco(nome);

// melhor: faz o trabalho demorado antes, e pega a chave para guardar
auto t = lerDoDisco(nome);
std::scoped_lock chave(porta_);
texturas_[nome] = std::move(t);
```

Nunca chame, com a chave na mão, uma função que você não conhece, como um callback. Ela pode tentar pegar a mesma chave. O `std::mutex` não é reentrante: quem já tem a chave e pede de novo fica esperando **por si mesmo**, para sempre.

> [!nao] O nome da variável
>
> `std::scoped_lock(porta_);`, sem nome, não protege nada. O objeto nasce e morre na mesma linha, ou o compilador entende outra coisa. Dê sempre um nome.

> [!atencao] Devolver uma referência fura a proteção
>
> Um método que faz `return lista_;` por referência entrega o dado para fora, e quem recebe mexe nele **depois** de a chave ter sido devolvida. Devolva uma cópia, ou receba uma função e execute-a lá dentro, com a chave.
