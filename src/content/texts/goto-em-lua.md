> [!definicao]
>
> `goto` salta para um **rótulo**, um ponto marcado no código como `::nome::`. Na Lua ele é usado principalmente para **pular o resto de uma volta** do laço.

> [!analogia] O jogo da amarelinha
>
> Você pula de casa em casa. Quando a pedrinha está numa casa, você **passa por cima dela** e cai na seguinte. Não sai do jogo, só ignora aquela casa. O `goto` é o pulo por cima.

```animacao
amarelinha-lua
```

## O continue da Lua

Muitas linguagens têm a palavra `continue`. A Lua não tem. O costume é marcar o fim do laço e pular para lá:

```lua
for casa = 1, 5 do
  if casa == 3 then goto continue end
  print("pisou na casa", casa)
  ::continue::
end
```

```text
pisou na casa    1
pisou na casa    2
pisou na casa    4
pisou na casa    5
```

`continue`, aqui, é só um **nome de rótulo**. Poderia ser `proxima`. Quem lê reconhece na hora.

## Sem goto também dá

Muitas vezes, inverter a pergunta é mais claro:

```lua
for casa = 1, 5 do
  if casa ~= 3 then
    print("pisou na casa", casa)
  end
end
```

```text
pisou na casa    1
pisou na casa    2
pisou na casa    4
pisou na casa    5
```

Use o `goto` quando houver **vários** motivos para pular, e os `if` começarem a ficar um dentro do outro.

## Sair de dois laços

O `break` só sai do laço mais próximo. Para largar os dois, `goto`:

```lua
local mapa = {
  { ".", ".", "." },
  { ".", "X", "." },
}

for y, linha in ipairs(mapa) do
  for x, casa in ipairs(linha) do
    if casa == "X" then
      print("tesouro em", x, y)
      goto achou
    end
  end
end
print("nada aqui")
::achou::
print("fim da busca")
```

```text
tesouro em    2    2
fim da busca
```

Uma alternativa boa é pôr a busca numa função e usar `return`, que sai de tudo.

## As regras do pulo

| Regra | Por quê |
| --- | --- |
| Não dá para pular **para dentro** de um bloco | O bloco não teria começado direito |
| Não dá para pular para dentro de outra função | Cada função é um mundo |
| Não dá para pular por cima de um `local` e cair onde ele é usado | A variável não teria sido criada |

A última regra aparece assim:

```lua
for i = 1, 2 do
  goto fim
  local x = i
  ::fim::
  print(x)
end
```

```text
lua: main.lua:5: <goto fim> at line 2 jumps into the scope of 'x'
```

O texto diz que o pulo entra no escopo do `local x`. Se o rótulo for a **última coisa** do bloco, a Lua permite, e é por isso que o `::continue::` colado no `end` sempre funciona.

> [!nao] Não use para montar o programa inteiro
>
> Pulos para todos os lados criam um código que ninguém consegue seguir. Fique nos dois usos daqui: pular uma volta e sair de laços aninhados.

> [!atencao] Na 5.1 não existe
>
> No Redis, `goto` é erro. No LuaJIT, usado pelo Neovim e pelo LÖVE, funciona. E a Luau, do Roblox, tem um `continue` de verdade.
