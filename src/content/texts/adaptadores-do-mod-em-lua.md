> [!definicao]
>
> O jogo fala uma língua, e a regra fala outra. Os **adapters** traduzem. A **infrastructure** é a ponta do fio, o que encosta no jogo de verdade.

> [!analogia] O adaptador de tomada
>
> Seu carregador é brasileiro, e a parede do hotel é de outro país. Você não troca o carregador nem quebra a parede: põe um **adaptador** no meio. Mudou de país? Muda só o adaptador.

```animacao
adaptador-de-tomada-mod-lua
```

## Entrada: o controller

```lua adapters/controllers/game_event_controller.lua
local Commands = require("application.dto.commands")

-- CONTROLLER: traduz eventos crus do jogo em comandos de caso de uso.
---@param use_cases { report: function, tick: function, clear: function }
local function new(use_cases)
  local ctl = {}

  ---@param crime_name string  -- vindo do evento do jogo
  function ctl.on_crime(crime_name)
    use_cases.report(Commands.report_crime(crime_name))
  end

  ---@param dt number
  function ctl.on_tick(dt)
    use_cases.tick(Commands.tick(dt))
  end

  function ctl.on_clear()
    use_cases.clear()
  end

  return ctl
end

return new
```

O jogo diz “aconteceu isto”. O controller monta o pedido e entrega ao caso de uso certo. Não decide nada: se houver um `if` com regra aqui, ele está no lugar errado.

## Guardar: um gateway simples

```lua adapters/gateways/session_wanted_repository.lua
-- GATEWAY simples: guarda o estado na sessão. Não toca o jogo.
-- Uma impl real serializaria no save via CET.
local WantedState = require("domain.entities.wanted_state")

---@return WantedRepository
local function new()
  local state = WantedState.new()
  local repo = {}
  function repo:load() return state end
  function repo:save(s) state = s end
  return repo
end

return new
```

Ele cumpre o contrato `WantedRepository`: tem `load` e `save`. Guarda na memória, então fechar o jogo zera tudo. Para salvar em arquivo, você escreveria **outro** gateway com os mesmos dois nomes, e o resto do mod nem perceberia.

> [!atencao] O load entrega o original
>
> `load` devolve a própria tabela guardada, não uma cópia. Quem mexer nela já mudou o que está guardado, mesmo sem chamar `save`. Aqui não causa problema, mas vale lembrar ao trocar por um arquivo. Veja [referências e cópias](/conceitos/referencias-e-copias-em-lua).

## Avisar: o gateway da polícia

```lua adapters/gateways/cet_ncpd_dispatcher.lua
-- GATEWAY: implementa o output port usando a API do CET (Game.*).
-- Único lugar que sabe chamar o jogo p/ ajustar o heat da NCPD.
-- Tudo passa pelo game_thread (onUpdate) -> sem chamada fora de hora.
---@param deps { game_thread: table, logger: table }
---@return NcpdDispatcher
local function new(deps)
  local game_thread = deps.game_thread
  local svc = {}

  ---@param from WantedLevel
  ---@param to WantedLevel
  function svc:on_wanted_level_changed(from, to)
    game_thread:run(function()
      -- local prevention = Game.GetScriptableSystemsContainer()
      --   :Get("PreventionSystem")
      -- prevention:SetWantedLevel(to:stars())
      deps.logger.info(("NCPD: %d -> %d estrelas"):format(from:stars(), to:stars()))
    end)
  end

  return svc
end

return new
```

As três linhas comentadas são o ponto exato onde o jogo seria chamado. Hoje ele só escreve no registro, e isso já basta para ver o mod funcionando.

## Mostrar: o presenter

```lua adapters/presenters/hud_presenter.lua
-- PRESENTER: formata o nível de procurado para o HUD ("***--").
local M = {}

---@param level WantedLevel
---@return string
function M.stars(level)
  local out = {}
  for i = 1, 5 do out[i] = (i <= level:stars()) and "*" or "-" end
  return table.concat(out)
end

return M
```

Recebe um nível e devolve algo como `***--`. A regra diz “3 estrelas”. Como isso **aparece** é assunto do presenter.

## A ponta do fio

A última camada tem quatro peças pequenas:

```lua infrastructure/logging/logger.lua
-- Fachada de log (esconde o print/spdlog do CET).
local Logger = {}
local function emit(level, msg) print(("[StreetHeat][%s] %s"):format(level, msg)) end
function Logger.info(msg)  emit("INFO", msg) end
function Logger.warn(msg)  emit("WARN", msg) end
function Logger.error(msg) emit("ERROR", msg) end
return Logger
```

```lua infrastructure/cet/game_thread.lua
-- Portão único para a thread do jogo. No CET, código que toca Game.* deve
-- rodar dentro dos callbacks (onUpdate/onInit). Aqui centralizamos isso.
---@class GameThread
local GameThread = {}
GameThread.__index = GameThread

function GameThread.new() return setmetatable({}, GameThread) end

---@generic T
---@param fn fun(): T
---@return T
function GameThread:run(fn)
  -- No CET, os callbacks já rodam no contexto certo -> executa direto.
  return fn()
end

return GameThread
```

```lua infrastructure/config/mod_config.lua
-- Config carregada em runtime (tuning fora do código).
local M = {}
local defaults = { decay_rate = 10.0, show_hud_stars = true }

---@param path string
function M.load_from_file(path)
  local cfg = {}
  for k, v in pairs(defaults) do cfg[k] = v end
  return cfg
end

return M
```

```lua infrastructure/cet/bindings.lua
-- Registra os eventos do CET e os liga ao controller.
-- Recebe o controller JÁ montado -- não conhece as camadas internas.
---@param deps { controller: table, presenter: table, logger: table }
local function register(deps)
  local controller, logger = deps.controller, deps.logger

  -- No CET real:
  -- registerForEvent("onInit", function()
  --   ObserveAfter("PreventionSystem", "OnCrimeWitnessed", function()
  --     controller.on_crime("assault")
  --   end)
  -- end)
  -- registerForEvent("onUpdate", function(dt) controller.on_tick(dt) end)

  logger.info("CET: eventos registrados")
end

return { register = register }
```

| Arquivo | Para que serve |
| --- | --- |
| `logger.lua` | Escreve mensagens com o nome do mod na frente |
| `game_thread.lua` | Um portão único para tudo o que toca o jogo |
| `mod_config.lua` | Valores de ajuste, ainda sem ler arquivo de verdade |
| `bindings.lua` | Liga os eventos do jogo ao controller, ainda como rascunho |

**CET** é o [Cyber Engine Tweaks](https://wiki.redmodding.org/cyber-engine-tweaks), o programa que permite rodar Lua dentro do *Cyberpunk 2077*. O registro dos eventos está comentado de propósito: a [parte 6](/conceitos/levar-o-mod-para-o-jogo) completa essa ligação.
