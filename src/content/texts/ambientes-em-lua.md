> [!definicao]
>
> Em Lua, as variáveis globais moram numa **tabela**. Quando você escreve `x` sem `local`, a Lua lê `_ENV.x`. O `_ENV` é o **ambiente**, e `_G` é o nome da tabela que ele costuma apontar.

> [!analogia] A bancada do marceneiro
>
> “Passe o martelo.” O ajudante procura **na bancada em que está trabalhando**. Em outra bancada, com outras ferramentas, a mesma frase traz outro martelo, ou nenhum. O `_ENV` é a bancada de agora.

```animacao
bancada-do-marceneiro-lua
```

## Global é campo de tabela

```lua
cidade = "Recife"

print(_G.cidade)
print(_G["cidade"])
print(_ENV.cidade, _ENV == _G)
```

```text
Recife
Recife
Recife    true
```

As três formas chegam ao mesmo lugar. Isso explica por que consultar uma global que não existe dá `nil`: é só uma chave ausente numa tabela.

## Ler uma global pelo nome

Quando o nome está num texto, a tabela resolve:

```lua
function saudar() return "oi" end

local nome = "saudar"
print(_G[nome]())

local n = 0
for chave in pairs(_G) do
  if type(chave) == "string" then n = n + 1 end
end
print(n > 20)
```

```text
oi
true
```

O `_G` guarda também `print`, `math` e tudo o mais que já vem pronto.

## Trocar a bancada

`_ENV` é uma variável como outra. Crie uma `local` com esse nome, e tudo dali em diante usa a nova tabela:

```lua
local print = print

do
  local _ENV = { x = 10 }
  y = 20
  print(x, y)
end

print(x, y)
```

```text
10    20
nil    nil
```

Dentro do bloco, `y = 20` gravou na tabela pequena. Fora dele, nada mudou. O `local print = print` foi preciso porque, na bancada nova, não havia `print`.

Isso serve para rodar um código com **só** o que você oferecer. É a base do [sandbox](/conceitos/sandbox-em-lua).

## Um alarme para globais esquecidas

Como as globais são uma tabela, vale o que você sabe sobre metatabelas:

```lua
setmetatable(_G, {
  __index = function(_, nome)
    error("global não definida: " .. nome, 2)
  end,
})

local total = 10
print(totl)
```

```text
lua: main.lua:8: global não definida: totl
…
```

Sem o alarme, sairia `nil`. É útil na 5.4 e nas anteriores. Na 5.5, a [declaração global](/conceitos/declaracao-global-em-lua) faz isso antes de o programa rodar.

| Versão | Como trocar o ambiente |
| --- | --- |
| 5.2 em diante | `local _ENV = tabela`, ou o quarto argumento do [load](/conceitos/load-em-lua) |
| 5.1 e LuaJIT | `setfenv(funcao, tabela)` |

> [!nao] Não espalhe configuração em globais
>
> “É só um campo de tabela” não torna a global segura. Qualquer arquivo pode trocar o valor. Prefira um [módulo](/conceitos/modulos-em-lua) que devolve a configuração.

> [!atencao] Por que local é mais rápido
>
> Uma variável `local` está numa posição conhecida. Uma global é uma **busca em tabela** a cada uso. Em laços muito repetidos, guarde a função numa local: `local floor = math.floor`.
