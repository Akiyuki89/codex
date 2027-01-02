> [!definicao]
>
> Um **inventário** é o teste perfeito para memória: itens nascem, mudam de mãos, são usados e somem. O objetivo é que **em nenhum momento** um item tenha dois donos ou nenhum. Este exercício junta o módulo inteiro.

> [!analogia] O balcão de achados e perdidos
>
> Cada objeto do balcão tem **uma ficha**, e a ficha diz com quem ele está **agora**: na prateleira, com o segurança ou com o dono. Ao passar de mão, a ficha anda junto. No fim do dia, conta-se tudo. Se o número não bate, alguém entregou sem registrar, ou registrou sem entregar.

```animacao
achados-e-perdidos-cpp
```

## As decisões, antes do código

| Pergunta | Decisão |
| --- | --- |
| Quem é dono de um item? | O `Recipiente` onde ele está |
| Como se escreve isso? | `std::vector<std::unique_ptr<Item>>` |
| E para só olhar? | `const Item*`, que pode ser `nullptr` |
| E se a mochila estiver cheia? | O item **volta** para quem tentou guardar |
| Como provar que nada vazou? | Contar quantos itens estão vivos |

A quarta linha é a mais interessante. Se `guardar` recebe a posse e a mochila está cheia, o item não pode sumir no caminho. E em `passar`, se o destino recusar, ele volta para a origem, onde sempre cabe, porque acabou de sair de lá.

## O código

```cpp inventario.cpp
#include <algorithm>
#include <memory>
#include <print>
#include <string>
#include <string_view>
#include <utility>
#include <vector>

struct Item {
  static inline int vivos = 0;
  std::string nome;
  int peso;

  Item(std::string n, int p) : nome(std::move(n)), peso(p) { ++vivos; }
  ~Item() { --vivos; }
  Item(const Item&) = delete;
  Item& operator=(const Item&) = delete;
};

using Posse = std::unique_ptr<Item>;

class Recipiente {
 public:
  Recipiente(std::string nome, int pesoMaximo) : nome_(std::move(nome)), pesoMaximo_(pesoMaximo) {}

  [[nodiscard]] Posse guardar(Posse item) {
    if (!item || peso() + item->peso > pesoMaximo_) return item;
    itens_.push_back(std::move(item));
    return nullptr;
  }

  [[nodiscard]] Posse tirar(std::string_view nome) {
    auto lugar = std::ranges::find(itens_, nome, [](const Posse& i) -> std::string_view { return i->nome; });
    if (lugar == itens_.end()) return nullptr;
    Posse item = std::move(*lugar);
    itens_.erase(lugar);
    return item;
  }

  const Item* maisPesado() const {
    auto lugar = std::ranges::max_element(itens_, {}, [](const Posse& i) { return i->peso; });
    return lugar == itens_.end() ? nullptr : lugar->get();
  }

  int peso() const {
    int total = 0;
    for (const auto& i : itens_) total += i->peso;
    return total;
  }

  void mostrar() const {
    std::print("{} ({}/{}):", nome_, peso(), pesoMaximo_);
    for (const auto& i : itens_) std::print(" {}", i->nome);
    std::println("");
  }

 private:
  std::string nome_;
  int pesoMaximo_;
  std::vector<Posse> itens_;
};

bool passar(Recipiente& de, Recipiente& para, std::string_view nome) {
  Posse item = de.tirar(nome);
  if (!item) return false;
  Posse sobrou = para.guardar(std::move(item));
  if (!sobrou) return true;
  [[maybe_unused]] Posse resto = de.guardar(std::move(sobrou));
  return false;
}

int main() {
  {
    Recipiente mochila("mochila", 10);
    Recipiente bau("baú", 50);

    for (auto [nome, peso] : {std::pair{"bateria", 4}, {"mola", 2}, {"motor", 9}}) {
      if (Posse sobrou = mochila.guardar(std::make_unique<Item>(nome, peso))) {
        std::println("não coube: {}", sobrou->nome);
      }
    }
    mochila.mostrar();

    std::println("passou a bateria? {}", passar(mochila, bau, "bateria"));
    std::println("passou a espada? {}", passar(mochila, bau, "espada"));
    mochila.mostrar();
    bau.mostrar();

    if (const Item* p = bau.maisPesado()) std::println("o mais pesado do baú: {}", p->nome);
    std::println("itens vivos: {}", Item::vivos);
  }
  std::println("itens vivos no fim: {}", Item::vivos);
}
```

Rode com os vigias ligados:

```bash
g++ -std=c++23 -Wall -Wextra -g -fsanitize=address,undefined inventario.cpp -o inventario && ./inventario
```

```text saída
não coube: motor
mochila (6/10): bateria mola
passou a bateria? true
passou a espada? false
mochila (2/10): mola
baú (4/50): bateria
o mais pesado do baú: bateria
itens vivos: 2
itens vivos no fim: 0
```

O motor não coube, e foi destruído no fim daquela volta do laço, junto com a variável `sobrou`. Por isso há **dois** vivos, e não três. No fim, zero, e nenhum relatório do sanitizer.

## Siga a posse de um item

**A bateria muda de lugar**

```fluxo
make_unique | Nasce. A dona é a variável temporária
guardar | A posse entra pelo parâmetro e vai para a lista
tirar | Sai da lista e volta para quem chamou
guardar no baú | Entra na outra lista
fim do bloco | O baú morre, a lista morre, a bateria morre
```

Em cada linha há **um** dono. Se você consegue contar essa história, o código não vaza.

## O que vale reparar

- **`[[nodiscard]]`** faz o compilador reclamar se alguém chamar `guardar` e ignorar o que voltou. Seria o jeito mais comum de perder um item.
- **O item não pode ser copiado**, com `= delete`. Copiar uma espada mágica seria um defeito famoso em jogos em rede: a duplicação de itens.
- **`maisPesado` empresta.** O ponteiro vale até a próxima mudança no baú. Não guarde.
- **Nenhum destrutor de limpeza.** O único `~Item` está ali para contar. É a [regra do zero](/conceitos/regra-dos-zero-tres-e-cinco-em-cpp).

## Agora é com você

1. Acrescente `usar(nome)`, que tira o item e devolve o efeito dele. O item deve sumir.
2. Empilhe itens iguais: três molas em uma ficha, com um campo `quantos`.
3. Faça `esvaziarPara(outro)`, que passa tudo o que couber e deixa o resto.
4. Quebre de propósito: guarde o ponteiro de `maisPesado()`, tire o item, e use o ponteiro. Veja o que o ASan diz.

> [!nao] Precisava de unique_ptr?
>
> Para itens simples, não: `std::vector<Item>` bastaria, e seria mais rápido. Ele se paga quando os itens são de tipos diferentes, grandes, ou quando outras partes precisam de um endereço que não muda. Na dúvida, comece com a lista comum.

> [!atencao] Módulo de memória concluído
>
> Se você guardar uma frase só, guarde esta: **todo objeto tem um dono, e o tipo diz quem é**. Com ela, o resto deste módulo vira detalhe. O próximo passo é dar comportamento aos seus tipos, em [Classes e structs](/conceitos/classes-e-structs-em-cpp).
