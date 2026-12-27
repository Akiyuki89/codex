> [!definicao]
>
> `assert` recebe um valor e uma mensagem. Se o valor for **falso** (`false` ou `nil`), ela gera um erro com a mensagem. Se for **verdadeiro**, devolve o valor e segue.

> [!analogia] A pulseira na entrada
>
> O segurança da festa olha o pulso. **Com** pulseira, você passa e continua com ela no braço. **Sem**, ele para você ali e diz o motivo. Ele não conserta nada e não muda nada: só confere.

```animacao
pulseira-na-entrada-lua
```

## Conferir e seguir

```lua
local function dividir(a, b)
  assert(b ~= 0, "não dá para dividir por zero")
  return a / b
end

print(dividir(10, 4))
print(dividir(10, 0))
```

```text
2.5
lua: main.lua:2: não dá para dividir por zero
…
```

A linha acusada é a 2, onde está o `assert`, e não a de quem dividiu por zero. O rastro, logo abaixo da mensagem, conta quem chamou.

Sem mensagem, o recado é genérico: `assertion failed!`. Escreva sempre uma.

## O par perfeito com io.open

`io.open` devolve o arquivo ou, na falha, `nil` e o motivo. O `assert` transforma isso em erro numa linha:

```lua
local arquivo = assert(io.open("lista.txt"))
print("abriu")
```

```text
lua: main.lua:1: lista.txt: No such file or directory
…
```

Se der certo, o `assert` **devolve o próprio arquivo**, e ele cai na variável. Se der errado, o segundo valor vira a mensagem. Funciona com qualquer função que siga a tradição do [nil e mensagem](/conceitos/nil-e-mensagem-em-lua).

## Devolve tudo

```lua
print(assert(10, "sem uso", "extra"))
```

```text
10    sem uso    extra
```

É por isso que dá para embrulhar uma chamada sem perder os resultados.

## Conferir argumentos

```lua
local function criar_usuario(nome, idade)
  assert(type(nome) == "string", "nome deve ser texto")
  assert(math.type(idade) == "integer", "idade deve ser inteiro")
  return { nome = nome, idade = idade }
end

print(criar_usuario("Ana", 9).nome)
print(pcall(criar_usuario, "Ana", "nove"))
```

```text
Ana
false    main.lua:3: idade deve ser inteiro
```

| Use | Quando |
| --- | --- |
| `assert(cond, "texto")` | Uma conferência curta |
| `error("texto", 2)` | Você quer apontar para quem chamou |
| `return nil, "texto"` | A falha é normal e quem chamou decide |

> [!nao] Não monte mensagens caras
>
> Em `assert(x, "falhou: " .. descrever(tudo))`, o texto é montado **sempre**, mesmo quando `x` é verdadeiro. Num laço apertado, isso pesa. Ali, prefira `if not x then error(...) end`.

> [!atencao] Zero passa
>
> `assert(0)` não falha, porque zero [conta como verdadeiro](/conceitos/verdade-e-nil-em-lua). Escreva a comparação que você quer: `assert(n > 0, "n deve ser positivo")`.
