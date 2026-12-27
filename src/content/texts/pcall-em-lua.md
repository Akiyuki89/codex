> [!definicao]
>
> `pcall` (*protected call*) chama uma função **com proteção**. Se ela falhar, o erro não derruba o programa: ele vira um valor que você pode examinar.

> [!analogia] A rede do trapezista
>
> O trapezista tenta o salto. Se acerta, segue o show. Se erra, **cai na rede**, levanta e o circo continua. Sem a rede, a primeira queda acabaria com o espetáculo. O `pcall` é a rede debaixo de **um** salto.

```animacao
rede-do-trapezista-lua
```

## Com rede

```lua
local function saltar(altura)
  if altura > 10 then error("alto demais") end
  return "salto de " .. altura .. " metros"
end

print(pcall(saltar, 5))
print(pcall(saltar, 50))
print("o show continua")
```

```text
true    salto de 5 metros
false    main.lua:2: alto demais
o show continua
```

O primeiro valor diz se deu certo:

| Primeiro valor | Depois dele vem |
| --- | --- |
| `true` | Tudo o que a função devolveu |
| `false` | O erro |

## O uso de todo dia

```lua
local function ler_config()
  error("arquivo corrompido")
end

local ok, resultado = pcall(ler_config)
if ok then
  print("configuração carregada")
else
  print("usando o padrão. Motivo: " .. resultado)
end
```

```text
usando o padrão. Motivo: main.lua:2: arquivo corrompido
```

## No lugar do try e catch

Para proteger **várias linhas**, embrulhe numa função sem nome:

```lua
local ok, erro = pcall(function()
  local pedido = { cliente = nil }
  print("preparando")
  print(pedido.cliente.nome)
  print("nunca chega aqui")
end)

print(ok)
print(erro)
```

```text
preparando
false
main.lua:4: attempt to index a nil value (field 'cliente')
```

O que rodou antes do erro **já aconteceu**. O `pcall` não desfaz nada, só impede a queda.

## Entregar a função, e não o resultado

O tropeço clássico são os parênteses:

```lua
local function saltar() error("caiu") end

print(pcall(saltar()))
```

```text
lua: main.lua:1: caiu
…
```

Aqui o `saltar()` foi executado **antes**, fora da rede. O certo é `pcall(saltar)`, com o nome apenas.

> [!nao] Não esconda a queda
>
> `pcall(f)` sozinho numa linha engole o erro, e ninguém fica sabendo. Meses depois, algo não funciona e não há pista. Se for ignorar, pelo menos registre a mensagem.

> [!sim] Onde pôr a rede
>
> Nas **bordas**: ao rodar o código de um plugin, ao atender um pedido do servidor, ao executar uma tarefa da fila. Um plugin quebrado não deve levar o editor junto. No miolo do programa, deixe o erro subir.

> [!atencao] Só o texto ou o caminho todo?
>
> O `pcall` entrega a mensagem, mas não **por onde** o programa passou. Quando ele volta, essa trilha já se perdeu. Para guardá-la, use o [xpcall](/conceitos/xpcall-em-lua).
