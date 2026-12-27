> [!definicao]
>
> Uma **string** é um texto: uma sequência de caracteres entre aspas. Na Lua ela é **imutável**: depois de criada, não muda. O que parece uma mudança é uma string nova.

> [!analogia] O colar de miçangas
>
> Cada miçanga é um caractere. O colar já vem **com nó**: não dá para trocar uma miçanga do meio. Quer outro colar? Monta-se um **novo**, copiando o que serve. O colar antigo continua igual.

```animacao
colar-de-micangas-lua
```

## Três jeitos de escrever

```lua
print("aspas duplas")
print('aspas simples')
print([[
texto longo,
em várias linhas]])
```

```text
aspas duplas
aspas simples
texto longo,
em várias linhas
```

Os dois primeiros são iguais. Escolha um e siga com ele. O terceiro, com **colchetes duplos**, aceita quebras de linha e ignora a barra invertida. A quebra logo depois do `[[` não conta.

## Aspas dentro de aspas

```lua
print("ela disse 'oi'")
print('ela disse "oi"')
print("ela disse \"oi\"")
```

```text
ela disse 'oi'
ela disse "oi"
ela disse "oi"
```

A barra invertida avisa: “o próximo sinal é especial”.

| Escreva | Vira |
| --- | --- |
| `\n` | Quebra de linha |
| `\t` | Tabulação |
| `\"` | Aspas |
| `\\` | Uma barra invertida |
| `\u{1F319}` | Um caractere pelo número Unicode, desde a 5.3 |

## Juntar e medir

```lua
local nome = "Lua"
local fase = "cheia"
local frase = nome .. " " .. fase

print(frase, #frase)
```

```text
Lua cheia    9
```

O `#` conta **bytes**, e não letras. Sem acento dá na mesma. Com acento, não: `#"maçã"` é 6. O motivo está em [textos com acento](/conceitos/utf8-em-lua).

## O colar não muda

```lua
local original = "lua"
local grito = original:upper()

print(original, grito)
```

```text
lua    LUA
```

O `upper` não mexeu em `original`. Ele devolveu um texto novo. Esquecer de guardar o resultado é um erro comum: `nome:upper()` sozinho numa linha não faz nada de útil.

## Montar um texto em pedaços

Cada `..` cria um colar novo, copiando tudo. Num laço longo, isso pesa. Guarde os pedaços e junte **uma vez**:

```lua
local partes = {}
for i = 1, 5 do
  partes[#partes + 1] = "item " .. i
end
print(table.concat(partes, ", "))
```

```text
item 1, item 2, item 3, item 4, item 5
```

> [!sim] Compare à vontade
>
> `==` entre strings olha o **conteúdo**, e é rápido. Você não precisa de uma função especial, como em outras linguagens.

> [!nao] Não junte nil
>
> `"Olá, " .. nome` dá erro se `nome` for `nil`: `attempt to concatenate a nil value`. Use `tostring(nome)` ou um padrão: `(nome or "visitante")`.

> [!atencao] Colchetes com sinal de igual
>
> E se o texto tiver `]]` dentro? Ponha sinais de igual entre os colchetes: `[==[ … ]==]`. A Lua só fecha quando achar a **mesma quantidade** de iguais. O comentário longo aceita o mesmo truque.
