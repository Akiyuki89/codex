> [!definicao]
>
> Em [ECS na prática com EnTT](/conceitos/ecs-na-pratica-com-entt) você usou o **registry**. A mesma biblioteca traz outras peças que todo jogo acaba precisando: **recados**, **tarefas encadeadas** e **grupos**. Cada uma funciona sozinha.

> [!analogia] O canivete no bolso
>
> Muita gente compra o canivete pela lâmina. Um dia a garrafa não abre, e lá está o **abridor**, que sempre esteve ali. Depois a chave de fenda. Ninguém usa tudo todo dia, e nenhuma peça atrapalha a outra enquanto está dobrada.

```animacao
canivete-no-bolso-cpp
```

## Recados e tarefas

No programa abaixo, pegar uma bateria avisa o placar, e a porta do chefe segue um roteiro: treme, abre, e chama o chefe.

```cpp pecas.cpp
#include <entt/entt.hpp>
#include <print>
#include <string>

struct PegouBateria { entt::entity quem; int valor; };

struct Placar {
  int pontos = 0;
  void ao_pegar(const PegouBateria& e) { pontos += e.valor; std::println("    placar: {}", pontos); }
};

// uma tarefa que dura alguns quadros
struct Esperar : entt::process {
  Esperar(const allocator_type& a, std::string o_que, float segundos) : entt::process{a}, nome(std::move(o_que)), falta(segundos) {}
  void update(const delta_type dt, void*) override {
    falta -= float(dt) / 1000;
    if (falta <= 0) { std::println("    terminou: {}", nome); succeed(); }
  }
  std::string nome;
  float falta;
};

int main() {
  entt::registry mundo;
  entt::dispatcher recados;
  entt::scheduler tarefas;
  Placar placar;
  recados.sink<PegouBateria>().connect<&Placar::ao_pegar>(placar);

  auto faisca = mundo.create();
  tarefas.attach<Esperar>("a porta treme", 0.5f)
      .then<Esperar>("a porta abre", 0.5f)
      .then<Esperar>("o chefe entra", 0.2f);

  for (int passo = 1; passo <= 6; ++passo) {
    std::println("passo {}", passo);
    if (passo == 2) { recados.enqueue<PegouBateria>(faisca, 10); recados.enqueue<PegouBateria>(faisca, 25); std::println("    pegou duas"); }
    tarefas.update(250);                 // um quarto de segundo, em milissegundos
    recados.update();                    // agora, sim, os recados são entregues
  }
  std::println("tarefas vivas: {}", tarefas.size());
}
```

```bash
g++ -std=c++23 -Wall -Wextra pecas.cpp -o pecas && ./pecas
```

```text saída
passo 1
passo 2
    pegou duas
    terminou: a porta treme
    placar: 10
    placar: 35
passo 3
passo 4
    terminou: a porta abre
passo 5
    terminou: o chefe entra
passo 6
tarefas vivas: 0
```

O `enqueue` guarda; o `update` entrega. Isso evita o recado chegar **no meio** de um laço que está apagando entidades. Quando precisa ser já, há o `trigger`, que entrega na hora.

E o roteiro da porta ficou escrito em ordem, sem uma variável `estadoDaPorta` e sem três `if`.

## Grupos: o laço mais quente

Uma view sobre dois componentes procura, para cada entidade da lista menor, a parte dela na outra lista. Um **group** mantém os dois **na mesma ordem**, lado a lado:

```cpp grupo.cpp
#include <chrono>
#include <entt/entt.hpp>
#include <print>

struct Posicao { float x, y; };
struct Velocidade { float x, y; };

template <typename F> double medir(F f) {
  double melhor = 1e9;
  for (int r = 0; r < 40; ++r) {
    auto a = std::chrono::steady_clock::now(); f();
    melhor = std::min(melhor, std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - a).count());
  }
  return melhor;
}

void encher(entt::registry& r) {
  std::vector<entt::entity> e(200'000);
  r.create(e.begin(), e.end());
  for (size_t i = 0; i < e.size(); ++i) r.emplace<Posicao>(e[i], 0.f, 0.f);
  for (size_t i = 0; i < e.size(); ++i) r.emplace<Velocidade>(e[(i * 7919) % e.size()], 1.f, 1.f);   // em outra ordem
}

int main() {
  entt::registry a, b;
  encher(a); encher(b);
  auto grupo = b.group<Posicao, Velocidade>();                      // organiza as duas listas
  double v = medir([&] { for (auto [e, p, s] : a.view<Posicao, Velocidade>().each()) { p.x += s.x; p.y += s.y; } });
  double g = medir([&] { for (auto [e, p, s] : grupo.each()) { p.x += s.x; p.y += s.y; } });
  std::println("a view levou {:.1f} vezes o tempo do grupo", v / g);
}
```

O resultado:

```text saída
a view levou 9.8 vezes o tempo do grupo
```

Este é um caso **feito para doer**: as velocidades foram criadas fora de ordem. Em um jogo comum a diferença é menor. O preço: cada componente só pode ser organizado por **um** grupo, e acrescentar ou tirar fica mais caro. Meça antes, e reserve para um ou dois laços.

## O resto do canivete

| Peça | Serve para |
| --- | --- |
| `entt::resource_cache` | Carregar cada arquivo uma vez, como em [Gerenciador de recursos](/conceitos/gerenciador-de-recursos-em-jogos) |
| `entt::meta` | Perguntar a um tipo que campos ele tem, para o editor e para salvar |
| `entt::snapshot` | Gravar e ler o registry inteiro |
| `entt::sigh`, `entt::delegate` | Avisos simples, sem alocar |
| `entt::hashed_string` | Um texto que vira número na compilação |
| `entt::organizer` | Descobrir quais sistemas podem rodar ao mesmo tempo |

A EnTT aparece em jogos grandes: a Mojang a cita entre as bibliotecas do Minecraft.

> [!atencao] Erro de quilômetro
>
> Um tipo errado em um template da EnTT gera uma mensagem enorme. Procure a primeira linha que cita **um arquivo seu**, como em [Como ler um erro do compilador](/conceitos/como-ler-um-erro-do-compilador-em-cpp).
