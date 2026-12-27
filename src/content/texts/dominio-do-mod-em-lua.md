> [!definicao]
>
> O **domínio** é o miolo do mod: as regras, e só elas. Aqui não há `print`, nem tela, nem nada do jogo. Por isso ele roda em qualquer lugar que tenha Lua.

> [!analogia] O termômetro da febre
>
> O termômetro só sabe de temperatura. Ele tem um mínimo e um máximo, e a tabela na parede diz: até aqui é normal, daqui para cima é febre. O termômetro **não chama o médico**. Quem olha o número e decide o que fazer é outra pessoa.

```animacao
termometro-da-policia-lua
```

## O calor: um valor que se cuida

```lua domain/value_objects/heat_points.lua
-- Value Object: heat sempre em [0, MAX]. Imutável (ops devolvem nova HeatPoints).
---@class HeatPoints
local HeatPoints = {}
HeatPoints.__index = HeatPoints
HeatPoints.MAX = 1000.0

---@param value number?
---@return HeatPoints
function HeatPoints.new(value)
  local self = setmetatable({}, HeatPoints)
  self._value = math.max(0.0, math.min(value or 0.0, HeatPoints.MAX))
  return self
end

function HeatPoints:value() return self._value end
function HeatPoints:add(amount) return HeatPoints.new(self._value + amount) end
function HeatPoints:decayed(amount) return HeatPoints.new(self._value - amount) end
function HeatPoints:equals(other) return self._value == other._value end

return HeatPoints
```

- `HeatPoints.new` **prende** o valor entre 0 e 1000. Não existe calor de -30 nem de 5000.
- `add` e `decayed` não alteram o objeto: **criam outro**. Quem segurava o antigo não leva susto.

Um valor assim, com regra embutida e que não muda, chama-se **value object** (objeto de valor). O truque do `__index` está em [metatabelas](/conceitos/metatabelas-em-lua).

## As estrelas

```lua domain/value_objects/wanted_level.lua
-- Value Object: 0..5 estrelas. Derivado do heat.
---@class WantedLevel
local WantedLevel = {}
WantedLevel.__index = WantedLevel

---@param stars integer
---@return WantedLevel
function WantedLevel.new(stars)
  local self = setmetatable({}, WantedLevel)
  self._stars = math.max(0, math.min(stars, 5))
  return self
end

function WantedLevel:stars() return self._stars end
function WantedLevel:equals(other) return self._stars == other._stars end

return WantedLevel
```

Mesma ideia: de 0 a 5, e pronto.

## Quanto vale cada crime

```lua domain/value_objects/crime_severity.lua
-- Value Object: cada gravidade contribui com heat fixo. Tabela = regra de negócio.
local CrimeSeverity = {}

local HEAT = {
  minor       = 50.0,
  assault     = 150.0,
  homicide    = 400.0,
  cyberpsycho = 800.0,
}

---@param kind string  -- "minor" | "assault" | "homicide" | "cyberpsycho"
---@return { kind: string, heat_value: fun(): number }
function CrimeSeverity.of(kind)
  return {
    kind = kind,
    heat_value = function() return HEAT[kind] or 0.0 end,
  }
end

return CrimeSeverity
```

A tabela `HEAT` **é** a regra de negócio. Quer que agressão pese mais? Mude um número, num lugar só.

> [!atencao] Um nome errado passa calado
>
> `CrimeSeverity.of("homicidio")`, em português, devolve calor 0, por causa do `or 0.0`. O crime some sem aviso. Para achar o erro cedo, troque por `assert(HEAT[kind], "crime desconhecido: " .. tostring(kind))` antes do `return`.

## O estado de procurado

```lua domain/entities/wanted_state.lua
local HeatPoints  = require("domain.value_objects.heat_points")
local WantedLevel = require("domain.value_objects.wanted_level")

-- AGGREGATE ROOT: guarda o heat e concentra TODAS as regras.
-- Lua puro: nenhum require de CET / Game.*.
---@class WantedState
local WantedState = {}
WantedState.__index = WantedState

---@param heat HeatPoints?
---@return WantedState
function WantedState.new(heat)
  local self = setmetatable({}, WantedState)
  self._heat = heat or HeatPoints.new(0)
  return self
end

---@param crime { heat_value: fun(): number }
function WantedState:commit_crime(crime)
  self._heat = self._heat:add(crime.heat_value())
end

---@param seconds number
---@param rate_per_second number
function WantedState:decay(seconds, rate_per_second)
  self._heat = self._heat:decayed(seconds * rate_per_second)
end

function WantedState:heat() return self._heat end

---@return WantedLevel
function WantedState:wanted_level()
  local h = self._heat:value()
  if h >= 900 then return WantedLevel.new(5) end
  if h >= 600 then return WantedLevel.new(4) end
  if h >= 350 then return WantedLevel.new(3) end
  if h >= 150 then return WantedLevel.new(2) end
  if h >= 50  then return WantedLevel.new(1) end
  return WantedLevel.new(0)
end

return WantedState
```

É a peça principal, a **entidade**. Ela guarda o calor e responde quantas estrelas ele vale. Quem está fora só pede: “cometeu este crime”, “passou este tempo”. Ninguém mexe no `_heat` direto. O sublinhado é um combinado que quer dizer “não toque”.

A leitura de cima para baixo é de propósito: o primeiro `if` que servir ganha.

## Os contratos

O mod precisa **guardar** o estado e **avisar** a polícia. O domínio não sabe fazer nenhum dos dois. Ele só escreve o que espera de quem fizer:

```lua domain/ports/wanted_repository.lua
-- PORT de persistência (contrato).
---@class WantedRepository
---@field load fun(self): WantedState
---@field save fun(self, state: WantedState)
return {}
```

```lua domain/ports/ncpd_dispatcher.lua
-- OUTPUT PORT (contrato): reage quando o nível de procurado muda.
---@class NcpdDispatcher
---@field on_wanted_level_changed fun(self, from: WantedLevel, to: WantedLevel)
return {}
```

Esses arquivos se chamam **ports** (portas). Eles devolvem uma tabela vazia: são só um papel com a combinação, que o editor lê para avisar quando algo não bate.

> [!sim] Como saber se a regra está limpa
>
> Procure por `Game`, `print` e `registerForEvent` dentro de `domain/`. Se não achar nada, a camada está em ordem.
