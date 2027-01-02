> [!definicao]
>
> Dar **scripting** à engine é permitir que parte do comportamento more em arquivos de texto, lidos enquanto o jogo roda. Na Bancada, o script é um **componente**: a entidade guarda o nome do arquivo Lua, e um sistema chama a função dele a cada passo.

> [!analogia] O aprendiz na bancada do canto
>
> Seu Tião deixa o aprendiz inventar brinquedos, mas em uma **bancada separada**, com uma caixa de ferramentas escolhida: martelo, lixa, cola. A serra elétrica fica trancada. Se a cola escorrer, suja aquela bancada e mais nenhuma. E se o brinquedo der certo, vai para a vitrine como qualquer outro.

```animacao
aprendiz-na-bancada-cpp
```

## O que já se sabe

Como abrir a Lua de dentro do C++ está em [Embutir Lua com sol2](/conceitos/embutir-lua-com-sol2). O que mostrar ao script, em [Expor classes e funções](/conceitos/expor-classes-e-funcoes-ao-script). Aqui a pergunta é outra: **onde o script se encaixa** na engine que já tem entidades e sistemas?

Três decisões respondem:

| Decisão | Na Bancada |
| --- | --- |
| Quem guarda o script | Um componente, com o nome do arquivo |
| Quem chama | Um sistema, na fase de entrada, antes da física |
| O que ele enxerga | Uma tabela `eu`, da entidade, e três funções do mundo |

## Dois comportamentos em Lua

```lua patrulha.lua
-- anda de um lado para o outro e avisa quando vira
return function(eu, dt)
  eu.rumo = eu.rumo or 1                 -- só na primeira vez
  andar(eu.id, eu.rumo * 4 * dt)
  if onde(eu.id) > 12 and eu.rumo > 0 then
    eu.rumo = -1
    dizer("aspirador " .. eu.id .. " virou")
  end
end
```

```lua ima.lua
-- bateria que foge quando o Faísca chega perto
return function(eu, dt)
  local d = onde(eu.id) - onde(FAISCA)
  if math.abs(d) < 3 then andar(eu.id, 2 * dt) end
  if d > 5 then sumir(eu.id) end         -- essa função não existe: erro de propósito
end
```

Cada arquivo **devolve uma função**. A tabela `eu` é a memória da entidade, e por isso dois aspiradores com o mesmo script viram em momentos diferentes.

## O sistema

O `ecs.h` é o da [prática do ECS](/conceitos/pratica-um-ecs-pequeno-em-cem-linhas), sem mudanças.

```cpp scripts.h
#pragma once
#include <map>
#include <print>
#include <string>
#define SOL_ALL_SAFETIES_ON 1
#include <sol/sol.hpp>
#include "ecs.h"

namespace bancada {
struct Lugar { float x; };
struct Script { std::string arquivo; bool quebrado = false; };

class Scripts {
  sol::state lua;
  std::map<std::string, sol::protected_function> codigo;          // um por arquivo
  std::map<std::uint32_t, sol::table> memoria;                    // uma por entidade

  static std::string resumo(const sol::error& e) {
    const std::string t = e.what();
    return t.substr(0, t.find('\n'));
  }
  const sol::protected_function& abrir(const std::string& arquivo) {
    auto [it, novo] = codigo.try_emplace(arquivo);
    if (novo)
      if (auto r = lua.safe_script_file(arquivo, sol::script_pass_on_error); r.valid()) it->second = r;
    return it->second;
  }

public:
  int erros = 0;
  Scripts(Ecs& ecs, Entidade faisca, std::map<std::uint32_t, Entidade>& porNumero) {
    lua.open_libraries(sol::lib::base, sol::lib::math, sol::lib::string);   // sem arquivos, sem sistema
    lua["FAISCA"] = faisca.vaga;
    lua["onde"] = [&](std::uint32_t id) { auto* l = ecs.pegar<Lugar>(porNumero[id]); return l ? l->x : 0.0f; };
    lua["andar"] = [&](std::uint32_t id, float d) { if (auto* l = ecs.pegar<Lugar>(porNumero[id])) l->x += d; };
    lua["dizer"] = [](const std::string& t) { std::println("  [lua] {}", t); };
  }

  void passo(Ecs& ecs, float dt) {
    ecs.cada<Script>([&](Entidade e, Script& s) {
      if (s.quebrado) return;
      sol::table& eu = memoria[e.vaga];
      if (!eu.valid()) eu = lua.create_table_with("id", e.vaga);            // nasce a memória dela
      const auto& f = abrir(s.arquivo);
      if (!f.valid()) { s.quebrado = true; ++erros; std::println("  [{}] não abriu", s.arquivo); return; }
      if (auto r = f(eu, dt); !r.valid()) {
        s.quebrado = true;                                                 // um erro, um aviso, e para
        ++erros;
        std::println("  [entidade {} desligada] {}", e.vaga, resumo(r));
      }
    });
  }
};
}
```

Os quatro pontos que fazem diferença em um jogo:

- `open_libraries` abre **só** o que foi pedido. O script não lê arquivos nem roda programas. O assunto tem artigo próprio: [Isolar scripts](/conceitos/isolar-scripts-sandbox-em-jogos).
- `protected_function` transforma o erro da Lua em um valor que se testa. Nada explode no meio do laço.
- A tabela `eu` fica em `memoria`, dentro de `Scripts`, e não no componente. Uma tabela guardada fora da Lua que dura mais que ela derruba o jogo ao fechar. Quando a entidade for apagada, apague a memória dela também, ou quem herdar a vaga herda as lembranças.
- O campo `quebrado` evita o mesmo aviso 60 vezes por segundo.

## Rodando

```cpp main.cpp
#include "scripts.h"

using namespace bancada;

int main() {
  Ecs ecs;
  std::map<std::uint32_t, Entidade> porNumero;
  auto nova = [&](float x, const char* arquivo) {
    const Entidade e = ecs.criar();
    porNumero[e.vaga] = e;
    ecs.por(e, Lugar{x});
    if (arquivo) ecs.por(e, Script{arquivo});
    return e;
  };
  const Entidade faisca = nova(0, nullptr), a = nova(10, "patrulha.lua"), b = nova(2, "patrulha.lua"), bateria = nova(2.5f, "ima.lua");

  Scripts scripts(ecs, faisca, porNumero);
  for (int s = 1; s <= 4; ++s) {
    for (int i = 0; i < 60; ++i) {
      scripts.passo(ecs, 1.0f / 60);
      ecs.pegar<Lugar>(faisca)->x += s > 2 ? -3.0f / 60 : 0;      // o Faísca recua depois de 2 s
    }
    std::println("{} s: aspiradores em {:.1f} e {:.1f}, bateria em {:.1f}", s, ecs.pegar<Lugar>(a)->x,
                 ecs.pegar<Lugar>(b)->x, ecs.pegar<Lugar>(bateria)->x);
  }
  std::println("scripts com erro: {}", scripts.erros);
}
```

```bash
g++ -std=c++23 -O1 main.cpp -o jogo -llua -ldl && ./jogo
```

```text saída
  [lua] aspirador 1 virou
1 s: aspiradores em 10.1 e 6.0, bateria em 3.0
2 s: aspiradores em 6.1 e 10.0, bateria em 3.0
  [lua] aspirador 2 virou
  [entidade 3 desligada] ima.lua:5: attempt to call a nil value (global 'sumir')
3 s: aspiradores em 2.1 e 10.1, bateria em 3.0
4 s: aspiradores em -1.9 e 6.1, bateria em 3.0
scripts com erro: 1
```

Os dois aspiradores usam o mesmo arquivo e viraram em segundos diferentes. A bateria fugiu e parou, e depois tropeçou na função que não existe. A mensagem diz arquivo, linha e nome. Os aspiradores nem perceberam.

Quem escreve o script conserta a linha 5, salva e continua: a troca com o jogo aberto está em [Recarregar scripts](/conceitos/recarregar-scripts-em-execucao). Para a Bancada, recarregar é apagar o arquivo de `codigo` e pôr `quebrado` de volta em `false`.

## O que vai para o script

```ramos
Este pedaço roda quantas vezes por quadro?
Poucas, e muda toda semana (chefe, missão, diálogo) -> Script
Milhares de vezes (mover partícula, testar batida) -> C++
Poucas, mas faz uma conta pesada (achar caminho) -> Função em C++, chamada pelo script
```

Cada chamada entre Lua e C++ tem um preço, medido em [O custo de atravessar a fronteira](/conceitos/o-custo-de-atravessar-a-fronteira). Por isso a tabela `eu` fica do lado da Lua: ler `eu.rumo` não atravessa nada.

> [!atencao] Expor o registro inteiro
>
> Dar ao script um `ecs` com todas as funções é rápido de escrever e impossível de mudar depois: qualquer troca de nome no C++ quebra arquivos que o compilador não lê. Comece com cinco funções, cada uma com um verbo do jogo, e aumente quando alguém pedir.
