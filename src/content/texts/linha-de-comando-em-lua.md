> [!definicao]
>
> **Argumentos de linha de comando** são as palavras que você escreve depois do nome do programa, no terminal. A Lua entrega essas palavras numa tabela chamada `arg`.

> [!analogia] O pedido na janela do lanche
>
> No drive-thru, a loja é sempre a mesma. O que muda é o que você fala na janela: “**um** suco, **sem gelo**”. O programa é a loja. Os argumentos são o seu pedido.

```animacao
janela-do-lanche-lua
```

## Receber o pedido

```lua saudar.lua
local nome = arg[1]
local vezes = tonumber(arg[2]) or 1

for i = 1, vezes do
  print("Olá, " .. nome .. "!")
end
```

```bash
lua saudar.lua Ana 2
```

```text
Olá, Ana!
Olá, Ana!
```

- `arg[1]` recebeu `Ana`, e `arg[2]` recebeu `2`.
- Tudo chega como **texto**. O `tonumber` transforma `"2"` no número 2.
- `or 1` quer dizer “se não veio nada, use 1”. Você vai entender esse truque em [verdade e nil](/conceitos/verdade-e-nil-em-lua).

E `arg[0]` guarda o nome do próprio script.

## Quando falta o pedido

Sem argumento, `nome` é `nil`, e juntar `nil` com texto dá erro. Trate antes:

```lua saudar.lua
local nome = arg[1]
if not nome then
  io.stderr:write("uso: lua saudar.lua NOME\n")
  os.exit(1)
end
print("Olá, " .. nome .. "!")
```

```bash
lua saudar.lua
```

```text
uso: lua saudar.lua NOME
```

O `os.exit(1)` encerra avisando ao terminal que **algo deu errado**. Zero significa sucesso.

## Opções do comando lua

| Comando | Faz |
| --- | --- |
| `lua arquivo.lua a b` | Roda o arquivo com os argumentos `a` e `b` |
| `lua -e "print(1)"` | Roda a linha entre aspas |
| `lua -i arquivo.lua` | Roda e abre o modo interativo em seguida |
| `lua -l modulo arquivo.lua` | Carrega um módulo antes |
| `lua -W arquivo.lua` | Liga os avisos |
| `lua -` | Lê o programa da entrada padrão |

A opção `-e` serve de calculadora de bolso:

```bash
lua -e "print(1920 * 1080)"
```

```text
2073600
```

## Script que se roda sozinho

No Linux e no macOS, a primeira linha pode dizer qual programa abre o arquivo:

```lua contar.lua
#!/usr/bin/env lua
print("recebi", #arg, "argumentos")
```

```bash
chmod +x contar.lua
./contar.lua sol lua "via láctea"
```

```text
recebi    3    argumentos
```

A Lua ignora a primeira linha quando ela começa com `#`. Repare que `"via láctea"`, entre aspas, contou como **um** argumento só.

> [!atencao] Os três pontinhos também servem
>
> Na parte principal do arquivo, `...` traz os mesmos argumentos: `local nome, vezes = ...`. É a forma curta que você verá em muitos scripts. O mecanismo está em [varargs](/conceitos/varargs-em-lua).
