> [!definicao]
>
> No Luau, você pode **anotar os tipos** das variáveis e dos parâmetros. Uma ferramenta lê o arquivo e aponta o que não combina, **antes** de o programa rodar.

> [!analogia] O brinquedo com encaixe marcado
>
> A peça vem com uma etiqueta: “aqui entra o **eixo azul**”. Se você pegar o vermelho, percebe **na mesa**, e não quando o carrinho desmontar na corrida. A etiqueta não muda a peça. Ela só avisa cedo.

```animacao
etiqueta-no-encaixe-lua
```

## Pôr as etiquetas

```lua loja.luau
--!strict
type Item = {
  nome: string,
  preco: number,
  cupom: string?,
}

local function total(itens: { Item }): number
  local soma = 0
  for _, item in itens do
    soma += item.preco
  end
  return soma
end

print(total({
  { nome = "espada", preco = 50 },
  { nome = "poção", preco = 8, cupom = "LUA10" },
}))
```

```bash
luau-analyze loja.luau && echo "tudo combina"
luau loja.luau
```

```text
tudo combina
58
```

| Anotação | Quer dizer |
| --- | --- |
| `nome: string` | É um texto |
| `cupom: string?` | Texto **ou** `nil` |
| `{ Item }` | Uma lista de `Item` |
| `{ [string]: number }` | Um dicionário de texto para número |
| `string \| number` | Um ou outro |
| `(number) -> string` | Uma função que recebe número e devolve texto |

## Ele acha o defeito

```lua defeito.luau
--!strict
type Item = { nome: string, cupom: string? }

local function etiqueta(item: Item): string
  return item.nome .. " " .. item.cupom:upper()
end

etiqueta({ nome = 42 })
print(etiqueta({ nome = "arco", cupom = "X" }))
```

```bash
luau-analyze defeito.luau
```

```text
./defeito.luau(5,30): TypeError: Value of type 'string?' could be nil
./defeito.luau(5,30): TypeError: Expected this to be 'string', but got 'string?'
./defeito.luau(8,19): TypeError: Expected this to be 'string', but got 'number'
```

Dois problemas, sem rodar nada. As duas primeiras linhas falam do mesmo: o `cupom` pode ser `nil`, e chamar `upper` nele quebraria no dia em que alguém comprasse sem cupom. E `nome` recebeu um número.

Para o primeiro, basta **perguntar**. Dentro do `if`, a ferramenta entende que ele existe:

```lua certo.luau
--!strict
type Item = { nome: string, cupom: string? }

local function etiqueta(item: Item): string
  if item.cupom then
    return item.nome .. " " .. item.cupom:upper()
  end
  return item.nome
end

print(etiqueta({ nome = "arco", cupom = "lua10" }))
print(etiqueta({ nome = "arco" }))
```

```bash
luau-analyze certo.luau
luau certo.luau
```

```text
arco LUA10
arco
```

## Os três modos

| Primeira linha | Conferência |
| --- | --- |
| `--!nocheck` | Nenhuma |
| `--!nonstrict` | Só o que é claramente errado |
| `--!strict` | Tudo, e pede tipos quando não consegue deduzir |

Ela **deduz** muita coisa: em `local n = 10`, não é preciso escrever `: number`. Anote os parâmetros das funções e deixe o resto por conta dela.

## Tipos genéricos

Quando a função serve a qualquer tipo, dê um nome a ele:

```lua primeiro.luau
--!strict
local function primeiro<T>(lista: { T }): T?
  return lista[1]
end

print(primeiro({ "uva", "caju" }), primeiro({} :: { number }))
```

```bash
luau-analyze primeiro.luau
luau primeiro.luau
```

```text
uva    nil
```

O `T` quer dizer “entra lista de alguma coisa, sai essa mesma coisa, ou `nil`”. O `::` diz de que tipo é um valor quando a ferramenta não tem como saber.

> [!sim] Comece pelos módulos
>
> Ponha `--!strict` e `export type` nos arquivos que muitos usam. O aviso aparece em todo lugar que os chamar errado.

> [!nao] O tipo não confere na execução
>
> Dados que vêm da rede ou do jogador **podem não ser** o que a anotação diz. Ali, teste com `type(x) == "number"` de verdade.

> [!atencao] Na Lua comum não funciona
>
> `nome: string` é erro de sintaxe na 5.4 e na 5.5. Fora do Luau, os tipos vão em **comentários**, lidos pelo editor. Veja [anotações de tipo em Lua](/conceitos/anotacoes-de-tipo-em-lua).
