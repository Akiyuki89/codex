> [!definicao]
>
> A **fronteira** é o ponto em que o C++ chama o script ou o script chama o C++. Cada **travessia** pede trabalho: empilhar os argumentos, conferir os tipos, converter e fazer o caminho de volta com a resposta.

> [!analogia] O pedágio da ponte
>
> A fábrica fica de um lado do rio, e a loja do outro. A ponte tem pedágio **por viagem**, e não por peso. Mandar cem carrinhos em cem viagens custa cem pedágios. Um caminhão com os cem paga um. A estrada é a mesma, e a conta no fim do mês não.

```animacao
pedagio-da-ponte-cpp
```

## Medindo cada passo

O programa repete cada operação milhões de vezes e divide o tempo. `nada` é uma função vazia do C++:

```cpp medir.cpp
#include <algorithm>
#include <chrono>
#include <print>
#include <sol/sol.hpp>

[[gnu::noinline]] int somar(int a, int b) { asm volatile(""); return a + b; }
struct Robo { double vida = 100; };

int main() {
  sol::state lua;
  lua.open_libraries(sol::lib::base);
  lua["somar"] = somar;
  lua.new_usertype<Robo>("Robo", "vida", &Robo::vida);
  Robo r;
  lua["r"] = &r;
  lua.script(R"(
    local function soma_lua(a, b) return a + b end
    local somar, r = somar, r
    function vazio(n) for i = 1, n do end end
    function lua_lua(n) for i = 1, n do soma_lua(i, 1) end end
    function lua_cpp(n) for i = 1, n do somar(i, 1) end end
    function ler_campo(n) for i = 1, n do local v = r.vida end end
    local t = { vida = 100 }
    function ler_tabela(n) for i = 1, n do local v = t.vida end end
    function uma(a, b) return a + b end
  )");

  const int n = 2'000'000;
  auto ns = [&](auto f) {
    double melhor = 1e18;
    for (int i = 0; i < 5; ++i) {
      auto t = std::chrono::steady_clock::now();
      f();
      melhor = std::min(melhor, std::chrono::duration<double, std::nano>(std::chrono::steady_clock::now() - t).count());
    }
    return melhor / n;
  };
  auto naLua = [&](const char* nome) { sol::protected_function f = lua[nome]; return ns([&] { f(n); }); };

  sol::protected_function uma = lua["uma"];
  long long s = 0;
  std::println("C++ chama C++            {:6.1f} ns", ns([&] { for (int i = 0; i < n; ++i) s += somar(i, 1); }));
  std::println("Lua chama Lua            {:6.1f} ns", naLua("lua_lua") - naLua("vazio"));
  std::println("Lua chama C++            {:6.1f} ns", naLua("lua_cpp") - naLua("vazio"));
  std::println("C++ chama Lua            {:6.1f} ns", ns([&] { for (int i = 0; i < n; ++i) s += uma(i, 1).get<int>(); }));
  std::println("Lua lê campo de tabela   {:6.1f} ns", naLua("ler_tabela") - naLua("vazio"));
  std::println("Lua lê campo de classe   {:6.1f} ns", naLua("ler_campo") - naLua("vazio"));
  return s == 42;
}
```

```bash
g++ -std=c++23 -O2 medir.cpp -o medir -llua -ldl && ./medir
```

```text saída
C++ chama C++               0.4 ns
Lua chama Lua              11.8 ns
Lua chama C++              15.3 ns
C++ chama Lua              32.0 ns
Lua lê campo de tabela      1.2 ns
Lua lê campo de classe     20.0 ns
```

Os valores mudam de uma máquina para outra. Três coisas chamam a atenção:

- Para a Lua, chamar uma função do C++ custa **quase o mesmo** que chamar uma dela.
- Entrar na Lua a partir do C++ custa mais, porque a sol2 protege a chamada contra erro.
- Ler `r.vida` de uma classe do C++ custa **muitas vezes** o que custa ler de uma tabela. Parece um campo, e por baixo é uma chamada com procura de nome.

Um quadro a 60 por segundo tem 16 milhões de nanossegundos. Mil travessias somem nele. Cem mil já ocupam uma fatia que se vê.

## Dez mil aspiradores, três desenhos

A mesma regra: andar até o Faísca, mais devagar quando a vida é pouca.

```cpp tropa.cpp
#include <algorithm>
#include <chrono>
#include <cmath>
#include <print>
#include <vector>
#include <sol/sol.hpp>

struct Aspirador { float x = 0, vida = 100, pressa = 0; };

int main() {
  sol::state lua;
  lua.open_libraries(sol::lib::base);
  lua.new_usertype<Aspirador>("Aspirador", "x", &Aspirador::x, "vida", &Aspirador::vida);
  lua.script(R"(
    function um(a, alvo, dt)                     -- A: o script faz tudo, um por um
      local p = a.vida < 30 and 20 or 60
      if a.x < alvo then a.x = a.x + p * dt else a.x = a.x - p * dt end
    end
    function pressa(vida)                        -- B: o script só decide, um por um
      return vida < 30 and 20 or 60
    end
    regras = { limite = 30, devagar = 20, depressa = 60 }      -- C: o script diz a regra uma vez
  )");

  std::vector<Aspirador> tropa(10'000);
  for (std::size_t i = 0; i < tropa.size(); ++i) tropa[i] = {float(i % 640), float(i % 100), 0};
  const float alvo = 320, dt = 1 / 60.0f;
  auto andar = [&](Aspirador& a) { a.x += a.x < alvo ? a.pressa * dt : -a.pressa * dt; };

  auto ms = [](auto f) {
    double melhor = 1e9;
    for (int i = 0; i < 20; ++i) {
      auto t = std::chrono::steady_clock::now();
      f();
      melhor = std::min(melhor, std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - t).count());
    }
    return melhor;
  };
  sol::protected_function um = lua["um"], pressa = lua["pressa"];
  std::println("A. script por inimigo:     {:.3f} ms", ms([&] { for (auto& a : tropa) um(&a, alvo, dt); }));
  std::println("B. script só decide:       {:.3f} ms", ms([&] { for (auto& a : tropa) { a.pressa = pressa(a.vida).get<float>(); andar(a); } }));
  std::println("C. uma travessia e pronto: {:.3f} ms", ms([&] {
    sol::table r = lua["regras"];
    float limite = r["limite"], devagar = r["devagar"], depressa = r["depressa"];
    for (auto& a : tropa) { a.pressa = a.vida < limite ? devagar : depressa; andar(a); }
  }));
}
```

```bash
g++ -std=c++23 -O2 tropa.cpp -o tropa -llua -ldl && ./tropa
```

```text saída
A. script por inimigo:     1.871 ms
B. script só decide:       0.344 ms
C. uma travessia e pronto: 0.007 ms
```

No A, cada inimigo paga a chamada **e** cada campo lido ou escrito. No B, uma travessia por inimigo. No C, três números cruzam uma vez, e o laço é C++ puro.

O C não é sempre possível. Ele serve quando a regra é "números". Para um chefe com decisões próprias, o A está ótimo: ele é **um**.

## Como pagar menos pedágio

- **Guarde a função.** Procurar `lua["um"]` a cada chamada é mais um custo. Faça uma vez, como acima.
- **Decida com menos frequência.** Um inimigo pode pensar 5 vezes por segundo e andar 60. Espalhe: cada quadro, um doze avos da tropa.
- **Peça por atacado.** `jogo.inimigos_perto(x, y, raio)` devolve uma lista pronta. Dez mil `distancia(a, b)` não.
- **Avise, não pergunte.** Em vez de o script olhar todo quadro se a porta abriu, o jogo chama `ao_abrir` quando ela abre.
- **Cuide do lixo.** Criar tabelas a cada quadro dá trabalho ao [coletor da Lua](/conceitos/coletor-de-lixo-em-lua). Reaproveite.

> [!nao] E o SOL_ALL_SAFETIES_ON?
>
> Ele foi deixado de fora destas medidas. Com ele, cada travessia confere mais coisas e custa mais. Mantenha ligado durante o desenvolvimento. Com scripts de terceiros, deixe ligado também no jogo final.

> [!atencao] Otimizar sem medir
>
> A primeira suspeita costuma cair no script, e muitas vezes ele gasta 2% do quadro. Abra o [profiler](/conceitos/profilers-perf-tracy-e-vtune-em-cpp) antes de transformar uma regra clara em algo que ninguém consegue mais ajustar.
