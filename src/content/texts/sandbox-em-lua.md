> [!definicao]
>
> ***Sandbox*** é um **cercado**: o script roda, mas só alcança o que você colocou lá dentro. Serve para mods de jogos, fórmulas de usuários e configurações.

> [!analogia] O parquinho com cerca
>
> As crianças brincam à vontade no escorregador e na areia. Não há saída para a **rua**, e não há **tesoura** na caixa de brinquedos. Você não ficou listando tudo o que é perigoso no mundo. Você escolheu o que **entra**.

```animacao
parquinho-com-cerca-lua
```

## O cercado

O [load](/conceitos/load-em-lua) aceita um ambiente. Ele começa vazio, e você decide:

```lua cercado.lua
local function ambiente_seguro()
  return {
    print = print, ipairs = ipairs, pairs = pairs,
    tonumber = tonumber, tostring = tostring, type = type,
    math = { floor = math.floor, max = math.max, min = math.min },
    string = { format = string.format, upper = string.upper },
    table = { insert = table.insert, concat = table.concat },
  }
end

local function rodar(codigo)
  local f, erro = load(codigo, "=script", "t", ambiente_seguro())
  if not f then return nil, erro end
  return pcall(f)
end

rodar('print(math.max(3, 9))')
print(rodar('os.execute("rm -rf pasta")'))
print(rodar('return io.open("senhas.txt")'))
```

```text
9
false    script:1: attempt to index a nil value (global 'os')
false    script:1: attempt to index a nil value (global 'io')
```

Três cuidados já estão aí:

| Cuidado | Por quê |
| --- | --- |
| Uma tabela **nova** a cada script | Um não vê nem estraga o que o outro deixou |
| Cópias de `math`, `string` e `table` | Se fosse a original, o script poderia trocar `math.max` para o programa todo |
| Modo `"t"` | [Bytecode](/conceitos/bytecode-em-lua) montado à mão pode derrubar a Lua |

## O que não deixar entrar

| Fora | Porque permite |
| --- | --- |
| `os`, `io` | Comandos, arquivos, encerrar o programa |
| `require`, `package`, `dofile`, `loadfile` | Carregar outros arquivos |
| `load` | Criar código com outro ambiente |
| `debug` | Espiar e trocar qualquer variável |
| `getmetatable`, `setmetatable` | Chegar à metatabela dos textos |
| `rawget`, `rawset` | Furar as suas [proteções](/conceitos/tabelas-somente-leitura-em-lua) |
| `collectgarbage` | Mexer na memória do programa |
| `pcall` | Engolir o erro que interrompe o script, visto logo abaixo |

## O laço sem fim

O cercado não impede `while true do end`. Quem impede é um [hook](/conceitos/debug-em-lua) que conta instruções:

```lua
local function com_limite(f, instrucoes)
  local co = coroutine.create(f)
  debug.sethook(co, function() error("tempo esgotado", 0) end, "", instrucoes)
  return coroutine.resume(co)
end

local preso = load("while true do end", "=script", "t", {})
print(com_limite(preso, 1000000))
```

```text
false    tempo esgotado
```

O limite conta **instruções da Lua**. Uma única função em C demorada não é interrompida. Por isso, cuidado com o que você libera:

```lua
print(#("x"):rep(1000000))
```

```text
1000000
```

Uma linha, e um milhão de letras. Com mais zeros, a memória acaba. E há uma pegadinha: mesmo sem `string` no ambiente, `("x"):rep(...)` funciona, porque os métodos vêm da **metatabela dos textos**, que é uma só. Se isso importa, retire `string.rep` do programa ou limite a memória.

## Memória

De dentro da Lua não há um limite confiável. Quem embute em C pode dar ao estado um **alocador** que recusa passar de certo tamanho. Um estado separado para cada script também evita que um acesse o que é do outro.

> [!sim] A medida do cercado
>
> Para a configuração escrita pela sua própria equipe, o ambiente limitado basta. Para mods baixados da internet, acrescente os limites de tempo e memória, num **estado separado**.

> [!nao] Não trate como cofre
>
> Para código realmente hostil, como o de um site aberto a qualquer um, rode num **processo à parte**, com permissões mínimas e um limite dado pelo sistema. O cercado da linguagem é a primeira cerca, e não a única.

> [!atencao] Roblox e Redis fazem isso
>
> Os dois retiram funções da Lua que oferecem. Quando algo “não existe” dentro deles, quase sempre é a cerca. O manual de cada um diz o que ficou de fora.
