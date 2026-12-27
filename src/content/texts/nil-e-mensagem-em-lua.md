> [!definicao]
>
> Quando uma falha é **esperada**, a tradição da Lua é a função devolver `nil` e, como segundo valor, uma **mensagem** com o motivo. O programa não para. Quem chamou decide o que fazer.

> [!analogia] O garçom e o prato que acabou
>
> Você pede peixe. O garçom volta: “**não temos hoje, a entrega atrasou**”. Ele não derruba a bandeja nem fecha o restaurante. Ele traz o motivo, e **você** escolhe outro prato. Puxar o alarme de incêndio por falta de peixe seria um exagero.

```animacao
peixe-que-acabou-lua
```

## A biblioteca já faz assim

```lua
print(io.open("nao-existe.txt"))
print(tonumber("doze"))
```

```text
nil    nao-existe.txt: No such file or directory    2
nil
```

O `io.open` devolveu três valores: `nil`, o motivo e o código do sistema. O `tonumber` é mais seco e devolve só `nil`.

## A sua função também pode

```lua
local cardapio = { sopa = 18, massa = 32 }

local function pedir(prato)
  local preco = cardapio[prato]
  if not preco then
    return nil, "não temos " .. prato .. " hoje"
  end
  return preco
end

local preco, motivo = pedir("peixe")
if not preco then
  print("garçom:", motivo)
  preco = pedir("sopa")
end
print("conta:", preco)
```

```text
garçom:    não temos peixe hoje
conta:    18
```

## Repassar com contexto

Se a sua função não sabe resolver, repasse. Acrescente **o que ela estava tentando fazer**:

```lua
local function ler(caminho)
  local f, erro = io.open(caminho)
  if not f then return nil, erro end
  local texto = f:read("a")
  f:close()
  return texto
end

local function carregar_tema(nome)
  local texto, erro = ler(nome .. ".tema")
  if not texto then
    return nil, "tema '" .. nome .. "' não carregou: " .. erro
  end
  return texto
end

print(carregar_tema("escuro"))
```

```text
nil    tema 'escuro' não carregou: escuro.tema: No such file or directory
```

A mensagem final conta a história inteira: o que se queria e o que impediu.

## Qual dos dois caminhos?

| Situação | Faça |
| --- | --- |
| O arquivo pode não existir | `return nil, motivo` |
| A pessoa digitou algo errado | `return nil, motivo` |
| Faltou um argumento obrigatório | `error(motivo, 2)` |
| Chegou num ponto que deveria ser impossível | `error(motivo)` |

A pergunta que separa os dois: **quem usa a função consegue fazer algo a respeito, agora?** Se sim, devolva. Se não, lance.

E dá para trocar de um para o outro. `assert(f())` transforma `nil` em erro. `pcall(f)` transforma erro em valor.

> [!nao] Não esqueça de olhar
>
> `local f = io.open("x.txt")` seguido de `f:read()` funciona na sua máquina. No dia em que o arquivo faltar, aparece `attempt to index a nil value (local 'f')`, sem dizer qual arquivo. Confira, ou use `assert`.

> [!atencao] Quando false é resposta
>
> Se a função pode devolver `false` com sentido próprio, o teste `if not resultado` confunde resposta com falha. Compare com nil: `if resultado == nil then`. Ou devolva `true, valor` e `false, motivo`, como o `pcall`.
