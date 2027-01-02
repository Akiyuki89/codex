> [!definicao]
>
> A **sol2** é uma biblioteca de C++ que liga o seu programa à **Lua**. Um `sol::state` é um **interpretador** com a sua própria memória. Pelo colchete, `lua["vida"]`, você lê e escreve o que há dentro dele, e chama funções do script como se fossem do C++.

> [!analogia] O hóspede da edícula
>
> Seu Tião recebeu um artesão estrangeiro e o instalou na **edícula**, nos fundos. Ele tem a casinha dele, com as coisas dele. Conversa com a casa por uma **janela**, com a ajuda de um intérprete. Entra pela janela o que o dono da casa passar. Se o hóspede derrubar uma prateleira, foi a da edícula.

```animacao
edicula-do-hospede-cpp
```

## O que instalar

Você precisa da Lua e da sol2, as duas com licença MIT. Com [FetchContent](/conceitos/dependencias-com-fetchcontent-em-cpp) ou [vcpkg](/conceitos/dependencias-com-vcpkg-e-conan) as duas vêm pelo nome. Este módulo usa a **Lua 5.4** e a **sol2 3.5.0**.

Atenção à versão: a 3.3.0, ainda muito citada em tutoriais, não compila no GCC 15 com as opções comuns. Se cair nela, atualize.

Sem a sol2, a conversa é feita pela interface em C da Lua, com uma pilha de valores. Vale conhecer, em [Embutir Lua em C](/conceitos/embutir-lua-em-c), porque a sol2 é uma camada por cima dela.

## Ler uma configuração

Um arquivo Lua também serve de arquivo de dados, com a vantagem de aceitar contas e comentários:

```lua inimigos.lua
local facil = 0.5          -- contas são permitidas

aspirador = {
  nome = "Aspirador",
  vida = 4 * facil,
  velocidade = 60,
  solta = { "poeira", "bateria" },
}

function dano(base, tipo)
  if tipo == "agua" then return base * 3 end
  return base
end
```

```cpp ler.cpp
#include <print>
#include <string>
#define SOL_ALL_SAFETIES_ON 1                            // confere tipos em toda conversa
#include <sol/sol.hpp>

int main() {
  sol::state lua;
  lua.open_libraries(sol::lib::base, sol::lib::math);    // só o que o script precisa

  auto carga = lua.safe_script_file("inimigos.lua", sol::script_pass_on_error);
  if (!carga.valid()) {
    sol::error e = carga;
    std::println("script com erro: {}", e.what());
    return 1;
  }

  sol::table a = lua["aspirador"];
  std::string nome = a["nome"];
  double vida = a["vida"];
  double alcance = a["alcance"].get_or(80.0);            // não está no arquivo: vale o padrão
  std::println("{}: vida {}, alcance {}", nome, vida, alcance);

  sol::table solta = a["solta"];
  for (std::size_t i = 1; i <= solta.size(); ++i)        // na Lua, a lista começa em 1
    std::println("  solta {}", solta[i].get<std::string>());

  sol::protected_function dano = lua["dano"];
  double d = dano(2, "agua");
  std::println("dano da água: {}", d);
}
```

```bash
g++ -std=c++23 -Wall -Wextra ler.cpp -o ler -llua -ldl && ./ler
```

```text saída
Aspirador: vida 2, alcance 80
  solta poeira
  solta bateria
dano da água: 6
```

`get_or` é o melhor amigo de quem lê configuração: campo ausente vira um padrão, sem susto. O `alcance` não existe no arquivo e ninguém caiu.

## Quando o script erra

O script vai errar. Um nome digitado errado, uma conta com `nil`. O jogo precisa continuar. Há três momentos, e todos passam pelo mesmo teste `valid()`:

```cpp falhas.cpp
#include <print>
#include <string>
#define SOL_ALL_SAFETIES_ON 1
#include <sol/sol.hpp>

std::string primeiraLinha(const sol::error& e) {
  std::string t = e.what();
  return t.substr(0, t.find('\n'));                      // o resto é o caminho das chamadas
}

int main() {
  sol::state lua;
  lua.open_libraries(sol::lib::base);

  auto tentar = [&](const char* codigo) {
    auto r = lua.safe_script(codigo, sol::script_pass_on_error, "@missao.lua");
    if (!r.valid()) { sol::error e = r; std::println("carregar: {}", primeiraLinha(e)); }
  };
  tentar("function f( return 1 end");                    // 1. não é Lua válida
  tentar("premio = bonus + 10");                         // 2. falha ao rodar

  tentar("function curar(h) return h.vida + 1 end");     // esta carrega bem
  sol::protected_function curar = lua["curar"];
  sol::protected_function_result r = curar(7);           // 3. falha ao ser chamada
  if (!r.valid()) { sol::error e = r; std::println("chamar:   {}", primeiraLinha(e)); }

  sol::optional<sol::protected_function> voar = lua["voar"];
  std::println("voar existe? {}", voar ? "sim" : "não");
}
```

```bash
g++ -std=c++23 -Wall -Wextra falhas.cpp -o falhas -llua -ldl && ./falhas
```

```text saída
carregar: missao.lua:1: <name> or '...' expected near 'return'
carregar: missao.lua:1: attempt to perform arithmetic on a nil value (global 'bonus')
chamar:   missao.lua:1: attempt to index a number value (local 'h')
voar existe? não
```

Cada mensagem traz o arquivo e a linha. (O `@` antes do nome diz à Lua que aquilo é um nome de arquivo.) Mostre-as na tela da versão de desenvolvimento, e grave no [log](/conceitos/logs-em-uma-engine) na versão final.

Use sempre `protected_function`. A `sol::function` comum supõe que tudo dá certo.

## Um estado ou vários?

| | Um só para o jogo | Um por mod ou por sistema |
| --- | --- | --- |
| Memória | Menor | Algumas dezenas de KB a mais cada |
| Scripts conversam | Direto | Só através do C++ |
| Erro de um afeta outro | Pode | Não |
| Threads | Uma de cada vez | Cada estado em uma thread |

Comece com um. Um `sol::state` **não pode** ser usado por duas threads ao mesmo tempo.

Ele também é o dono de tudo que veio dele. Uma `sol::table` ou uma função guardada precisa morrer **antes** do estado. Como membros de uma classe são destruídos de baixo para cima, declare o `sol::state` primeiro.

> [!nao] Tempo de compilação
>
> A sol2 usa muitos templates, e cada `.cpp` que a inclui demora mais. Concentre a ponte em um ou dois arquivos e deixe o resto do jogo sem saber que a Lua existe.

> [!atencao] Esquecer o valid
>
> Converter direto, `int x = funcao();`, com a função quebrada, lança uma exceção ou encerra o programa. Guarde o resultado, confira `valid()` e só depois converta.
