> [!definicao]
>
> Um **alocador** é o responsável por entregar pedaços de memória. O `new` usa o alocador geral, que serve para tudo. Jogos costumam pedir **um bloco grande no começo** e reparti-lo com um alocador próprio, mais limitado e muito mais rápido.

> [!analogia] Três jeitos de guardar papel
>
> No balcão há um **bloco de rascunho**: cada recado usa a próxima folha, e no fim do dia o bloco inteiro vai para o lixo. Isso é a **arena**. Na parede, um **quadro de chaves** com ganchos iguais: pega uma, devolve no gancho, outro pega a mesma. Isso é o **pool**. Na copa, a **pilha de bandejas**: só dá para tirar a de cima. Essa é a **stack**.

```animacao
bloco-ganchos-e-bandejas-cpp
```

## O que o new faz de caro

O alocador geral recebe pedidos de qualquer tamanho, em qualquer ordem, de qualquer thread. Para isso ele procura um buraco que sirva, anota quem ocupa o quê e às vezes chama o sistema. Se você sabe algo a mais, como "**tudo isto morre no fim do quadro**", pode pular quase todo esse trabalho.

## Arena: a próxima folha

```cpp arena.cpp
#include <cstddef>
#include <memory>
#include <print>
#include <vector>

class Arena {
 public:
  explicit Arena(std::size_t bytes) : bloco_(bytes) {}

  void* pegar(std::size_t bytes, std::size_t alinhamento) {
    void* p = bloco_.data() + usado_;
    std::size_t resta = bloco_.size() - usado_;
    if (!std::align(alinhamento, bytes, p, resta)) return nullptr;
    usado_ = bloco_.size() - resta + bytes;
    return p;
  }

  void esvaziar() { usado_ = 0; }
  std::size_t usado() const { return usado_; }

 private:
  std::vector<std::byte> bloco_;
  std::size_t usado_ = 0;
};

int main() {
  Arena quadro(1024);

  for (int n = 1; n <= 2; ++n) {
    quadro.pegar(1, 1);
    std::println("quadro {}: depois de 1 byte, usado {}", n, quadro.usado());
    quadro.pegar(sizeof(double), alignof(double));
    std::println("quadro {}: depois de um double, usado {}", n, quadro.usado());
    quadro.esvaziar();
  }
  std::println("cabe 5000? {}", quadro.pegar(5000, 8) != nullptr);
}
```

```bash
g++ -std=c++23 -Wall -Wextra arena.cpp -o arena && ./arena
```

```text saída
quadro 1: depois de 1 byte, usado 1
quadro 1: depois de um double, usado 16
quadro 2: depois de 1 byte, usado 1
quadro 2: depois de um double, usado 16
cabe 5000? false
```

Entregar é **somar um número**. Liberar mil pedaços é voltar o número para zero. O `std::align` pula os bytes que faltam para o [alinhamento](/conceitos/alinhamento-e-padding-em-cpp): por isso 1 + 8 deu 16.

Use para tudo o que vive **um quadro**, ou **uma fase**.

## Pool: ganchos iguais

Balas nascem e morrem a toda hora, em qualquer ordem, e têm todas o mesmo tamanho:

```cpp pool.cpp
#include <array>
#include <print>

struct Bala {
  float x = 0;
  int proximaLivre = -1;
};

template <int N>
class Pool {
 public:
  Pool() {
    for (int i = 0; i < N; ++i) balas_[i].proximaLivre = i + 1 < N ? i + 1 : -1;
  }

  int pegar() {
    if (livre_ == -1) return -1;
    int i = livre_;
    livre_ = balas_[i].proximaLivre;
    return i;
  }

  void devolver(int i) {
    balas_[i].proximaLivre = livre_;
    livre_ = i;
  }

 private:
  std::array<Bala, N> balas_;
  int livre_ = 0;
};

int main() {
  Pool<3> pool;
  int a = pool.pegar();
  int b = pool.pegar();
  int c = pool.pegar();
  std::println("{} {} {}, e mais uma? {}", a, b, c, pool.pegar());
  pool.devolver(b);
  std::println("devolvi a {}, a próxima é {}", b, pool.pegar());
}
```

```bash
g++ -std=c++23 -Wall -Wextra pool.cpp -o pool && ./pool
```

```text saída
0 1 2, e mais uma? -1
devolvi a 1, a próxima é 1
```

O truque: um gancho **vazio** guarda o número do próximo gancho vazio. Não há lista separada, e achar um lugar é imediato. O uso em jogos está em [Object pool](/conceitos/object-pool-reaproveitar-balas-e-particulas-em-cpp).

## Stack: a bandeja de cima

É uma arena que aceita voltar **até uma marca**:

```text a ideia
auto marca = pilha.marcar();
carregarMenu(pilha);
mostrarMenu();
pilha.voltarPara(marca);
```

Tudo o que foi pego depois da marca é devolvido de uma vez. Serve para coisas encaixadas: a fase, e dentro dela o menu de pausa. A condição é devolver **na ordem contrária**.

## Os três, e o geral

| | Tamanhos | Ordem de devolver | Liberar |
| --- | --- | --- | --- |
| Geral (`new`) | Qualquer | Qualquer | Um por um |
| Arena | Qualquer | Nenhuma | Tudo de uma vez |
| Stack | Qualquer | Contrária | Até a marca |
| Pool | **Um só** | Qualquer | Um por um |

```ramos
O que você sabe sobre esses objetos?
Morrem todos juntos -> Arena
São todos iguais e vivem tempos diferentes -> Pool
Um grupo dentro do outro -> Stack
Nada disso -> O alocador geral, sem culpa
```

> [!nao] Não precisa escrever o seu
>
> A biblioteca padrão já traz arena e pool prontos, que funcionam com `std::vector` e `std::string`. Estão em [std::pmr](/conceitos/pmr-alocadores-da-biblioteca-padrao-em-cpp). Escrever um à mão é bom para entender.

> [!atencao] A arena não chama destrutores
>
> Esvaziar só volta o número. Se havia ali um `std::string`, o destrutor dele **não roda**, e a memória que ele pegou em outro lugar vaza. Ponha na arena tipos sem nada a limpar, ou destrua-os antes, como em [placement new](/conceitos/placement-new-e-o-ciclo-de-vida-do-objeto-em-cpp).
