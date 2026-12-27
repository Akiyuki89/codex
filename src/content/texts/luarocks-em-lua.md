> [!definicao]
>
> O **LuaRocks** é a ferramenta que baixa e instala **bibliotecas prontas** da internet. Cada pacote se chama ***rock***, e o catálogo fica em luarocks.org.

> [!analogia] A loja de peças de montar
>
> Você está montando um castelo e precisa de uma roda. Dá para esculpir uma, ou ir à **loja** e pedir pelo nome. O balconista traz a roda **e o eixo** que ela precisa. O LuaRocks é o balconista.

```animacao
loja-de-pecas-lua
```

## Instalar o balconista

No macOS, `brew install luarocks`. No Ubuntu, `sudo apt install luarocks`. Depois confira:

```bash
luarocks --version
```

```text
/usr/local/bin/luarocks 3.13.0
```

## Buscar e instalar

```bash
luarocks install inspect
```

```text
inspect 3.1.3-0 is now installed in /home/ana/.luarocks (license: MIT <http://opensource.org/licenses/MIT>)
```

O `inspect` transforma uma tabela em texto legível. Agora ele está ao alcance do `require`:

```lua
local inspect = require("inspect")

print(inspect({ nome = "Ana", notas = { 7, 9 } }))
```

```text
{
  nome = "Ana",
  notas = { 7, 9 }
}
```

## O que você tem

```bash
luarocks show inspect
```

```text
inspect 3.1.3-0 - Lua table visualizer, ideal for debugging

inspect will print out your lua tables nicely so you can debug your programs
quickly. It sorts keys by type and name and handles recursive tables properly.

License:          MIT <http://opensource.org/licenses/MIT>
Homepage:         https://github.com/kikito/inspect.lua
Installed in:     /home/ana/.luarocks

…
```

| Comando | Faz |
| --- | --- |
| `luarocks search json` | Procura no catálogo |
| `luarocks install nome` | Instala, com o que ele precisa |
| `luarocks install nome 1.2.0` | Instala uma versão exata |
| `luarocks list` | Lista o que está instalado |
| `luarocks remove nome` | Tira |

## Instalou, mas a Lua não acha

É a queixa mais comum, e tem dois motivos.

**A pasta não está no caminho.** Se você instalou só para o seu usuário, com `--local`, a Lua não sabe disso. Este comando ensina o terminal atual:

```bash
eval "$(luarocks path)"
```

Ponha a linha no arquivo de início do seu terminal para valer sempre.

**A versão da Lua é outra.** Um pacote instalado para a 5.4 não aparece na 5.5. Diga qual você quer:

```bash
luarocks --lua-version 5.5 install inspect
```

## Um armário por projeto

Dois projetos podem precisar de versões diferentes do mesmo pacote. Dentro da pasta do projeto, rode:

```bash
luarocks init tarefas
ls -A
```

```text
.gitignore
.luarocks
lua
lua_modules
luarocks
tarefas-dev-1.rockspec
```

Agora existem um `./luarocks` e um `./lua` **do projeto**. O `./luarocks install inspect` instala em `lua_modules/`, e o `./lua main.lua` já sabe procurar lá. A pasta `lua_modules/` não vai para o Git: qualquer pessoa a refaz.

> [!sim] Antes de instalar, olhe
>
> A data da última versão, as versões da Lua que o pacote aceita e quantas outras coisas ele traz junto. Um pacote de dez linhas talvez valha a pena copiar e entender.

> [!nao] Não use sudo por reflexo
>
> `sudo luarocks install` mexe na Lua do sistema inteiro e pode atrapalhar outros programas. Prefira o armário do projeto ou o `--local`.

> [!atencao] Alguns pacotes são compilados na hora
>
> Pacotes com partes em C, como o lua-cjson, precisam do `gcc` e dos arquivos de desenvolvimento da Lua. Se a instalação parar em `lua.h: No such file or directory`, é isso que falta. No Ubuntu, chama-se `liblua5.4-dev`.
