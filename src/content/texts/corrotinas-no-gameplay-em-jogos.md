> [!definicao]
>
> Uma **corrotina** é uma função que pode **pausar**, devolver o controle e depois **continuar do mesmo ponto**, com as variáveis intactas. Em jogos, ela serve para tudo que leva tempo: uma fala, uma porta que abre devagar, o ataque de um chefe.

> [!analogia] A novela em capítulos
>
> A novela não passa inteira em uma noite. Cada capítulo para em um ponto, a família vai dormir, e amanhã continua **exatamente dali**. Ninguém recomeça do primeiro. Enquanto isso, outras novelas passam em outros horários, cada uma no seu capítulo.

```animacao
novela-em-capitulos-cpp
```

## O problema da espera

A cena pede: o Faísca fala, espera um segundo, a porta abre, espera mais dois, entra o chefe. Com uma pausa de verdade, como `sleep`, o jogo inteiro congela. Sem ela, vira uma coleção de contadores:

```cpp
if (etapa == 0) { falar("Bateria fraca..."); tempo = 1; etapa = 1; }
else if (etapa == 1 && (tempo -= dt) <= 0) { abrirPorta(); tempo = 2; etapa = 2; }
else if (etapa == 2 && (tempo -= dt) <= 0) { entrarChefe(); etapa = 3; }
```

Três passos já cansam. Com quinze, ninguém mais acha o lugar de encaixar uma fala nova.

## A cena como roteiro

Com corrotina, a ordem do arquivo é a ordem dos acontecimentos:

```lua cenas.lua
function esperar(segundos) coroutine.yield(segundos) end

function esperar_ate(condicao)
  while not condicao() do coroutine.yield(0) end     -- olha de novo no próximo quadro
end

function abertura()
  falar("Faísca", "Bateria fraca...")
  esperar(1)
  falar("Porta", "nhec")
  esperar_ate(function() return faisca_x() >= 40 end)
  falar("Chefe", "Quem está aí?")
end

function gotas()
  for i = 1, 3 do
    falar("Torneira", "ploc " .. i)
    esperar(0.8)
  end
end
```

`coroutine.yield(1)` é o "fim do capítulo", e o número volta para quem chamou: **acorde-me daqui a 1 segundo**. O assunto, do lado da Lua, está em [Corrotinas em Lua](/conceitos/corrotinas-em-lua).

## Quem acorda as cenas

Do lado do C++, uma lista de cenas em andamento. A cada quadro, desconta o tempo e continua as que venceram:

```cpp diretor.h
#pragma once
#include <list>
#include <print>
#include <string>
#define SOL_ALL_SAFETIES_ON 1
#include <sol/sol.hpp>

class Diretor {
  struct Cena { std::string nome; sol::thread linha; sol::coroutine roteiro; double falta = 0; };
  sol::state& lua;
  std::list<Cena> cenas;                                         // list: uma cena pode iniciar outra
public:
  explicit Diretor(sol::state& l) : lua(l) {}

  void iniciar(const std::string& nome) {
    Cena c{nome, sol::thread::create(lua), {}, 0};
    c.roteiro = sol::coroutine(c.linha.state()[nome]);           // cada cena com a sua pilha
    cenas.push_back(std::move(c));
  }
  void cancelar(const std::string& nome) { std::erase_if(cenas, [&](const Cena& c) { return c.nome == nome; }); }

  void atualizar(double dt) {
    for (Cena& c : cenas) {
      if ((c.falta -= dt) > 1e-9) continue;
      auto r = c.roteiro();                                      // continua de onde parou
      if (!r.valid()) { sol::error e = r; std::println("cena {}: {}", c.nome, e.what()); }
      if (r.valid() && c.roteiro.runnable()) c.falta = r.get<sol::optional<double>>().value_or(0);
      else c.nome.clear();                                       // terminou ou falhou
    }
    std::erase_if(cenas, [](const Cena& c) { return c.nome.empty(); });
  }
  std::size_t quantas() const { return cenas.size(); }
};
```

```cpp jogo.cpp
#include "diretor.h"

int main() {
  sol::state lua;
  lua.open_libraries(sol::lib::base, sol::lib::coroutine);
  double agora = 0, x = 0;
  lua["falar"] = [&](const std::string& quem, const std::string& t) { std::println("{:.1f} s  {}: {}", agora, quem, t); };
  lua["faisca_x"] = [&] { return x; };
  lua.script_file("cenas.lua");

  Diretor d(lua);
  d.iniciar("abertura");
  d.iniciar("gotas");
  const double dt = 0.1;                                         // dez quadros por segundo, para caber aqui
  for (int q = 0; q < 40 && d.quantas() > 0; ++q) {
    d.atualizar(dt);
    agora += dt;
    x += 20 * dt;                                                // o Faísca anda o tempo todo
  }
  std::println("sobraram {} cenas", d.quantas());
}
```

```bash
g++ -std=c++23 -Wall -Wextra jogo.cpp -o jogo -llua -ldl && ./jogo
```

```text saída
0.0 s  Faísca: Bateria fraca...
0.0 s  Torneira: ploc 1
0.8 s  Torneira: ploc 2
1.0 s  Porta: nhec
1.6 s  Torneira: ploc 3
2.0 s  Chefe: Quem está aí?
sobraram 0 cenas
```

As duas cenas andaram misturadas, cada uma no seu ritmo, e o Faísca não parou de andar. Não há threads: em cada instante só uma função roda, e a troca acontece apenas no `yield`. Por isso não há [condição de corrida](/conceitos/condicao-de-corrida-e-deadlock-em-cpp).

## Usos que valem a pena

| Sequência | Como fica |
| --- | --- |
| Diálogo | `falar(...)`, depois esperar até a pessoa apertar o botão |
| Ataque do chefe | Avisar, esperar 0,5 s, golpear, descansar |
| Tutorial | Mostrar a dica, esperar até o jogador pular |
| Porta com chave | Tocar som, esperar a animação, liberar a passagem |

Para decisões que mudam a todo instante, como "perseguir ou fugir", uma [máquina de estados](/conceitos/maquinas-de-estados-finitos) continua melhor. A corrotina é boa para o que tem começo, meio e fim.

## E no próprio C++?

O C++20 também tem corrotinas, e o artigo [Corrotinas em C++](/conceitos/corrotinas-em-cpp) monta uma cena com elas. A vantagem da versão em script é mudar o roteiro sem compilar. Na Unity, a ideia aparece como `StartCoroutine`, e na Godot, como `await`.

> [!nao] Salvar no meio
>
> O ponto em que uma corrotina parou não pode ir para o arquivo de save. Salve apenas em momentos calmos, ou guarde um marco ("viu a abertura") e recomece dali.

> [!atencao] Cena que sobrevive ao dono
>
> O chefe morre no meio da fala, e a cena continua tentando mexer nele. Guarde com cada cena quem é o dono, e chame `cancelar` quando ele sair.
