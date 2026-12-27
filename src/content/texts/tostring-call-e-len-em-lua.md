> [!definicao]
>
> Estes metamétodos cuidam da **aparência** de um objeto: como ele vira texto (`__tostring`), o que ocorre quando alguém o **chama** (`__call`) e quanto ele **mede** (`__len`).

> [!analogia] O crachá do funcionário
>
> Sem crachá, a portaria anota “pessoa número 0x5581”. Com crachá, lê “**Ana, contabilidade**”. A pessoa é a mesma. O crachá só diz como ela quer ser apresentada. O `__tostring` é o crachá.

```animacao
cracha-do-funcionario-lua
```

## Sem crachá e com crachá

```lua
local ana = { nome = "Ana", setor = "contabilidade" }
print(ana)
```

```text
table: 0x61dde2477600
```

Isso é o **endereço** da tabela na memória. Muda a cada execução e não ajuda ninguém. Agora com `__tostring`:

```lua
local mt = {
  __tostring = function(f)
    return f.nome .. " (" .. f.setor .. ")"
  end,
}

local ana = setmetatable({ nome = "Ana", setor = "contabilidade" }, mt)
print(ana)
print("Quem chegou: " .. tostring(ana))
```

```text
Ana (contabilidade)
Quem chegou: Ana (contabilidade)
```

O `print` chama o `tostring` por você. O `..` **não** chama: com ele, escreva `tostring(ana)`. A função precisa devolver um texto, senão a Lua reclama com `'__tostring' must return a string`.

Vale a pena fazer isso cedo em todo objeto seu. Na hora de procurar um defeito, `print(objeto)` passa a dizer alguma coisa.

## Chamar a tabela

`__call` recebe a própria tabela e depois os argumentos:

```lua
local contador = setmetatable({ total = 0 }, {
  __call = function(self, quanto)
    self.total = self.total + (quanto or 1)
    return self.total
  end,
})

contador()
contador(5)
print(contador.total)
```

```text
6
```

Parece função e guarda dados à vista. Uma [closure](/conceitos/closures-em-lua) faz algo parecido, com os dados escondidos.

O uso mais comum é deixar uma [classe](/conceitos/classes-em-lua) ser criada com `Conta(100)` em vez de `Conta.nova(100)`.

## Medir

```lua
local baralho = setmetatable({ cartas = { "ás", "rei", "dama" } }, {
  __len = function(self) return #self.cartas end,
})

print(#baralho)
```

```text
3
```

Útil quando o objeto **guarda** a lista por dentro, e não é a lista. Na 5.1, o `__len` não funciona com tabelas.

| Metamétodo | Acionado por |
| --- | --- |
| `__tostring` | `print(x)`, `tostring(x)`, `%s` no format |
| `__name` | O nome do tipo em mensagens, quando não há `__tostring` |
| `__call` | `x(...)` |
| `__len` | `#x` |
| `__pairs` | `for k, v in pairs(x)` |

> [!sim] Capriche no __tostring
>
> Mostre o **tipo** e o que identifica o objeto: `Conta(Ana, saldo 150)`. Curto, numa linha.

> [!atencao] O tamanho verdadeiro
>
> Se você definiu `__len` e precisa do tamanho original, use `rawlen(x)`. Ele ignora o metamétodo, assim como `rawequal(a, b)` ignora o `__eq`.
