> [!definicao]
>
> O mod do repositório é um **modelo**: o miolo está pronto, e a ligação com o jogo é um rascunho. Esta parte completa a ligação. Só a **casca** muda, e essa é a prova de que a divisão funcionou.

> [!analogia] Da autoescola para a rua
>
> Você já sabe dirigir: isso não muda. Mas a rua tem regras que o pátio não tinha, e o carro é outro. Antes de sair, você ajusta o **banco e os espelhos**. O jeito de dirigir continua o mesmo.

```animacao
da-autoescola-para-a-rua-mod-lua
```

> [!atencao] O que foi conferido
>
> As regras abaixo foram lidas no código-fonte do Cyber Engine Tweaks em 27/12/2026, e os dois arquivos rodaram num simulador dessas regras. **Não foram testados dentro do jogo.** Atualizações do CET podem mudar os detalhes.

## O que é diferente lá dentro

O CET roda cada mod numa caixa fechada, por segurança:

| No terminal | Dentro do CET |
| --- | --- |
| Existem `debug` e `package` | Não existem |
| `require("a.b")` procura `a/b.lua` | O nome é usado como está: precisa ser `"a/b"` |
| Você escolhe a versão da Lua | É a [LuaJIT](/conceitos/luajit), com a sintaxe da 5.1 |

Por isso o `init.lua` da parte 4 para na primeira linha que usa `debug`:

```text
init.lua:4: attempt to index global 'debug' (a nil value)
```

## Arquivo 1: o começo do init.lua

Troque só o trecho do `package.path` por este. O resto do arquivo continua igual:

```lua init.lua
if package then
  -- Fora do jogo: a Lua comum procura os módulos por package.path.
  local mod_root = (debug.getinfo(1, "S").source:match("@?(.*[/\\])")) or "./"
  package.path = table.concat({
    mod_root .. "?.lua",
    mod_root .. "?/init.lua",
    package.path,
  }, ";")
else
  -- Dentro do CET: não há package nem debug, e o require recebe um caminho.
  local require_do_cet = require
  function require(nome)
    return (require_do_cet((nome:gsub("%.", "/"))))
  end
end
```

O `if` escolhe o caminho certo: no terminal, tudo como antes. No jogo, um `require` que troca os pontos por barras. Nenhum dos outros arquivos precisa mudar.

## Arquivo 2: os eventos

```lua infrastructure/cet/bindings.lua
-- Registra os eventos do CET e os liga ao controller.
-- Recebe o controller JÁ montado -- não conhece as camadas internas.
---@param deps { controller: table, presenter: table, logger: table }
local function register(deps)
  local controller, logger = deps.controller, deps.logger

  -- Fora do jogo essas funções não existem: avisa e segue.
  if not registerForEvent then
    logger.warn("CET ausente: nenhum evento registrado")
    return
  end

  registerForEvent("onInit", function()
    logger.info("CET pronto")
  end)

  registerForEvent("onUpdate", function(dt)
    controller.on_tick(dt)
  end)

  registerHotkey("street_heat_crime", "Street Heat: simular um crime", function()
    controller.on_crime("assault")
  end)

  registerHotkey("street_heat_clear", "Street Heat: pagar a fiança", function()
    controller.on_clear()
  end)

  logger.info("CET: eventos registrados")
end

return { register = register }
```

- **`onInit`** acontece uma vez, quando o CET termina de carregar. É o primeiro momento seguro para falar com o jogo.
- **`onUpdate`** acontece a cada quadro. É ele que faz o calor cair.
- **`registerHotkey`** cria uma tecla, que o jogador escolhe na janela do CET, em *Bindings*. Assim dá para testar sem depender de um crime de verdade.

O `if` do começo deixa o terminal e os testes funcionando como antes.

> [!atencao] Segundos ou milissegundos?
>
> A documentação antiga do CET diz que o `onUpdate` recebe milissegundos. No código-fonte, o valor é em **segundos**, que é o que este mod espera. Na dúvida, escreva o `dt` no registro uma vez e olhe: a 60 quadros por segundo, deve dar perto de `0.016`.

## Instalar

A pasta do mod fica dentro da pasta do jogo, em `bin/x64/plugins/cyber_engine_tweaks/mods`:

```arvore
mods/
└── StreetHeat/          # o conteúdo de mod_in_lua
    ├── init.lua         # tem de ficar aqui, na raiz
    ├── domain/
    ├── application/
    ├── adapters/
    └── infrastructure/
```

**Primeira vez no jogo**

```fluxo
Instale o Cyber Engine Tweaks
Copie a pasta para mods/StreetHeat
Abra o jogo e a janela do CET
Em Bindings, escolha as duas teclas do Street Heat
Aperte a tecla do crime e veja as estrelas no registro
```

## O que ainda falta

- **Ouvir o crime de verdade.** O rascunho usa `ObserveAfter("PreventionSystem", "OnCrimeWitnessed", ...)`. Confirme se o método existe com esse nome no [NativeDB](https://nativedb.red4ext.com), o catálogo de funções do jogo. O `ObserveAfter` deve ficar **dentro** do `onInit`.
- **Mudar a polícia do jogo.** É a parte comentada em `cet_ncpd_dispatcher.lua`. Também pede o nome certo no NativeDB.
- **Mostrar as estrelas.** O `hud_presenter` está pronto, mas ninguém o usa. Um bom lugar é o evento `onDraw`.
- **Ler a configuração.** O `mod_config` ignora o arquivo e devolve sempre o padrão.
- **Corrigir o editor.** No `.luarc.json`, troque `"Lua 5.4"` por `"LuaJIT"`. Assim ele avisa quando você usar algo que o jogo não entende.

> [!sim] O que este projeto ensina
>
> Você trocou a casca inteira sem abrir uma única regra, e os cinco testes continuaram passando. É para isso que serve a arquitetura limpa.
