> [!definicao]
>
> O **inventário** é a lista do que o personagem carrega. A dificuldade está em duas separações: o **modelo** do item ("bateria: pesa 1, empilha até 20") e o **exemplar** ("estas 7 baterias aqui"); e a **regra** de quanto cabe.

> [!analogia] A mochila da escola
>
> A mochila tem bolsos. No bolso da frente cabem **dez lápis juntos**, porque são todos iguais. O caderno ocupa um bolso sozinho, e **este** caderno tem o nome da Ana e três folhas rasgadas: não dá para trocar por outro. Chegou mais um livro e não cabe? Ele fica **na mesa**. Ninguém o joga fora por a mochila estar cheia.

```animacao
mochila-da-escola-cpp
```

## Modelo e exemplar

| | Modelo | Exemplar |
| --- | --- | --- |
| Quantos existem | Um por tipo de item | Um por casa da mochila |
| Guarda | Nome, ícone, peso, limite da pilha | Quantidade, desgaste, apelido |
| Muda durante o jogo | Nunca | Sempre |
| Vem de | Um arquivo de dados | Da partida |

É o [Type Object](/conceitos/type-object-tipos-criados-por-dados-em-cpp) aplicado a itens. O exemplar aponta para o modelo por um **identificador** em texto ou número.

## Guardar e devolver a sobra

```cpp mochila.h
#pragma once
#include <algorithm>
#include <map>
#include <optional>
#include <string>
#include <vector>

struct Modelo { std::string nome; int pilha = 1; float peso = 1; };
using Catalogo = std::map<std::string, Modelo>;

struct Pilha { std::string id; int quantos = 1; int desgaste = 0; };

class Mochila {
 public:
  Mochila(const Catalogo& c, size_t casas, float pesoMaximo) : cat_(&c), casas_(casas), pesoMaximo_(pesoMaximo) {}

  int guardar(const std::string& id, int n) {                // devolve quantos NÃO couberam
    const Modelo& m = cat_->at(id);
    const int pesados = std::max(0, n - aguenta(m));         // o que passaria do peso nem entra
    n -= pesados;
    for (auto& casa : casas_)                                // 1. completa as pilhas que já existem
      if (casa && casa->id == id && casa->desgaste == 0) {
        int cabe = std::min(n, m.pilha - casa->quantos);
        casa->quantos += cabe;
        n -= cabe;
      }
    for (auto& casa : casas_)                                // 2. abre pilhas novas
      if (!casa && n > 0) {
        int cabe = std::min(n, m.pilha);
        casa = Pilha{id, cabe};
        n -= cabe;
      }
    return n + pesados;
  }

  bool tirar(const std::string& id, int n) {                 // tudo ou nada
    if (quantos(id) < n) return false;
    for (auto& casa : casas_) {
      if (!casa || casa->id != id || n == 0) continue;
      int leva = std::min(n, casa->quantos);
      casa->quantos -= leva;
      n -= leva;
      if (casa->quantos == 0) casa.reset();
    }
    return true;
  }
  int quantos(const std::string& id) const {
    int t = 0;
    for (const auto& c : casas_) if (c && c->id == id) t += c->quantos;
    return t;
  }
  float peso() const {
    float t = 0;
    for (const auto& c : casas_) if (c) t += cat_->at(c->id).peso * float(c->quantos);
    return t;
  }
  const std::vector<std::optional<Pilha>>& casas() const { return casas_; }

 private:
  int aguenta(const Modelo& m) const { return m.peso <= 0 ? 1'000'000 : std::max(0, int((pesoMaximo_ - peso()) / m.peso)); }
  const Catalogo* cat_;
  std::vector<std::optional<Pilha>> casas_;
  float pesoMaximo_;
};
```

```cpp main.cpp
#include <print>
#include "mochila.h"

int main() {
  const Catalogo catalogo{{"bateria", {"Bateria", 20, 0.5f}}, {"parafuso", {"Parafuso", 50, 0.1f}}, {"chave", {"Chave inglesa", 1, 3}}};
  Mochila m(catalogo, 4, 30);
  auto mostrar = [&] {
    for (const auto& c : m.casas()) std::print("[{:<12}]", c ? c->id + " " + std::to_string(c->quantos) : "");
    std::println(" peso {:.1f}", m.peso());
  };
  std::println("guardar 25 baterias: sobraram {}", m.guardar("bateria", 25));
  mostrar();
  std::println("guardar 3 chaves: sobraram {}", m.guardar("chave", 3));
  mostrar();
  std::println("tirar 22 baterias: {}", m.tirar("bateria", 22) ? "ok" : "não tem");
  mostrar();
  std::println("tirar 10 baterias: {}", m.tirar("bateria", 10) ? "ok" : "não tem");
  std::println("guardar 200 parafusos: sobraram {}", m.guardar("parafuso", 200));
  mostrar();
}
```

```bash
g++ -std=c++23 -Wall -Wextra main.cpp -o main && ./main
```

```text saída
guardar 25 baterias: sobraram 0
[bateria 20  ][bateria 5   ][            ][            ] peso 12.5
guardar 3 chaves: sobraram 1
[bateria 20  ][bateria 5   ][chave 1     ][chave 1     ] peso 18.5
tirar 22 baterias: ok
[            ][bateria 3   ][chave 1     ][chave 1     ] peso 7.5
tirar 10 baterias: não tem
guardar 200 parafusos: sobraram 150
[parafuso 50 ][bateria 3   ][chave 1     ][chave 1     ] peso 12.5
```

Repare no retorno de `guardar`. Uma função que devolvesse só `false` deixaria uma pergunta no ar: entraram alguns ou nenhum? Com o número, quem chamou sabe o que deixar no chão.

E `tirar` confere **antes** de mexer. Tirar 3 e descobrir que faltam 7 obrigaria a devolver.

## Itens que não são iguais

Uma espada com desgaste 40 não se junta com uma nova. O teste `casa->desgaste == 0` cuida disso: só se empilha o que é **idêntico**. Quando os exemplares ganham muitas particularidades, encantos, apelido, dono, guarde-as em uma ficha à parte, com um número próprio, e deixe a pilha para os comuns.

## Trocar entre duas mochilas

Passar 10 baterias do baú para o Faísca são dois passos: tirar de um, guardar no outro. Se o segundo falha no meio, itens somem ou se duplicam. Siga esta ordem:

1. Veja se a origem tem.
2. Guarde no destino e anote quantos entraram.
3. Tire da origem **só os que entraram**.

Duplicar item é o defeito mais procurado por jogadores mal-intencionados. Em jogo em rede, a troca inteira acontece no [servidor](/conceitos/servidor-com-autoridade-em-jogos).

## Que limite usar?

| Limite | Sensação | Cuidado |
| --- | --- | --- |
| Número de casas | Claro, visual | Muito item pequeno entope |
| Peso | Parece real | Vira conta de cabeça; costuma irritar |
| Grade com formatos | Um quebra-cabeça de arrumar | Toma tempo; precisa de botão "arrumar" |
| Nenhum | Livre | A lista fica enorme: capriche na busca |

O limite deve criar uma **escolha interessante**. Se o resultado é voltar ao baú a cada cinco minutos, ele está só gastando o tempo da pessoa.

## Salvar

Grave `{"id": "bateria", "quantos": 7}`, e nunca o peso ou o nome. Assim, mudar o peso da bateria no catálogo vale também para quem já tinha salvado. E prepare-se para o item que **não existe mais**: ao carregar um id desconhecido, avise e troque por algo, em vez de fechar o jogo.

> [!atencao] Ponteiro para dentro do vector
>
> A tela guarda um `Pilha*` do item arrastado. A mochila cresce, o [vector muda de lugar](/conceitos/capacidade-reserve-e-invalidacao-de-iteradores-em-cpp) e o ponteiro aponta para lixo. Guarde o **número da casa**, que continua valendo.
