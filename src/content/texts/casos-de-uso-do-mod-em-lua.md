> [!definicao]
>
> Um **caso de uso** é uma ação que o mod sabe fazer do começo ao fim. São três: registrar um crime, deixar o tempo passar e limpar a ficha.

> [!analogia] A receita na porta da geladeira
>
> A receita diz a ordem: pegue os ovos, bata, asse, chame todo mundo. Ela não explica **como** a galinha faz o ovo nem a marca do forno. Só usa o que já está na cozinha. O caso de uso é a receita, e o domínio é o ingrediente.

```animacao
receita-da-geladeira-mod-lua
```

## Registrar um crime

```lua application/usecases/report_crime.lua
local CrimeSeverity = require("domain.value_objects.crime_severity")

-- Caso de uso: registra crime, recalcula nível e, se mudou, dispara a NCPD.
-- Recebe os PORTS por injeção -- nunca dá require num gateway concreto.
---@param repo WantedRepository
---@param dispatcher NcpdDispatcher
---@return fun(cmd: { crime_kind: string })
local function new(repo, dispatcher)
  return function(cmd)
    local state = repo:load()
    local before = state:wanted_level()

    state:commit_crime(CrimeSeverity.of(cmd.crime_kind))
    local after = state:wanted_level()

    repo:save(state)
    if not before:equals(after) then
      dispatcher:on_wanted_level_changed(before, after)
    end
  end
end

return new
```

**O que acontece a cada crime**

```fluxo
Busca o estado guardado
Anota quantas estrelas havia
Aplica o crime
Vê quantas estrelas há agora
Guarda o estado
Mudou de estrela? Avisa a polícia
```

Dois crimes leves seguidos somam 100 de calor. Continua 1 estrela, e a polícia **não** é chamada de novo.

## A função que devolve outra função

Repare no formato: `new(repo, dispatcher)` não faz nada ainda. Ela **recebe as ferramentas** e devolve a função que vai trabalhar:

```lua
local report = new_report(repo, dispatcher) -- monta uma vez
report({ crime_kind = "minor" })            -- usa quantas vezes quiser
```

A função de dentro lembra do `repo` e do `dispatcher`. É uma [closure](/conceitos/closures-em-lua). E entregar as ferramentas prontas, em vez de deixar o código buscar, chama-se **injeção de dependência**. É ela que permite trocar a polícia do jogo por uma de mentira no teste.

## O tempo passa

```lua application/usecases/tick_decay.lua
-- Caso de uso por frame: decai o heat e avisa a NCPD se baixou de faixa.
---@param repo WantedRepository
---@param dispatcher NcpdDispatcher
---@return fun(cmd: { dt: number, decay_rate: number })
local function new(repo, dispatcher)
  return function(cmd)
    local state = repo:load()
    local before = state:wanted_level()

    state:decay(cmd.dt, cmd.decay_rate)
    local after = state:wanted_level()

    repo:save(state)
    if not before:equals(after) then
      dispatcher:on_wanted_level_changed(before, after)
    end
  end
end

return new
```

É chamado a cada quadro do jogo. O `dt` é o tempo desde o quadro anterior, em segundos. Assim o calor cai no mesmo ritmo num computador rápido e num lento.

## Fiança paga

```lua application/usecases/clear_wanted.lua
local WantedState = require("domain.entities.wanted_state")

-- Caso de uso: zera o procurado (fiança paga / debug).
---@param repo WantedRepository
---@param dispatcher NcpdDispatcher
---@return fun()
local function new(repo, dispatcher)
  return function()
    local before = repo:load():wanted_level()
    local cleared = WantedState.new()
    repo:save(cleared)
    if not before:equals(cleared:wanted_level()) then
      dispatcher:on_wanted_level_changed(before, cleared:wanted_level())
    end
  end
end

return new
```

Aqui nasce um estado novo, zerado. Se já não havia estrela, ninguém é avisado.

## Os pedidos

```lua application/dto/commands.lua
-- Fábricas de DTOs de entrada (dados burros).
local M = {}

---@param crime_kind string
function M.report_crime(crime_kind) return { crime_kind = crime_kind } end

---@param dt number
---@param decay_rate number?
function M.tick(dt, decay_rate) return { dt = dt, decay_rate = decay_rate or 10.0 } end

return M
```

São tabelas simples, só para levar dados de uma camada a outra. O nome técnico é **DTO**, *Data Transfer Object*: um envelope, sem regra dentro.

> [!nao] Um atalho que parece bom
>
> Dar `require` no gateway do jogo dentro do caso de uso. Funciona, mas agora a receita só serve para um fogão: o teste passa a precisar do jogo aberto.
