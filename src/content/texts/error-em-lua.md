> [!definicao]
>
> `error` **interrompe** a execução e avisa que algo deu errado. O erro sobe, de função em função, até alguém o segurar. Se ninguém segurar, o programa termina.

> [!analogia] O freio de emergência do trem
>
> O passageiro vê fumaça e puxa a **alavanca**. O trem para na hora, com todo mundo dentro. Ninguém puxa porque o café acabou. A alavanca é para quando **seguir é pior que parar**.

```animacao
freio-de-emergencia-lua
```

## Puxar a alavanca

```lua
local function raiz(n)
  if n < 0 then
    error("não existe raiz real de número negativo")
  end
  return n ^ 0.5
end

print(raiz(16))
print(raiz(-4))
print("esta linha não aparece")
```

```text
4.0
lua: main.lua:3: não existe raiz real de número negativo
stack traceback:
…
```

A Lua acrescentou `main.lua:3:` à frente do seu texto. É a linha onde está o `error`.

## Apontar para o culpado

A linha 3 não tem defeito nenhum. Quem errou foi quem chamou, na linha 9. O **nível 2** aponta para lá:

```lua
local function raiz(n)
  if n < 0 then
    error("não existe raiz real de número negativo", 2)
  end
  return n ^ 0.5
end

print(raiz(16))
print(raiz(-4))
```

```text
4.0
lua: main.lua:9: não existe raiz real de número negativo
…
```

| Nível | A mensagem aponta para |
| --- | --- |
| 1, o padrão | A linha do `error` |
| 2 | A linha de quem chamou a função |
| 0 | Lugar nenhum: o texto sai puro |

Em funções que outras pessoas vão usar, o nível 2 poupa muita procura.

## Erro com dados

O erro não precisa ser texto. Uma tabela leva informação que o programa consegue ler:

```lua
local function buscar(id)
  error({ codigo = 404, motivo = "produto " .. id .. " não existe" })
end

local ok, erro = pcall(buscar, 7)
print(ok, erro.codigo, erro.motivo)
```

```text
false    404    produto 7 não existe
```

O [pcall](/conceitos/pcall-em-lua) segurou o erro e entregou a mesma tabela. Assim dá para decidir por `erro.codigo`, sem procurar palavras dentro de uma frase.

Só que, com tabela, a Lua **não** põe arquivo e linha. E, se ninguém segurar, aparece um recado pobre:

```lua
error({ codigo = 404 })
```

```text
lua: (error object is a table value)
…
```

Um `__tostring` na metatabela do erro resolve: o texto dele é mostrado no lugar.

> [!sim] Puxe a alavanca quando
>
> O **programador** errou: passou um texto onde era número, esqueceu um campo obrigatório, chamou na ordem errada. Continuar só espalharia o problema.

> [!nao] Não puxe quando
>
> A falha faz parte da vida: o arquivo não existe, a pessoa digitou errado, a rede caiu. Para isso, devolva [nil e uma mensagem](/conceitos/nil-e-mensagem-em-lua).

> [!atencao] Escreva o que se esperava e o que veio
>
> “valor inválido” não ajuda. `"idade deve ser número, veio " .. type(idade)` já conta metade do conserto.
