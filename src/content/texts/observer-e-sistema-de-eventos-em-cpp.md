> [!definicao]
>
> No **[Observer](/conceitos/observer)**, um objeto mantém uma lista de interessados e avisa todos quando algo acontece. Um **sistema de eventos** generaliza: qualquer parte do jogo **publica** um acontecimento, e qualquer outra o **assina**. Em C++, a parte delicada é o tempo de vida: o que fazer quando um interessado deixa de existir.

> [!analogia] O grupo de avisos da escola
>
> A escola tem um **grupo de mensagens**. A secretária escreve "amanhã não há aula", e cada família faz o que quiser com isso: uma dorme, outra marca dentista. Ela não liga para quarenta casas, nem sabe quem está lá. Mas é preciso **sair do grupo** ao mudar de escola. Se o número continua na lista e agora é de outra pessoa, alguém vai receber avisos que não entende.

```animacao
grupo-da-escola-cpp
```

## A lista de interessados

```cpp evento.h
#pragma once
#include <algorithm>
#include <functional>
#include <memory>
#include <utility>
#include <vector>

template <class Dado>
class Evento {
  struct Lista { std::vector<std::pair<int, std::function<void(const Dado&)>>> f; int proximo = 0; };

 public:
  // Enquanto este objeto viver, a assinatura vale.
  class Assinatura {
   public:
    Assinatura() = default;
    Assinatura(std::weak_ptr<Lista> l, int id) : lista_(std::move(l)), id_(id) {}
    Assinatura(Assinatura&& o) noexcept : lista_(std::exchange(o.lista_, {})), id_(o.id_) {}
    Assinatura& operator=(Assinatura&& o) noexcept { cancelar(); lista_ = std::exchange(o.lista_, {}); id_ = o.id_; return *this; }
    ~Assinatura() { cancelar(); }
    void cancelar() {
      if (auto l = lista_.lock()) std::erase_if(l->f, [&](auto& p) { return p.first == id_; });
      lista_.reset();
    }
   private:
    std::weak_ptr<Lista> lista_;
    int id_ = 0;
  };

  [[nodiscard]] Assinatura assinar(std::function<void(const Dado&)> f) {
    lista_->f.emplace_back(lista_->proximo, std::move(f));
    return {lista_, lista_->proximo++};
  }

  void publicar(const Dado& d) const {
    auto copia = lista_->f;                   // alguém pode entrar ou sair durante o aviso
    for (auto& [id, f] : copia)
      if (std::ranges::any_of(lista_->f, [&](auto& p) { return p.first == id; })) f(d);   // ainda está aqui?
  }

 private:
  std::shared_ptr<Lista> lista_ = std::make_shared<Lista>();
};
```

A `Assinatura` é [RAII](/conceitos/raii-em-cpp): ao morrer, sai do grupo. O `[[nodiscard]]` faz o compilador reclamar se você não a guardar, porque ela morreria na mesma linha e nada seria avisado. O [`weak_ptr`](/conceitos/shared-ptr-e-weak-ptr-em-cpp) cobre o caso contrário, em que o **evento** morre antes.

## No jogo

```cpp jogo.cpp
#include <print>
#include "evento.h"

struct PegouBateria { int total; };

class Placar {
 public:
  explicit Placar(Evento<PegouBateria>& e)
      : a_(e.assinar([this](const PegouBateria& p) { std::println("  placar: {}", p.total); })) {}
 private:
  Evento<PegouBateria>::Assinatura a_;
};

int main() {
  Evento<PegouBateria> pegou;
  auto som = pegou.assinar([](const auto&) { std::println("  som: plim"); });
  auto conquista = pegou.assinar([](const PegouBateria& p) { if (p.total == 3) std::println("  conquista: colecionador"); });

  {
    Placar placar(pegou);
    std::println("bateria 1");
    pegou.publicar({1});
  }                                                 // o placar foi embora, e a assinatura também
  std::println("bateria 3");
  pegou.publicar({3});
}
```

```bash
g++ -std=c++23 -Wall -Wextra jogo.cpp -o jogo && ./jogo
```

```text saída
bateria 1
  som: plim
  placar: 1
bateria 3
  som: plim
  conquista: colecionador
```

Para criar a tela de conquistas, ninguém mexeu na regra de pegar baterias. É a vantagem central.

Sem a assinatura automática, o `[this]` do placar apontaria para um objeto morto no segundo aviso. Esse é o defeito número um de sistemas de eventos em C++.

## Agora ou depois

`publicar` chama todos **na hora**. Se, no meio da física, um inimigo morre e alguém reage apagando-o da lista, o laço que andava por ela quebra. A saída é uma **fila**: anote agora e avise no fim do quadro.

```cpp fila.cpp
#include <print>
#include <vector>

struct Morreu { int inimigo; };

int main() {
  std::vector<int> vidas{5, 0, 8, 0};
  std::vector<Morreu> fila;

  for (int i = 0; i < int(vidas.size()); ++i)       // a física: só anota
    if (vidas[i] <= 0) fila.push_back({i});

  for (auto it = fila.rbegin(); it != fila.rend(); ++it) {   // fim do quadro: ninguém está no laço
    std::println("enterrar o inimigo {}", it->inimigo);
    vidas.erase(vidas.begin() + it->inimigo);
  }
  std::println("sobraram {}", vidas.size());
}
```

```bash
g++ -std=c++23 -Wall -Wextra fila.cpp -o fila && ./fila
```

```text saída
enterrar o inimigo 3
enterrar o inimigo 1
sobraram 2
```

| | Na hora | Na fila |
| --- | --- | --- |
| Quando a reação acontece | No meio de quem publicou | Em um ponto combinado do quadro |
| Risco | Mexer em algo que está em uso | O fato já pode ser velho |
| Bom para | Som, interface | Criar e destruir objetos |

Uma versão completa, com vários tipos de evento, está em [Sistema de eventos da engine](/conceitos/sistema-de-eventos-da-engine).

## Quando não usar

Se A precisa de B **para funcionar**, chame B. Evento é para o "a quem interessar possa". Um jogo em que tudo é evento fica impossível de seguir: você lê a linha que publica e não descobre o que acontece depois.

> [!atencao] O eco sem fim
>
> O som reage à bateria publicando "tocou som", o placar reage a isso publicando "mudou", e alguém reage a "mudou" dando uma bateria. Evite publicar um evento dentro da reação a outro. Com a fila, ao menos, o eco fica visível: ela não esvazia.
