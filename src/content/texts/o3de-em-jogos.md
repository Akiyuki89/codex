> [!definicao]
>
> A **O3DE** (*Open 3D Engine*) é uma engine 3D completa, com editor, escrita em C++ e mantida por uma fundação. O código é aberto, e não há royalty sobre o que você vende.

> [!analogia] O galpão comunitário
>
> Um galpão de marcenaria enorme, mantido por uma associação. Tem serra de fita, prensa, cabine de pintura. Não se paga aluguel. Cada máquina tem uma **chave na parede**: você liga as que vai usar. O outro lado: pouca gente frequenta, e às vezes não há a quem perguntar.

```animacao
galpao-comunitario-cpp
```

## De onde veio

**A linha da família**

```fluxo
CryEngine -> Amazon Lumberyard -> O3DE, aberta em 2021
```

Da herança vieram a escala e as ferramentas de mundo grande. O sistema de desenho foi refeito, com o nome de **Atom**.

Em janeiro de 2027, a versão é a **26.10**, de novembro de 2026. O nome é o ano e o mês. Há pacotes prontos para Windows e Linux.

## Três palavras para se localizar

| Palavra | É |
| --- | --- |
| **Gem** | Um pacote: física, desenho, rede, ou o seu próprio código |
| **Componente** | Um comportamento que se encaixa em uma entidade |
| **EBus** | O sistema de recados entre componentes |

Um componente em C++ tem três momentos: `Init`, uma vez; `Activate`, quando entra em cena e liga os recados; `Deactivate`, quando sai e desliga tudo. Uma função estática, a `Reflect`, conta ao editor quais dados ele tem.

## A ideia do EBus

No [sistema de eventos comum](/conceitos/sistema-de-eventos-da-engine), quem ouve se inscreve em **quem avisa**. No EBus, os dois só conhecem o **nome do canal**, e o recado pode ter endereço: "para a entidade 7". Uma versão mínima da ideia, em C++ comum:

```cpp barramento.cpp
#include <functional>
#include <map>
#include <optional>
#include <print>

struct VidaPedidos {                                   // o que se pode pedir nesse canal
  std::function<void(int)> ferir;
  std::function<int()> quanto;
};

struct VidaBus {
  static inline std::map<int, VidaPedidos> ligados;    // endereço: o número da entidade
  static void ligar(int id, VidaPedidos p) { ligados[id] = std::move(p); }
  static void desligar(int id) { ligados.erase(id); }
  static void para(int id, auto&& f) { if (auto i = ligados.find(id); i != ligados.end()) f(i->second); }
  static void para_todos(auto&& f) { for (auto& [id, p] : ligados) f(p); }
};

class VidaComponente {
  int id, vida;
public:
  VidaComponente(int id, int vida) : id(id), vida(vida) {}
  void activate() { VidaBus::ligar(id, {[this](int d) { vida -= d; }, [this] { return vida; }}); }
  void deactivate() { VidaBus::desligar(id); }
};

std::optional<int> vida_de(int id) {
  std::optional<int> r;
  VidaBus::para(id, [&](auto& p) { r = p.quanto(); });
  return r;
}

int main() {
  VidaComponente robo{7, 100}, aspirador{9, 60};
  robo.activate();
  aspirador.activate();

  VidaBus::para(7, [](auto& p) { p.ferir(30); });      // só a entidade 7
  VidaBus::para_todos([](auto& p) { p.ferir(5); });    // uma explosão
  std::println("7 tem {}, 9 tem {}", *vida_de(7), *vida_de(9));

  aspirador.deactivate();                              // saiu da fase
  VidaBus::para(9, [](auto& p) { p.ferir(99); });      // ninguém atende, e nada cai
  std::println("9 responde? {}", vida_de(9).has_value() ? "sim" : "não");
}
```

O resultado:

```text saída
7 tem 65, 9 tem 55
9 responde? não
```

Quem feriu a entidade 7 não incluiu a classe `VidaComponente`. Repare também no último caso: pedir algo a quem saiu **não é erro**. Na engine real, o `Reflect`, as macros e os tipos do canal são mais longos. A ideia é esta.

## Para quem serve

| A favor | Contra |
| --- | --- |
| Código todo aberto, sem royalty | Comunidade pequena |
| Mundo grande, simulação, robótica | Poucas aulas, e menos ainda em português |
| Liga só o que usa | Máquina boa e muito disco para compilar |
| Dá para mudar tudo | Poucas vagas pedem |

Ela aparece mais em simulação e pesquisa do que em jogos conhecidos. Para um **primeiro** jogo, Godot ou raylib levam você mais longe em menos tempo.

> [!atencao] Gratuita não quer dizer leve
>
> O que se economiza em licença volta em horas de compilação e de leitura de código. Ponha as duas contas na mesma folha.
