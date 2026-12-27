> [!definicao]
>
> Uma **captura** é uma parte do padrão entre **parênteses**. Quando o molde encaixa, a Lua entrega só o que caiu dentro dos parênteses, um valor para cada par.

> [!analogia] A forma de gelo
>
> Você despeja a água toda de uma vez, e a forma **separa em cubinhos**. Cada cubo sai inteiro, na ordem. O texto é a água. Cada par de parênteses é um quadradinho da forma.

```animacao
forma-de-gelo-lua
```

## Separar uma data

```lua
local dia, mes, ano = ("27/12/2026"):match("(%d+)/(%d+)/(%d+)")

print(dia, mes, ano)
print(type(ano), tonumber(ano) + 1)
```

```text
27    12    2026
string    2027
```

Três pares, três valores. Se a data não encaixar, os três são `nil`.

## Todas as ocorrências

O `match` acha a **primeira**. O `gmatch` acha **todas**, uma por volta do `for`:

```lua
for palavra in ("a lua cheia sobe"):gmatch("%a+") do
  io.write("[", palavra, "] ")
end
print()
```

```text
[a] [lua] [cheia] [sobe]
```

Com duas capturas, cada volta traz dois valores. É o jeito clássico de ler `chave=valor`:

```lua
local texto = "nome=Ana; cidade=Recife; idade=30"
local dados = {}

for chave, valor in texto:gmatch("(%w+)=([^;]+)") do
  dados[chave] = valor
end

print(dados.nome, dados.cidade, dados.idade)
```

```text
Ana    Recife    30
```

O `[^;]+` quer dizer “tudo até o próximo ponto e vírgula”.

## Tirar espaços das pontas

Esta receita aparece em todo projeto Lua:

```lua
local function aparar(s)
  return s:match("^%s*(.-)%s*$")
end

print("[" .. aparar("   lua cheia  ") .. "]")
```

```text
[lua cheia]
```

Leia do começo ao fim: espaços à vontade, **o mínimo de qualquer coisa**, espaços à vontade, fim.

## Pares equilibrados

`%b()` acha do primeiro `(` até o `)` **que o fecha**, mesmo com outros no meio:

```lua
print(("soma(2, dobro(3)) + 1"):match("%b()"))
print(("cor: {a {b} c} fim"):match("%b{}"))
```

```text
(2, dobro(3))
{a {b} c}
```

É um recurso que a maioria das expressões regulares não tem.

## A posição, em vez do texto

Parênteses vazios devolvem **onde** se está, em número:

```lua
print(("lua cheia"):match("()cheia()"))
```

```text
5    10
```

> [!sim] Construa aos poucos
>
> Comece com o padrão menor que funcione, rode no modo interativo e acrescente um pedaço por vez. Padrão longo escrito de uma vez é difícil de consertar.

> [!atencao] Cuidado com a sobra do if
>
> `if s:match("(%d*)") then` é **sempre** verdadeiro, porque `*` aceita zero algarismos e o resultado é `""`, que na Lua [conta como verdadeiro](/conceitos/verdade-e-nil-em-lua). Para exigir pelo menos um, use `+`.
