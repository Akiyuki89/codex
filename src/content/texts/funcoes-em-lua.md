> [!definicao]
>
> Uma **função** é um bloco de código com nome, que recebe valores, os **parâmetros**, e pode entregar um resultado com `return`.

> [!analogia] A máquina de suco
>
> Você põe **laranja**, aperta o botão e sai **suco**. Põe morango, sai outro suco. Você não abre a máquina cada vez para lembrar como ela corta a fruta. Entra uma coisa, sai outra. A função é a máquina.

```animacao
maquina-de-suco-lua
```

## Montar e usar a máquina

```lua
local function suco(fruta)
  return "suco de " .. fruta
end

print(suco("laranja"))
print(suco("morango"))
```

```text
suco de laranja
suco de morango
```

| Pedaço | Papel |
| --- | --- |
| `local function suco` | Cria a função e dá um nome a ela |
| `(fruta)` | O **parâmetro**: o nome que o valor terá lá dentro |
| `return` | O que sai da máquina |
| `suco("laranja")` | A **chamada**, com o argumento `"laranja"` |

Criar não executa nada. O código de dentro só roda quando alguém chama.

## Faltou ou sobrou argumento

A Lua não reclama. O que falta vira `nil`, e o que sobra é jogado fora:

```lua
local function mostrar(a, b)
  print(a, b)
end

mostrar(1)
mostrar(1, 2, 3)
```

```text
1    nil
1    2
```

Isso é prático para valores opcionais, mas pode esconder um esquecimento. O padrão mais comum para um opcional é este:

```lua
local function cafe(tamanho)
  tamanho = tamanho or "médio"
  return "café " .. tamanho
end

print(cafe("grande"))
print(cafe())
```

```text
café grande
café médio
```

## return encerra

Depois do `return`, nada mais daquela função é executado:

```lua
local function dividir(a, b)
  if b == 0 then
    return nil
  end
  return a / b
end

print(dividir(10, 4))
print(dividir(10, 0))
```

```text
2.5
nil
```

O `return` precisa ser a **última** ordem do bloco. Uma função sem `return` não devolve nada, e quem tentar usar o resultado recebe `nil`.

## A ordem no arquivo

A Lua lê de cima para baixo. Uma função `local` só existe **depois** da linha em que foi criada:

```lua
preparar()

local function preparar()
  print("pronto")
end
```

```text
lua: main.lua:1: attempt to call a nil value (global 'preparar')
stack traceback:
    main.lua:1: in main chunk
    [C]: in ?
```

Por isso o arquivo Lua costuma ter as funções em cima e o programa principal embaixo. Quando duas funções chamam uma à outra, crie o nome antes:

```lua
local pong

local function ping(n)
  if n > 0 then print("ping") return pong(n - 1) end
end

function pong(n)
  if n > 0 then print("pong") return ping(n - 1) end
end

ping(3)
```

```text
ping
pong
ping
```

> [!sim] Uma função, uma tarefa
>
> Se o nome precisa de “e”, como `calcular_e_salvar`, provavelmente são duas funções. Nomes com verbo ajudam: `calcular_total`, `ler_arquivo`.

> [!atencao] Parênteses opcionais
>
> Quando o único argumento é um texto ou uma tabela escritos ali na hora, os parênteses podem sumir: `print "oi"` e `criar { cor = "azul" }`. Você verá isso em configurações do Neovim. É a mesma chamada de função.
