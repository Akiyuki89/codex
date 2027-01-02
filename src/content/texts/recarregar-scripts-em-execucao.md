> [!definicao]
>
> **Recarregar um script** é substituir as funções dele pela versão que acabou de ser salva, **com o jogo andando**. O difícil é preservar a **memória**: a vida do chefe, a etapa da missão. Para isso, as funções e os dados ficam em lugares diferentes.

> [!analogia] A troca de professor
>
> No meio do ano a professora sai de licença e entra outra. A turma é a mesma, e o **diário** com as notas fica na escola. A professora nova lê o diário e continua do capítulo 7. Se as notas estivessem só na cabeça da primeira, todo mundo começaria do zero.

```animacao
troca-de-professor-cpp
```

## O script no formato certo

Este chefe devolve uma tabela com funções. Tudo que ele precisa lembrar chega em `eu`, uma tabela que pertence ao jogo:

```lua chefe.lua
local M = {}

function M.nascer(eu)
  eu.vida = 100
  eu.golpes = 0
end

function M.atualizar(eu)
  eu.golpes = eu.golpes + 1
  return "golpe " .. eu.golpes .. ", força 10"
end

return M
```

## Quem troca

```cpp script.h
#pragma once
#include <filesystem>
#include <print>
#include <string>
#define SOL_ALL_SAFETIES_ON 1
#include <sol/sol.hpp>
namespace fs = std::filesystem;

class Script {
  sol::state& lua;
  fs::path arquivo;
  fs::file_time_type data{};
  sol::table funcoes;                                  // troca
  sol::table memoria;                                  // fica

  static std::string linha(const sol::error& e) { std::string t = e.what(); return t.substr(0, t.find('\n')); }

public:
  Script(sol::state& l, fs::path a) : lua(l), arquivo(std::move(a)), memoria(l.create_table()) {
    if (recarregar()) chamar("nascer");                // só na primeira vez
  }

  bool recarregar() {
    data = fs::last_write_time(arquivo);
    auto r = lua.safe_script_file(arquivo.string(), sol::script_pass_on_error);
    if (!r.valid()) { sol::error e = r; std::println("  [mantida a anterior: {}]", linha(e)); return false; }
    sol::object novo = r.get<sol::object>();
    if (!novo.is<sol::table>() || !novo.as<sol::table>()["atualizar"].is<sol::function>()) {
      std::println("  [mantida a anterior: falta a função atualizar]");
      return false;
    }
    funcoes = novo.as<sol::table>();                   // a troca é esta linha
    return true;
  }
  void vigiar() {
    std::error_code e;
    auto agora = fs::last_write_time(arquivo, e);
    if (!e && agora != data && recarregar()) std::println("  [recarregado]");
  }
  sol::optional<std::string> chamar(const char* nome) {
    sol::optional<sol::protected_function> f = funcoes[nome];
    if (!f) return sol::nullopt;
    auto r = (*f)(memoria);                            // a memória vai junto, sempre
    if (!r.valid()) { sol::error e = r; std::println("  [erro em {}: {}]", nome, linha(e)); return sol::nullopt; }
    return r.get<sol::optional<std::string>>();
  }
};
```

O teste faz o papel de quem edita o arquivo no meio da luta:

```cpp luta.cpp
#include <chrono>
#include <fstream>
#include <thread>
#include "script.h"

int main() {
  sol::state lua;
  lua.open_libraries(sol::lib::base);
  auto salvar = [](const char* corpo) {
    std::this_thread::sleep_for(std::chrono::milliseconds(20));       // para a data mudar
    std::ofstream("vivo.lua") << "local M = {}\nlocal combo = 0\nfunction M.nascer(eu) eu.golpes = 0 end\n" << corpo << "\nreturn M\n";
  };
  const char* fraco = "function M.atualizar(eu) combo = combo + 1; eu.golpes = eu.golpes + 1\n"
                      "  return 'golpe ' .. eu.golpes .. ', combo ' .. combo .. ', força 10' end";
  const char* forte = "function M.atualizar(eu) combo = combo + 1; eu.golpes = eu.golpes + 1\n"
                      "  return 'golpe ' .. eu.golpes .. ', combo ' .. combo .. ', força 25' end";
  salvar(fraco);
  Script chefe(lua, "vivo.lua");
  for (int quadro = 1; quadro <= 7; ++quadro) {
    if (quadro == 3) salvar(forte);
    if (quadro == 5) salvar("function M.atualizar(eu) return 'golpe' .. end");
    if (quadro == 6) salvar("function M.atualiza(eu) return 'oi' end");
    chefe.vigiar();
    std::println("quadro {}: {}", quadro, chefe.chamar("atualizar").value_or("(nada)"));
  }
}
```

```bash
g++ -std=c++23 -Wall -Wextra luta.cpp -o luta -llua -ldl && ./luta
```

```text saída
quadro 1: golpe 1, combo 1, força 10
quadro 2: golpe 2, combo 2, força 10
  [recarregado]
quadro 3: golpe 3, combo 1, força 25
quadro 4: golpe 4, combo 2, força 25
  [mantida a anterior: vivo.lua:4: unexpected symbol near 'end']
quadro 5: golpe 5, combo 3, força 25
  [mantida a anterior: falta a função atualizar]
quadro 6: golpe 6, combo 4, força 25
quadro 7: golpe 7, combo 5, força 25
```

No quadro 3, a força mudou para 25 e a contagem de golpes **continuou**. Os dois arquivos com erro foram recusados, e a luta seguiu.

Agora olhe o `combo`. Ele voltou para 1 na troca. É uma variável `local` no alto do arquivo, e o arquivo inteiro foi executado de novo. Tudo que precisa durar mora em `eu`.

## O que escapa da troca

| Situação | O que acontece | Saída |
| --- | --- | --- |
| Alguém guardou `local f = M.atualizar` | Continua chamando a versão velha | Chame sempre pela tabela |
| Função registrada em um evento | A velha fica na lista | Registre pelo nome, ou limpe e registre de novo |
| [Corrotina](/conceitos/corrotinas-no-gameplay-em-jogos) no meio | Termina com o código antigo | Deixe terminar, ou reinicie a cena |
| `require` | Devolve a cópia guardada | Apague `package.loaded[nome]` antes |
| Campo novo em `eu` | Vem `nil` em quem já nasceu | `eu.raiva = eu.raiva or 0` |

O último é o mais comum. O chefe que já estava vivo nunca passou pelo `nascer` novo. A frase com `or` preenche o que falta.

## Na prática

Ligue a recarga só na versão da equipe. Mostre na tela um aviso curto, "chefe.lua recarregado", em verde, e o erro em vermelho. Sem o aviso, a pessoa salva, nada muda, e ela não sabe se o defeito é da regra ou da recarga.

Salve o arquivo com a mesma cautela de qualquer outro asset: o editor pode gravar em dois pedaços. Esperar a data assentar, como em [Recarregar assets](/conceitos/recarregar-assets-com-o-jogo-aberto-hot-reload), evita ler metade de um script.

> [!atencao] Uma hora recarregando
>
> Depois de vinte trocas, a memória do jogo tem restos de todas as versões. Um defeito que só aparece nesse estado não existe para o jogador. Antes de investigar, feche, abra de novo e confira se ele continua.
