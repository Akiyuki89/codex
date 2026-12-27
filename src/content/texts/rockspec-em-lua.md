> [!definicao]
>
> Um ***rockspec*** é um arquivo que descreve um pacote: o **nome**, a **versão**, de que outros pacotes ele **depende** e quais **módulos** oferece. Ele é escrito em Lua.

> [!analogia] O rótulo da embalagem
>
> Toda caixa de bolo pronto traz: nome, peso, ingredientes e “contém glúten”. Sem o rótulo, o mercado não coloca na prateleira. O rockspec é o rótulo, e a prateleira é o luarocks.org.

```animacao
rotulo-da-embalagem-lua
```

## Uma ficha completa

O arquivo se chama **nome-versão-revisão**`.rockspec`:

```lua saudacao-1.0.0-1.rockspec
rockspec_format = "3.0"
package = "saudacao"
version = "1.0.0-1"

source = {
  url = "git+https://example.com/ana/saudacao.git",
  tag = "v1.0.0",
}

description = {
  summary = "Saudações em português",
  license = "MIT",
}

dependencies = {
  "lua >= 5.1, < 5.6",
  "inspect ~> 3.1",
}

build = {
  type = "builtin",
  modules = {
    saudacao = "src/saudacao.lua",
  },
}
```

| Campo | Responde |
| --- | --- |
| `package`, `version` | Quem é |
| `source` | De onde baixar |
| `dependencies` | Do que precisa |
| `build.modules` | Que nome do `require` aponta para que arquivo |

O módulo que ele oferece:

```lua src/saudacao.lua
local M = {}
function M.oi(nome) return "Olá, " .. nome .. "!" end
return M
```

## Conferir e instalar

```bash
luarocks lint saudacao-1.0.0-1.rockspec && echo "ficha correta"
luarocks make saudacao-1.0.0-1.rockspec 2>&1 | grep installed
```

```text
ficha correta
saudacao 1.0.0-1 depends on inspect ~> 3.1 (3.1.3-0 installed: success)
saudacao 1.0.0-1 is now installed in /home/ana/.luarocks (license: MIT)
```

O `make` leu a ficha da pasta atual, trouxe as dependências e instalou. Agora o `require` acha o módulo em qualquer pasta:

```lua
print(require("saudacao").oi("Ana"))
```

```text
Olá, Ana!
```

Durante o desenvolvimento, a maioria usa só as dependências: `luarocks install --only-deps saudacao-1.0.0-1.rockspec`.

## Como escrever a versão de uma dependência

| Escreva | Aceita |
| --- | --- |
| `"inspect"` | Qualquer uma |
| `"inspect >= 3.0"` | 3.0 ou mais nova |
| `"inspect ~> 3.1"` | Qualquer 3.1.x |
| `"lua >= 5.1, < 5.6"` | Um intervalo |

O `~>` é o mais útil: aceita correções e recusa mudanças grandes.

## Versão e revisão

Em `1.0.0-1`, o `1.0.0` é do **código**. O `-1` é da **ficha**. Corrigiu só um erro no rockspec? Vira `1.0.0-2`. O código não mudou.

Para publicar, você cria uma conta em luarocks.org, gera uma chave e roda `luarocks upload saudacao-1.0.0-1.rockspec`.

> [!sim] Tenha um mesmo sem publicar
>
> Um `tarefas-dev-1.rockspec` documenta de que o projeto precisa. Quem chega roda um comando e está pronto. É melhor que um parágrafo no README.

> [!atencao] A versão da Lua também é dependência
>
> Se você usa `<const>`, escreva `"lua >= 5.4"`. Sem isso, alguém instala no LuaJIT, e o erro que aparece é um `unexpected symbol` misterioso. A ficha avisa antes.
