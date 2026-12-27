> [!definicao]
>
> O **StyLua** é um **formatador**: ele reescreve o seu arquivo com espaços, aspas e quebras de linha sempre iguais. O programa continua fazendo o mesmo.

> [!analogia] A passadeira de roupa
>
> Você põe a camisa amassada de um lado e ela sai lisa do outro. A camisa é a mesma, com os mesmos botões. E tanto faz quem vestiu: saem todas com o **mesmo vinco**.

```animacao
passadeira-de-roupa-lua
```

## Antes e depois

```lua feio.lua
local M={}
function M.somar(a,b) return a+b end
local cores = {'azul',"verde",
'rosa'}
if #cores>2 then print "muitas"
end
return M
```

```bash
stylua feio.lua
cat feio.lua
```

```text
local M = {}
function M.somar(a, b)
    return a + b
end
local cores = { "azul", "verde", "rosa" }
if #cores > 2 then
    print("muitas")
end
return M
```

Ele separou os sinais, abriu a função em três linhas, trocou aspas simples por duplas e pôs os parênteses que faltavam no `print`.

Instale baixando o executável no GitHub do projeto, `JohnnyMorganz/StyLua`, ou com `brew install stylua`. Quem tem Rust usa `cargo install stylua --features lua54`.

## As escolhas do time

O padrão recua com **tabulação**. A maior parte do código Lua que você vai ler usa dois espaços. Um arquivo `stylua.toml`, na raiz do projeto, muda isso:

```toml stylua.toml
syntax = "Lua54"
column_width = 100
indent_type = "Spaces"
indent_width = 2
quote_style = "AutoPreferDouble"
```

```bash
stylua feio.lua
head -4 feio.lua
```

```text
local M = {}
function M.somar(a, b)
  return a + b
end
```

| Opção | O que decide |
| --- | --- |
| `syntax` | Qual Lua ler: `Lua51`, `Lua54`, `LuaJIT`, `Luau` |
| `column_width` | A partir de quantas colunas quebrar a linha |
| `indent_type` e `indent_width` | Tabulação ou espaços, e quantos |
| `quote_style` | Aspas duplas ou simples |

## Só conferir

Com `--check`, nada é alterado. Ele mostra a diferença e termina com erro:

```lua torto.lua
local x   =   1
print( x )
```

```bash
stylua --check torto.lua
```

```text
Diff in torto.lua:
1        |-local x   =   1
2        |-print( x )
    1    |+local x = 1
    2    |+print(x)
```

É o comando para a verificação automática do projeto: quem esqueceu de formatar descobre ali.

## Deixar um trecho em paz

Uma tabela alinhada à mão perderia o desenho. Proteja com um comentário:

```lua mapa.lua
-- stylua: ignore
local mapa = {
  1, 1, 1,
  1, 0, 1,
  1, 1, 1,
}

print(#mapa)
```

```bash
stylua --check mapa.lua && echo "nada a mudar"
```

```text
nada a mudar
```

> [!sim] Formate ao salvar
>
> Ligue o StyLua no seu editor. Em uma semana você para de pensar em espaço, e o olho passa a achar os erros mais depressa.

> [!nao] Um commit só para isso
>
> Num projeto antigo, formate tudo de uma vez, numa mudança separada. Misturado com uma correção, ninguém consegue ver o que mudou de verdade.

> [!atencao] Atrás da linguagem
>
> A versão 2.7.0 lê até a sintaxe da **5.4**, além de LuaJIT e Luau. Um arquivo com a palavra [`global`](/conceitos/declaracao-global-em-lua), da 5.5, é recusado com erro. Ele não estraga o arquivo: deixa como estava.
