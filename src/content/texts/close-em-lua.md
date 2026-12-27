> [!definicao]
>
> `<close>` marca uma variável `local` para ser **fechada** quando o bloco terminar. A Lua chama o metamétodo `__close` do valor, não importa como se saiu dali: pelo fim, por `return` ou por um erro. Existe desde a **5.4**.

> [!analogia] A porta com mola
>
> Numa porta comum, alguém sempre esquece de fechar. Na porta **com mola**, você passa e ela fecha sozinha. Saiu andando, correndo ou tropeçando: ela fecha igual.

```animacao
porta-com-mola-lua
```

## O problema

```lua
local f = assert(io.open("dados.txt", "w"))
f:write(calcular())  -- e se calcular() der erro?
f:close()            -- esta linha não roda
```

O arquivo fica aberto. Num programa que faz isso mil vezes, uma hora o sistema recusa abrir outro.

## A mola

```lua
do
  local f <close> = assert(io.open("dados.txt", "w"))
  f:write("linha 1\n")
end

for linha in io.lines("dados.txt") do print(linha) end
```

```text
linha 1
```

Não há `f:close()`. No `end` do bloco, o arquivo foi fechado, e o texto foi gravado de verdade no disco.

## A sua própria porta

Qualquer valor com `__close` serve. A função recebe o valor e, se houve erro, o erro:

```lua
local function porta(nome)
  print("abriu", nome)
  return setmetatable({}, {
    __close = function(_, erro)
      print("fechou", nome, erro)
    end,
  })
end

print(pcall(function()
  local a <close> = porta("sala")
  local b <close> = porta("cofre")
  error("tropeçou", 0)
end))
```

```text
abriu    sala
abriu    cofre
fechou    cofre    tropeçou
fechou    sala    tropeçou
false    tropeçou
```

As duas fecharam, mesmo com o erro. E a **última** a abrir foi a **primeira** a fechar, como caixas dentro de caixas.

## Um atalho para qualquer limpeza

Esta função pequena faz o papel do `finally` de outras linguagens:

```lua
local function ao_sair(f)
  return setmetatable({}, { __close = f })
end

local function trabalhar()
  local _ <close> = ao_sair(function() print("limpou a mesa") end)
  print("trabalhando")
  return "pronto"
end

print(trabalhar())
```

```text
trabalhando
limpou a mesa
pronto
```

| Situação | Fecha? |
| --- | --- |
| O bloco chegou ao fim | Sim |
| `return` ou `break` no meio | Sim |
| Erro | Sim |
| `os.exit()` | Só com `os.exit(codigo, true)` |

## Se o valor não souber fechar

```lua
local x <close> = { nome = "caixa" }
```

```text
lua: main.lua:1: variable 'x' got a non-closable value
…
```

`nil` e `false` são aceitos e ignorados. Isso ajuda quando o recurso é opcional.

> [!nao] Não marque o que vai devolver
>
> `local f <close> = io.open(...)` seguido de `return f` entrega um arquivo **já fechado**. Use a marca só quando o recurso nasce e morre no mesmo bloco.

> [!atencao] No LuaJIT e na 5.1
>
> A marca não existe. O caminho é `pcall`: rode o trabalho protegido, feche o recurso e, se deu erro, lance de novo com `error(erro, 0)`.
