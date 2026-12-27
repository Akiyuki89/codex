> [!definicao]
>
> O **tipo** diz que espécie de valor você tem na mão: um número, um texto, uma lista. A Lua tem **oito** tipos, e o tipo pertence ao **valor**. A variável é só a etiqueta.

> [!analogia] O pote de vidro
>
> Um pote transparente aceita **bala, botão ou parafuso**. O pote não muda. O que muda é o que está dentro, e basta olhar para saber. A variável é o pote. O `type` é olhar através do vidro.

```animacao
pote-de-vidro-lua
```

## Olhar dentro do pote

```lua
print(type("oi"))
print(type(42))
print(type(true))
print(type(nil))
print(type({}))
print(type(print))
```

```text
string
number
boolean
nil
table
function
```

## Os oito

| Tipo | O que é |
| --- | --- |
| `nil` | Nada. A ausência de valor |
| `boolean` | `true` ou `false` |
| `number` | Número, inteiro ou com casas decimais |
| `string` | Texto |
| `table` | A única coleção: lista, dicionário e objeto |
| `function` | Uma função, que também é um valor |
| `thread` | Uma [corrotina](/conceitos/corrotinas-em-lua) |
| `userdata` | Um dado que veio de C, como um arquivo aberto |

Os seis primeiros resolvem quase tudo. Os dois últimos aparecem mais à frente na trilha.

## O pote aceita qualquer coisa

```lua
local pote = 10
print(type(pote))

pote = "dez"
print(type(pote))
```

```text
number
string
```

Isso se chama **tipagem dinâmica**. Dá liberdade e cobra atenção: ninguém avisa se você guardar um texto onde esperava um número. O aviso só vem quando a conta falhar.

## Trocar de tipo

```lua
print(tonumber("42") + 1)
print(tonumber("quarenta"))
print(tostring(3.5) .. " kg")
```

```text
43
nil
3.5 kg
```

- `tonumber` transforma texto em número. Se não conseguir, devolve `nil`, **sem erro**.
- `tostring` transforma qualquer valor em texto.

Como o `tonumber` pode devolver `nil`, o jeito seguro é conferir antes de usar:

```lua
io.write("Sua idade: ")
local idade = tonumber(io.read())

if idade then
  print("No ano que vem: " .. idade + 1)
else
  print("Isso não é um número.")
end
```

```text
Sua idade: doze
Isso não é um número.
```

Neste teste, a pessoa digitou `doze`, por extenso.

> [!atencao] A conversão automática engana
>
> `"10" + 5` dá `15`: numa conta, a Lua converte o texto sozinha. Mas a comparação **não** converte: `"10" == 10` é `false`, e `"10" < 5` é erro. Não dependa da conversão automática. Escreva `tonumber` e deixe claro o que você quer.
