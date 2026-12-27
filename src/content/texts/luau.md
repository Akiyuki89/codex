> [!definicao]
>
> **Luau** é uma linguagem **derivada da Lua 5.1**, criada pela Roblox e aberta para todos. Quase todo código 5.1 roda nela. Ela acrescenta atalhos, [tipos](/conceitos/tipos-no-luau) e um executor rápido.

> [!analogia] O português de cada lado do mar
>
> Quem fala português no Brasil entende um livro de Portugal. A base é a mesma. Mas lá se pega o **autocarro**, e aqui, o **ônibus**. Lua e Luau são assim: você lê as duas, e cada uma tem palavras que a outra não conhece.

```animacao
dois-lados-do-mar-lua
```

## Palavras novas

Este arquivo **não** roda na Lua comum:

```lua novidades.luau
local pontos = 10
pontos += 5

for _, n in { 1, 2, 3, 4 } do
  if n % 2 == 0 then continue end
  pontos += n
end

local situacao = if pontos > 15 then "ótimo" else "bom"
print(`Você fez {pontos} pontos: {situacao}`)
```

```text
Você fez 19 pontos: ótimo
```

| Em Luau | Na Lua |
| --- | --- |
| `x += 1` | `x = x + 1` |
| `continue` | [`goto continue`](/conceitos/goto-em-lua) |
| `` `Olá, {nome}` `` | `"Olá, " .. nome` |
| `if a then b else c`, como valor | [`a and b or c`](/conceitos/verdade-e-nil-em-lua) |
| `for _, v in lista do` | `for _, v in ipairs(lista) do` |

O texto entre crases aceita qualquer conta dentro das chaves. E o `if` como valor não tem a armadilha do `and` e `or` com `false`.

## Funções a mais

```lua extras.luau
local frutas = { "uva", "caju", "pera" }

print(table.find(frutas, "caju"))
print(table.concat(string.split("a,b,c", ","), " "))
print(math.clamp(130, 0, 100), math.round(2.5))

local fixa = table.freeze({ vidas = 3 })
print(pcall(function() fixa.vidas = 9 end))
```

```text
2
a b c
100    3
false    ./extras.luau:8: attempt to modify a readonly table
```

`split`, `find`, `clamp`, `round` e `freeze` são coisas que na Lua você escreve à mão.

## O que falta

Não há `goto`, nem `<const>` e `<close>`, nem a biblioteca `io`. O `os` tem só data e relógio. O `load` também não existe, e o `loadstring` vem desligado no Roblox: dentro do jogo, ninguém deve criar código na hora.

A divisão inteira `//` existe, e todo número é decimal por dentro, como na 5.1.

## Dentro do Roblox

O motor tem duas metades, e saber onde o código roda é metade do trabalho:

| Tipo | Roda em | Exemplo |
| --- | --- | --- |
| `Script` | Servidor | Dar moedas, salvar progresso |
| `LocalScript` | Aparelho do jogador | Botões, câmera, teclado |
| `ModuleScript` | Onde for carregado com `require` | Funções compartilhadas |

Um script típico pega um serviço e reage a um **evento**:

```lua Script.server.luau
local Players = game:GetService("Players")

Players.PlayerAdded:Connect(function(jogador)
  print(jogador.Name .. " entrou")
  task.wait(2)
  print("bem-vindo!")
end)
```

`game`, `Players` e `task` são do Roblox, e não da linguagem. O `task.wait` pausa só esta função, com uma [corrotina](/conceitos/agendador-em-lua) por baixo.

> [!sim] Experimente fora do Roblox
>
> O projeto publica um executável `luau` para o terminal. Foi com ele que os exemplos desta página rodaram. É ótimo para treinar a linguagem sem abrir o Studio.

> [!nao] Nunca confie no aparelho do jogador
>
> Um `LocalScript` pode ser alterado por quem está jogando. Se ele disser “ganhei mil moedas”, o servidor precisa **conferir**. Regras que valem algo ficam no servidor.

> [!atencao] Código velho na internet
>
> Muitos tutoriais usam `wait()`, `spawn()` e `delay()`. As versões atuais são `task.wait()`, `task.spawn()` e `task.delay()`, mais precisas. A documentação oficial fica em create.roblox.com/docs, e a da linguagem, em luau.org.
