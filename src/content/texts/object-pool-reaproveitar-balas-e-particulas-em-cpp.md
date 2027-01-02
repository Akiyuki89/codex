> [!definicao]
>
> Um **Object Pool** é um conjunto de objetos do mesmo tipo, criados **de uma vez**, que se emprestam e se devolvem. Em vez de fabricar uma bala a cada tiro e jogá-la fora meio segundo depois, o jogo liga e desliga balas que já existem.

> [!analogia] Os sapatos do boliche
>
> O boliche não fabrica um par de sapatos para cada freguês. Há uma **estante** com cinquenta pares. Você pega um, joga, devolve; alguém passa um pano e o próximo usa. Em noite cheia, o quinquagésimo primeiro **espera**, ou joga de meia. E repare no número da comanda: depois que você devolveu, o par 12 é de **outra pessoa**. Reclamar do par 12 já não é com você.

```animacao
sapatos-do-boliche-cpp
```

## Vivos na frente

O jeito de montar o pool muda a velocidade do laço. Aqui os vivos ficam **juntos no começo**, e quem morre troca de lugar com o último vivo:

```cpp pool.h
#pragma once
#include <span>
#include <vector>

template <class T>
class Pool {
 public:
  explicit Pool(std::size_t lugares) : itens_(lugares) {}

  T* pegar() {                                     // nulo: não há lugar
    if (vivos_ == itens_.size()) return nullptr;
    T& novo = itens_[vivos_++];
    novo = T{};                                    // passa o pano: nada do uso anterior fica
    return &novo;
  }

  template <class Morreu>
  void limpar(Morreu morreu) {
    for (std::size_t i = 0; i < vivos_;) {
      if (morreu(itens_[i])) itens_[i] = itens_[--vivos_];   // o último ocupa o lugar
      else ++i;
    }
  }

  std::span<T> vivos() { return {itens_.data(), vivos_}; }

 private:
  std::vector<T> itens_;
  std::size_t vivos_ = 0;
};
```

```cpp tiros.cpp
#include <cstdlib>
#include <new>
#include <print>
#include "pool.h"

long pedidos = 0;
void* operator new(std::size_t n) { ++pedidos; if (void* p = std::malloc(n)) return p; throw std::bad_alloc(); }
void operator delete(void* p) noexcept { std::free(p); }
void operator delete(void* p, std::size_t) noexcept { std::free(p); }

struct Bala { float x = 0, vx = 300; int quadros = 90; };

int main() {
  Pool<Bala> balas(64);
  long antes = pedidos;
  int atiradas = 0, negadas = 0;
  std::size_t maximo = 0;

  for (int q = 0; q < 600; ++q) {                  // dez segundos de partida
    if (q % 2 == 0) { if (balas.pegar()) ++atiradas; else ++negadas; }
    for (Bala& b : balas.vivos()) { b.x += b.vx / 60; --b.quadros; }
    balas.limpar([](const Bala& b) { return b.quadros <= 0; });
    maximo = std::max(maximo, balas.vivos().size());
  }
  long durante = pedidos - antes;
  std::println("{} tiros, {} negados, no máximo {} ao mesmo tempo", atiradas, negadas, maximo);
  std::println("pedidos de memória durante a partida: {}", durante);
}
```

```bash
g++ -std=c++23 -O2 -Wall -Wextra tiros.cpp -o tiros && ./tiros
```

```text saída
300 tiros, 0 negados, no máximo 45 ao mesmo tempo
pedidos de memória durante a partida: 0
```

Trezentos tiros, 64 lugares, nenhum pedido de memória. O laço percorre só os vivos, em sequência, do jeito que o [cache](/conceitos/cache-da-cpu-e-localidade-em-cpp) gosta. A conta do tamanho é direta: 30 tiros por segundo, vivendo 1,5 segundo, dão 45 balas; 64 deixam folga.

A diferença para o [pool alocador](/conceitos/alocadores-arena-pool-e-stack-em-cpp) do módulo 2: lá, o pool entrega **memória**, e cada um fica parado no seu lugar. Aqui, os objetos mudam de lugar, e o ganho é o laço compacto.

## Guardar uma bala

O míssil teleguiado quer lembrar do seu alvo. Com a troca de lugar, um ponteiro ou um índice passa a apontar para **outro** objeto. A solução é a comanda numerada, com uma **geração**:

```cpp comanda.cpp
#include <print>
#include <vector>

struct Comanda { int lugar = -1, geracao = 0; };

class Estante {
 public:
  explicit Estante(int n) : geracao_(n, 0), ocupado_(n, false), vida_(n, 0) {}

  Comanda pegar(int vida) {
    for (int i = 0; i < int(ocupado_.size()); ++i)
      if (!ocupado_[i]) { ocupado_[i] = true; vida_[i] = vida; return {i, geracao_[i]}; }
    return {};
  }
  void devolver(Comanda c) { if (vale(c)) { ocupado_[c.lugar] = false; ++geracao_[c.lugar]; } }   // muda a geração
  bool vale(Comanda c) const { return c.lugar >= 0 && ocupado_[c.lugar] && geracao_[c.lugar] == c.geracao; }
  int* vida(Comanda c) { return vale(c) ? &vida_[c.lugar] : nullptr; }

 private:
  std::vector<int> geracao_;
  std::vector<bool> ocupado_;
  std::vector<int> vida_;
};

int main() {
  Estante e(4);
  Comanda alvo = e.pegar(30);
  std::println("o alvo vale? {}", e.vale(alvo));
  e.devolver(alvo);                                     // o inimigo morreu
  Comanda outro = e.pegar(99);                          // e outro nasceu no mesmo lugar
  std::println("mesmo lugar? {}; o alvo antigo vale? {}", alvo.lugar == outro.lugar, e.vale(alvo));
}
```

```bash
g++ -std=c++23 -Wall -Wextra comanda.cpp -o comanda && ./comanda
```

```text saída
o alvo vale? true
mesmo lugar? true; o alvo antigo vale? false
```

O míssil pergunta "ainda é ele?" e recebe um não, em vez de perseguir um inocente. Isso se chama **handle**, e a versão completa está em [Identificadores e handles](/conceitos/identificadores-handles-guid-e-hash-de-nome).

## E quando enche?

```ramos
O que é mais importante?
Enfeite, como faísca e fumaça -> Não cria. Ninguém nota
Som -> Tira o mais antigo ou o mais baixo
Tiro do jogador -> Aumente o pool. Tiro que não sai é defeito
Inimigo da fase -> Espera um lugar, com uma fila
```

Registre no log, em desenvolvimento, sempre que um pool encher.

## Precisa mesmo?

Um `std::vector<Bala>` com `reserve(64)`, `push_back` e a [troca com o último](/conceitos/remover-elementos-erase-if-e-a-troca-com-o-ultimo-em-cpp) **já é** quase tudo isto. Comece por ele. O pool com nome próprio compensa para objetos caros de montar, como um som aberto ou um inimigo com modelo e animação, e quando se quer um limite fixo.

> [!atencao] Sujeira do uso anterior
>
> A bala nova que nasce com a velocidade, o alvo ou o fogo da antiga é o defeito típico do pool. Limpe ao **pegar**, como no `novo = T{}`, e não ao devolver: assim ninguém esquece.
