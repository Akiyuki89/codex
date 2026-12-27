> [!definicao]
>
> Testar um mod dentro do jogo é lento: abrir, carregar, cometer o crime, olhar. Como a regra não depende do jogo, dá para prová-la **no terminal**, em menos de um segundo.

> [!analogia] O simulador de voo
>
> O piloto treina uma pane de motor no simulador, não com passageiros. Os botões são os mesmos, só o avião é de mentira. Dá para errar cem vezes na mesma tarde, e ninguém se machuca.

```animacao
simulador-de-voo-mod-lua
```

## As peças de mentira

O repositório de mentira guarda o estado e **conta** quantas vezes salvaram:

```lua tests/mocks/fake_wanted_repository.lua
local WantedState = require("domain.entities.wanted_state")

---@return WantedRepository
local function new()
  local state = WantedState.new()
  local repo = { save_count = 0 }
  function repo:seed(s) state = s end
  function repo:load() return state end
  function repo:save(s) state = s; self.save_count = self.save_count + 1 end
  return repo
end

return new
```

A polícia de mentira não faz nada: só **anota** que foi chamada, e com quais estrelas:

```lua tests/mocks/spy_ncpd_dispatcher.lua
-- Spy: registra as mudanças de nível para o teste verificar.
---@return NcpdDispatcher
local function new()
  local spy = { calls = 0, last_from = -1, last_to = -1 }
  function spy:on_wanted_level_changed(from, to)
    self.calls = self.calls + 1
    self.last_from = from:stars()
    self.last_to = to:stars()
  end
  return spy
end

return new
```

O primeiro chama-se **fake**, uma versão simples que funciona. O segundo, **spy**, um espião. Há mais em [dublês de teste](/conceitos/dubles-de-teste-em-lua).

## Provar as regras

```lua tests/domain/wanted_state_spec.lua
local WantedState   = require("domain.entities.wanted_state")
local HeatPoints    = require("domain.value_objects.heat_points")
local WantedLevel   = require("domain.value_objects.wanted_level")
local CrimeSeverity = require("domain.value_objects.crime_severity")

describe("WantedState (regra pura, sem o jogo)", function()
  it("comeca em 0 estrelas", function()
    assert.is_true(WantedState.new():wanted_level():equals(WantedLevel.new(0)))
  end)

  it("homicidio (400) vai pra faixa de 3 estrelas", function()
    local s = WantedState.new()
    s:commit_crime(CrimeSeverity.of("homicide"))
    assert.equals(3, s:wanted_level():stars())
  end)

  it("clampa o heat em MAX e chega a 5 estrelas", function()
    local s = WantedState.new()
    s:commit_crime(CrimeSeverity.of("homicide"))    -- 400
    s:commit_crime(CrimeSeverity.of("cyberpsycho"))  -- +800 => clampa em 1000
    assert.is_true(s:heat():equals(HeatPoints.new(HeatPoints.MAX)))
    assert.equals(5, s:wanted_level():stars())
  end)

  it("decai no tempo e nunca fica negativo", function()
    local s = WantedState.new(HeatPoints.new(1000))
    s:decay(60, 10)                 -- -600 => 400 => 3 estrelas
    assert.equals(3, s:wanted_level():stars())
    s:decay(9999, 10)               -- muito => 0
    assert.equals(0, s:wanted_level():stars())
  end)
end)
```

Cada `it` conta uma história curta: monta, faz, confere.

## Provar o caso de uso

```lua tests/application/report_crime_spec.lua
local new_report    = require("application.usecases.report_crime")
local new_fake_repo = require("tests.mocks.fake_wanted_repository")
local new_spy       = require("tests.mocks.spy_ncpd_dispatcher")

describe("ReportCrime (caso de uso com mock + spy)", function()
  it("so avisa a NCPD quando o nivel MUDA de faixa", function()
    local repo = new_fake_repo()
    local spy = new_spy()
    local report = new_report(repo, spy)

    report({ crime_kind = "minor" })   -- 50 => 0->1: dispara
    assert.equals(1, spy.calls)
    assert.equals(0, spy.last_from)
    assert.equals(1, spy.last_to)

    report({ crime_kind = "minor" })   -- 100 => continua 1: NAO dispara
    assert.equals(1, spy.calls)
    assert.equals(2, repo.save_count)  -- mas persiste

    report({ crime_kind = "homicide" }) -- 500 => pula pra 3: dispara
    assert.equals(2, spy.calls)
    assert.equals(3, spy.last_to)
  end)
end)
```

É o teste mais importante do mod. Ele protege a regra “só avise quando mudar”. Se alguém tirar aquele `if`, ele fica vermelho na hora.

## Rodar

```bash
lua tests/run_all.lua
```

```text
tests.domain.wanted_state_spec
  ok   WantedState (regra pura, sem o jogo) > comeca em 0 estrelas
  ok   WantedState (regra pura, sem o jogo) > homicidio (400) vai pra faixa de 3 estrelas
  ok   WantedState (regra pura, sem o jogo) > clampa o heat em MAX e chega a 5 estrelas
  ok   WantedState (regra pura, sem o jogo) > decai no tempo e nunca fica negativo
tests.application.report_crime_spec
  ok   ReportCrime (caso de uso com mock + spy) > so avisa a NCPD quando o nivel MUDA de faixa

5 passou, 0 falhou
```

O `run_all.lua` é um corredor de testes feito em poucas linhas, para quem não quer instalar nada:

```lua tests/run_all.lua
-- Runner minimalista compatível com a API do busted, p/ rodar sem luarocks.
package.path = table.concat({ "./?.lua", "./?/init.lua", package.path }, ";")

local passed, failed = 0, 0
local stack = {}
function describe(name, fn) table.insert(stack, name); fn(); table.remove(stack) end
function it(name, fn)
  local label = table.concat(stack, " > ") .. " > " .. name
  local ok, err = pcall(fn)
  if ok then passed = passed + 1; print("  ok   " .. label)
  else failed = failed + 1; print("  FAIL " .. label .. "\n       " .. tostring(err)) end
end
local A = setmetatable({}, { __call = function(_, v, m) if not v then error(m or "assert", 2) end end })
function A.equals(e, g) if e ~= g then error(("esperado %s, obtido %s"):format(tostring(e), tostring(g)), 2) end end
A.are = { equal = A.equals, equals = A.equals }
function A.is_true(v)  if v ~= true  then error("esperado true, obtido " .. tostring(v), 2) end end
function A.is_false(v) if v ~= false then error("esperado false, obtido " .. tostring(v), 2) end end
assert = A

for _, s in ipairs({ "tests.domain.wanted_state_spec", "tests.application.report_crime_spec" }) do
  print(s); require(s)
end
print(("\n%d passou, %d falhou"):format(passed, failed))
os.exit(failed == 0 and 0 or 1)
```

Os arquivos também funcionam com o [busted](/conceitos/testes-em-lua), que já tem a configuração pronta no `.busted`:

```bash
busted
```

> [!atencao] O teste esquecido
>
> O `run_all.lua` só roda os arquivos **da lista** no fim dele. Criou um `_spec.lua` novo? Ponha na lista, ou ele nunca roda, e o resultado continua verde. O `busted` acha todos sozinho.

## Para praticar

Dois casos de uso ainda não têm teste: `tick_decay` e `clear_wanted`. Escreva um para cada, com o mesmo fake e o mesmo spy:

- O calor cai, mas a estrela é a mesma: o spy **não** é chamado.
- A ficha é limpa sem nenhuma estrela: o spy também **não** é chamado.
