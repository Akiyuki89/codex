> [!definicao]
>
> `require` faz três coisas: **procura** o arquivo do módulo, **executa** uma vez e **guarda** o resultado para as próximas chamadas.

> [!analogia] O bibliotecário com memória
>
> Você pede um livro. Na primeira vez, ele percorre as estantes numa **ordem fixa** e traz. Na segunda, o livro já está **no balcão**, e ele só aponta. Se não achar, ele não diz “não tem” e pronto: ele lista **todas as estantes** que olhou.

```animacao
bibliotecario-com-memoria-lua
```

## Onde ele procura

A lista de lugares está em `package.path`, separada por ponto e vírgula. Cada `?` vira o nome do módulo:

```lua
for lugar in package.path:gmatch("[^;]+") do
  print(lugar)
end
```

```text
/usr/local/share/lua/5.5/?.lua
/usr/local/share/lua/5.5/?/init.lua
/usr/local/lib/lua/5.5/?.lua
/usr/local/lib/lua/5.5/?/init.lua
./?.lua
./?/init.lua
```

O `./?.lua` quer dizer “na pasta **atual**”. Atual é a pasta de onde você rodou o comando, e não a pasta do arquivo. Por isso, rode sempre a partir da **raiz** do projeto.

## Pastas

O ponto no nome vira a barra da pasta:

| Escreva | Procura |
| --- | --- |
| `require("preco")` | `preco.lua` |
| `require("jogo.mapa")` | `jogo/mapa.lua` |
| `require("jogo")` | `jogo.lua` e depois `jogo/init.lua` |

O `init.lua` é a porta da frente de uma pasta. Use ponto, e não barra: com `require("jogo/mapa")`, o mesmo arquivo pode ser carregado **duas vezes**, com dois nomes.

## Uma vez só

```lua sorteio.lua
print("carregando o módulo")
return { numero = 7 }
```

```lua main.lua
local a = require("sorteio")
local b = require("sorteio")
print(a == b)
```

```bash
lua main.lua
```

```text
carregando o módulo
true
```

O aviso apareceu uma vez, e `a` e `b` são **a mesma tabela**. O que um arquivo mudar nela, os outros verão. Os módulos já carregados ficam em `package.loaded`.

Para forçar um novo carregamento, por exemplo enquanto edita um jogo em execução, esvazie a memória: `package.loaded["sorteio"] = nil`.

## Quando não acha

```lua
require("precco")
```

```text
lua: main.lua:1: module 'precco' not found:
    no field package.preload['precco']
    no file '/usr/local/share/lua/5.5/precco.lua'
    no file '/usr/local/share/lua/5.5/precco/init.lua'
…
```

Leia a lista de baixo com calma. Ela mostra **exatamente** onde a Lua olhou. Os motivos de sempre:

- [ ] O nome está escrito errado.
- [ ] Você rodou o comando de outra pasta.
- [ ] O pacote foi instalado para outra versão da Lua. Repare no `5.5` do caminho.

## Acrescentar um lugar

Se o código fica em `src/`, ponha a pasta na lista, antes do primeiro `require`:

```lua
package.path = "./src/?.lua;./src/?/init.lua;" .. package.path
```

Também dá pela variável de ambiente `LUA_PATH`. Nela, `;;` no fim quer dizer “e mais os lugares de sempre”: `LUA_PATH="./src/?.lua;;" lua main.lua`.

> [!nao] Evite o círculo
>
> Se `a` carrega `b`, e `b` carrega `a`, a Lua para com `loop or previous error loading module`. A saída é mover o que os dois usam para um terceiro módulo, ou fazer um dos `require` **dentro** da função que precisa dele.

> [!atencao] Módulos escritos em C
>
> Se nenhum `.lua` servir, o `require` procura bibliotecas compiladas em `package.cpath`, com final `.so` ou `.dll`. É assim que se carregam pacotes como o cjson. Para quem usa, não muda nada.
