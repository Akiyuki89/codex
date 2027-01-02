> [!definicao]
>
> **Expor** é registrar funções e classes do C++ para que o script possa usá-las. A lista do que foi exposto é a **fronteira**: o script só alcança o que está nela. Na sol2, uma função entra com `lua["nome"] = funcao` e uma classe com `new_usertype`.

> [!analogia] A janelinha da farmácia de plantão
>
> De madrugada a farmácia atende por uma **janelinha**. Você pede "um xarope", e o farmacêutico confere e entrega. Você não entra, não mexe na prateleira nem abre o caixa. Se pedir algo que não existe, ele diz que não tem. A farmácia funciona a noite toda porque só o que passa pela janelinha passa.

```animacao
janelinha-da-farmacia-cpp
```

## Funções soltas

```cpp funcoes.cpp
#include <print>
#include <string>
#define SOL_ALL_SAFETIES_ON 1
#include <sol/sol.hpp>

int baterias = 2;

int main() {
  sol::state lua;
  lua.open_libraries(sol::lib::base);

  sol::table jogo = lua.create_named_table("jogo");          // tudo dentro de um nome só
  jogo["dizer"] = [](const std::string& t) { std::println("[tela] {}", t); };
  jogo["baterias"] = [] { return baterias; };
  jogo["dar_bateria"] = [](int n) { baterias += std::clamp(n, 0, 10); };

  auto r = lua.safe_script(R"(
    jogo.dar_bateria(1)
    jogo.dar_bateria(500)
    jogo.dizer("agora são " .. jogo.baterias())
    jogo.dar_bateria("muitas")
  )", sol::script_pass_on_error, "@presente.lua");
  if (!r.valid()) {
    sol::error e = r;
    std::string t = e.what();
    std::println("{}", t.substr(0, t.find('\n')));
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra funcoes.cpp -o funcoes -llua -ldl && ./funcoes
```

```text saída
[tela] agora são 13
presente.lua:5: stack index 1, expected number, received string: not a numeric type that fits exactly an integer (number maybe has significant decimals) (bad argument into 'void(int)')
```

O pedido de 500 foi limitado a 10. O texto no lugar do número virou erro com a linha, porque `SOL_ALL_SAFETIES_ON` confere os tipos.

Para um argumento que pode faltar, declare `sol::optional<int>`. Cuidado com um detalhe dele: um texto no lugar do número também conta como "não veio nada", e o erro passa calado.

Guardar tudo em uma tabela `jogo` evita que o script apague uma função sua sem querer, ao criar uma variável com o mesmo nome.

## Uma classe inteira

Primeiro, a tentação: expor o robô com todos os campos. Aí um script escreve `robo.vida = -40`, e o jogo mostra uma vida negativa que nunca existiu em C++. Exponha **ações**, com a regra dentro delas:

```cpp robo.h
#pragma once
#include <algorithm>
#include <optional>
#include <string>
#include <vector>

struct Robo {
  std::string nome;
  int vida = 100;
  float x = 0;
};

struct IdRobo { std::size_t lugar = 0; unsigned geracao = 0; };      // o que o script guarda

class Mundo {
  struct Vaga { std::optional<Robo> robo; unsigned geracao = 1; };
  std::vector<Vaga> vagas;
public:
  IdRobo criar(const std::string& nome) { vagas.push_back({Robo{nome}, 1}); return {vagas.size() - 1, 1}; }
  Robo* achar(IdRobo id) {
    if (id.lugar >= vagas.size() || vagas[id.lugar].geracao != id.geracao) return nullptr;
    return vagas[id.lugar].robo ? &*vagas[id.lugar].robo : nullptr;
  }
  void tirar(IdRobo id) { if (achar(id)) { vagas[id.lugar].robo.reset(); ++vagas[id.lugar].geracao; } }
};
```

O script recebe um `IdRobo`, que é um [handle](/conceitos/identificadores-handles-guid-e-hash-de-nome). Cada método procura o robô de verdade na hora:

```cpp classe.cpp
#include <format>
#include <print>
#include <stdexcept>
#define SOL_ALL_SAFETIES_ON 1
#define SOL_PRINT_ERRORS 0                                       // quem mostra os erros é o nosso código
#include <sol/sol.hpp>
#include "robo.h"

int main() {
  Mundo mundo;
  sol::state lua;
  lua.open_libraries(sol::lib::base);

  auto vivo = [&mundo](IdRobo id) -> Robo& {
    if (Robo* r = mundo.achar(id)) return *r;
    throw std::runtime_error("este robô não existe mais");      // vira erro da Lua
  };

  lua.new_usertype<IdRobo>("Robo", sol::no_constructor,          // o script não fabrica robôs
      "existe", [&](IdRobo id) { return mundo.achar(id) != nullptr; },
      "nome", sol::property([vivo](IdRobo id) { return vivo(id).nome; }),
      "vida", sol::property([vivo](IdRobo id) { return vivo(id).vida; }),          // só leitura
      "x", sol::property([vivo](IdRobo id) { return vivo(id).x; },
                         [vivo](IdRobo id, float v) { vivo(id).x = std::clamp(v, 0.0f, 640.0f); }),
      "ferir", [vivo](IdRobo id, int n) { Robo& r = vivo(id); r.vida = std::max(0, r.vida - std::max(0, n)); },
      sol::meta_function::to_string, [&](IdRobo id) {
        Robo* r = mundo.achar(id);
        return r ? std::format("Robo({}, vida {})", r->nome, r->vida) : std::string("Robo(saiu)");
      });
  lua["criar"] = [&](const std::string& n) { return mundo.criar(n); };
  lua["tirar"] = [&](IdRobo id) { mundo.tirar(id); };

  auto rodar = [&](const char* codigo) {
    auto r = lua.safe_script(codigo, sol::script_pass_on_error, "@fase.lua");
    if (!r.valid()) { sol::error e = r; std::string t = e.what(); std::println("ERRO {}", t.substr(0, t.find('\n'))); }
  };
  rodar(R"(
    f = criar("Faisca")
    f.x = 9000
    f:ferir(30)
    print(f, f.x)
  )");
  rodar("f.vida = 999");
  rodar(R"(
    tirar(f)
    print(f, f:existe())
    print(f.nome)
  )");
}
```

```bash
g++ -std=c++23 -Wall -Wextra classe.cpp -o classe -llua -ldl && ./classe
```

```text saída
Robo(Faisca, vida 70)	640.0
ERRO fase.lua:1: sol: cannot write to a readonly property
Robo(saiu)	false
ERRO este robô não existe mais
```

Três proteções apareceram. O x de 9000 parou em 640. A vida só muda por `ferir`. E o script que guardou `f` depois de o robô sair recebeu uma mensagem. Com um ponteiro cru no lugar do handle, aquela última linha leria memória devolvida. Essa mensagem nasceu no C++ e não traz o número da linha; vale a pena pôr nela o nome da função chamada.

Repare na Lua: `f:ferir(30)` usa **dois-pontos**, que passa o próprio `f` como primeiro argumento. `f.x` usa ponto.

## O que expor

| Em vez de | Prefira | Por quê |
| --- | --- | --- |
| `robo.vida = 0` | `robo:ferir(n)` | A morte toca som, solta item, conta ponto |
| `robo.posicao.x` com três níveis | `robo.x` | Menos travessias, menos para errar |
| A classe interna inteira | Cinco ou seis ações | O que foi exposto é difícil de mudar depois |
| Ponteiro para o objeto | Handle com `existe()` | O script pode guardar por horas |

> [!nao] Exceção atravessa?
>
> Uma exceção do C++ lançada dentro de uma função exposta é pega pela sol2 e vira erro da Lua. Se o seu projeto desliga exceções, devolva `nil` e uma mensagem, que é o costume da própria Lua.

> [!atencao] Referência a algo temporário
>
> Devolver `Robo&` de um elemento de `vector` para o script parece funcionar. No dia em que o `vector` crescer, o endereço muda, e o script continua com o antigo. Copie o valor ou entregue um handle.
