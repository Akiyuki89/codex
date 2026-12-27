> [!definicao]
>
> `gsub` (*global substitution*) procura um [padrão](/conceitos/padroes-em-lua) no texto inteiro e **troca** cada ocorrência. Ela devolve o texto novo e o número de trocas.

> [!analogia] O corretor de prova
>
> A professora recebe uma pilha de provas e troca toda palavra errada pela certa, com caneta. No fim, anota no canto: “**7 correções**”. O gsub faz as duas coisas: corrige e conta.

```animacao
corretor-de-prova-lua
```

## Trocar por um texto

```lua
local s = "gato vê gato"

print(s:gsub("gato", "cão"))
print(s:gsub("gato", "cão", 1))
```

```text
cão vê cão    2
cão vê gato    1
```

O último número é o limite de trocas. E lembre-se: `s` continua igual, porque [string não muda](/conceitos/strings-em-lua). Guarde o resultado:

```lua
local limpo = ("tire   os    espaços"):gsub("%s+", " ")
print(limpo)
```

```text
tire os espaços
```

Aqui o segundo valor, a contagem, foi descartado porque só há uma variável.

## Aproveitar o que foi achado

`%1`, `%2` são as capturas, na ordem. `%0` é tudo o que encaixou:

```lua
print((("27/12/2026"):gsub("(%d+)/(%d+)/(%d+)", "%3-%2-%1")))
print((("lua sol"):gsub("%a+", "<%0>")))
```

```text
2026-12-27
<lua> <sol>
```

Os parênteses a mais em volta jogam fora a contagem.

## Trocar usando uma tabela

A Lua procura o que achou na tabela. Se não houver a chave, deixa como estava:

```lua
local escapes = { ["<"] = "&lt;", [">"] = "&gt;", ["&"] = "&amp;" }

local function escapar_html(s)
  return (s:gsub("[<>&]", escapes))
end

print(escapar_html("2 < 3 & 5 > 4"))
```

```text
2 &lt; 3 &amp; 5 &gt; 4
```

Uma mini linguagem de modelos sai em duas linhas:

```lua
local dados = { nome = "Ana", itens = 3 }
local modelo = "Olá, {nome}! Você tem {itens} itens e {cupom}."

print((modelo:gsub("{(%w+)}", dados)))
```

```text
Olá, Ana! Você tem 3 itens e {cupom}.
```

`{cupom}` não estava na tabela e ficou intacto.

## Trocar usando uma função

Ela recebe o que foi achado e devolve o novo texto. Se devolver `nil`, nada muda:

```lua
local s = "uva 10, pera 25"

print((s:gsub("%d+", function(n)
  return tonumber(n) * 2
end)))
```

```text
uva 20, pera 50
```

| Terceiro argumento | Quando usar |
| --- | --- |
| Texto | A troca é sempre igual, ou só reorganiza as partes |
| Tabela | Há uma lista de equivalências |
| Função | O novo valor precisa de conta ou decisão |

> [!nao] O sinal de porcentagem no texto de troca
>
> Ali, `%` também é especial. Trocar por `"100%"` dá `invalid use of '%' in replacement string`. Escreva `"100%%"`.

> [!atencao] Se o texto novo vem de fora
>
> Quando a troca é algo digitado por alguém, use a forma de **função**: `s:gsub("X", function() return texto end)`. O que a função devolve entra ao pé da letra, sem interpretar `%`. Evita um erro que só aparece no dia em que alguém digita “50%”.
