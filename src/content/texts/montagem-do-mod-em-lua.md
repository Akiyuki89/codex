> [!definicao]
>
> Até aqui, cada peça só disse do que **precisa**. Alguém tem de criar todas e encaixar uma na outra. Esse lugar se chama ***composition root***, a raiz da montagem. Neste mod, é o `init.lua`.

> [!analogia] O técnico de som do show
>
> O microfone não sabe para qual caixa vai a voz. A guitarra não sabe quem é a mesa. Antes do show, **uma pessoa** passa ligando cabo por cabo. Durante o show, ninguém mexe nos cabos. Trocou o microfone? É só um cabo.

```animacao
cabos-do-show-mod-lua
```

```lua init.lua
-- ENTRYPOINT do CET = COMPOSITION ROOT. Único arquivo que conhece TODAS as
-- camadas. Ajusta o package.path (papel que no C++ era do CMake) e faz o wiring.

local mod_root = (debug.getinfo(1, "S").source:match("@?(.*[/\\])")) or "./"
package.path = table.concat({
  mod_root .. "?.lua",
  mod_root .. "?/init.lua",
  package.path,
}, ";")

-- infraestrutura
local GameThread = require("infrastructure.cet.game_thread")
local Logger     = require("infrastructure.logging.logger")
local bindings   = require("infrastructure.cet.bindings")

-- adapters
local new_repo       = require("adapters.gateways.session_wanted_repository")
local new_dispatcher = require("adapters.gateways.cet_ncpd_dispatcher")
local new_controller = require("adapters.controllers.game_event_controller")
local HudPresenter   = require("adapters.presenters.hud_presenter")

-- casos de uso
local new_report = require("application.usecases.report_crime")
local new_tick   = require("application.usecases.tick_decay")
local new_clear  = require("application.usecases.clear_wanted")

-- === wiring: cria concretos e injeta para cima ===
local game_thread = GameThread.new()
local repo        = new_repo()
local dispatcher  = new_dispatcher({ game_thread = game_thread, logger = Logger })

local controller = new_controller({
  report = new_report(repo, dispatcher),
  tick   = new_tick(repo, dispatcher),
  clear  = new_clear(repo, dispatcher),
})

bindings.register({ controller = controller, presenter = HudPresenter, logger = Logger })
Logger.info("Street Heat carregado")

return { controller = controller } -- exposto p/ hotkeys/console do CET
```

## Lendo de cima para baixo

1. **Ajusta o caminho.** O `package.path` diz à Lua onde procurar os módulos. Veja [módulos](/conceitos/modulos-em-lua).
2. **Carrega as peças**, camada por camada.
3. **Liga os cabos.** O repositório e o avisador entram nos casos de uso. Os casos de uso entram no controller.
4. **Registra os eventos** e avisa que carregou.
5. **Devolve o controller**, para poder ser usado no console ou num teste.

## Veja funcionando, sem o jogo

Crie um arquivo `demo.lua` ao lado do `init.lua`:

```lua demo.lua
local mod = dofile("init.lua")
local jogo = mod.controller

print("-- crime leve");        jogo.on_crime("minor")
print("-- outro crime leve");  jogo.on_crime("minor")
print("-- homicídio");         jogo.on_crime("homicide")
print("-- 20 segundos sem crime"); jogo.on_tick(20)
print("-- fiança paga");       jogo.on_clear()
```

```bash
lua demo.lua
```

```text
[StreetHeat][INFO] CET: eventos registrados
[StreetHeat][INFO] Street Heat carregado
-- crime leve
[StreetHeat][INFO] NCPD: 0 -> 1 estrelas
-- outro crime leve
-- homicídio
[StreetHeat][INFO] NCPD: 1 -> 3 estrelas
-- 20 segundos sem crime
[StreetHeat][INFO] NCPD: 3 -> 2 estrelas
-- fiança paga
[StreetHeat][INFO] NCPD: 2 -> 0 estrelas
```

Leia com a tabela de estrelas ao lado:

| Momento | Calor | Estrelas | Avisou? |
| --- | --- | --- | --- |
| Crime leve | 50 | 1 | sim |
| Outro leve | 100 | 1 | não, nada mudou |
| Homicídio | 500 | 3 | sim, pulou a 2 |
| 20 segundos | 300 | 2 | sim, baixou |
| Fiança | 0 | 0 | sim |

> [!atencao] Uma frase que engana
>
> O registro diz “CET: eventos registrados”, mas nesta versão nenhum evento é registrado de verdade: as linhas estão comentadas. É por isso que a demonstração chama o controller na mão. A [parte 6](/conceitos/levar-o-mod-para-o-jogo) resolve.

> [!sim] Quer trocar uma peça?
>
> Escreveu um repositório que salva em arquivo? Mude só a linha `local new_repo = require(...)`. Nenhum outro arquivo do mod precisa saber.
