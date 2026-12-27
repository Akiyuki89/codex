> [!definicao]
>
> Uma mensagem de erro é um **bilhete** com três partes: **onde** (arquivo e linha), **o quê** (a operação que falhou) e **com quem** (o nome da variável, quando a Lua sabe).

> [!analogia] O bilhete do vizinho
>
> “Apartamento 12: a **torneira da pia** está pingando.” O bilhete diz onde pinga. A causa pode ser um cano no andar de cima. Você começa pelo lugar indicado e segue a água **para trás**.

```animacao
torneira-que-pinga-lua
```

## O campeão: index

```lua
local usuario = { nome = "Ana" }
print(usuario.endereco.rua)
```

```text
lua: main.lua:2: attempt to index a nil value (field 'endereco')
…
```

*Index* é procurar um campo. A Lua achou `usuario`, mas `endereco` é `nil`, e não dá para procurar `rua` dentro de nada. O nome entre parênteses é o **vazio**, e não o que faltou dentro dele.

## A tabela de tradução

| Mensagem | Quer dizer | Procure |
| --- | --- | --- |
| `attempt to index a nil value` | Usou `.` ou `[ ]` em algo que é `nil` | De onde deveria ter vindo o valor |
| `attempt to call a nil value` | Chamou uma função que não existe | Nome errado, `require` faltando, `.` no lugar de `:` |
| `attempt to perform arithmetic on` | Conta com algo que não é número | Um `tonumber` que devolveu `nil` |
| `attempt to concatenate` | `..` com `nil` ou tabela | Um valor opcional não tratado |
| `attempt to compare` | `<` ou `>` entre tipos diferentes | Texto que deveria ser número |
| `bad argument #1 to 'x'` | O primeiro argumento está errado | A chamada da função `x` |
| `module 'x' not found` | O [require](/conceitos/require-em-lua) não achou | A pasta de onde você rodou |
| `stack overflow` | Função que se chama sem parar | O caso base da [recursão](/conceitos/recursao-em-lua) |

## Quem é o culpado: o nome ajuda

A palavra antes do nome diz **que espécie** de coisa era:

```lua
local t = {}
print(pcall(function() return totl.x end))
print(pcall(function() return t.itens.x end))
print(pcall(function() t:somar() end))
```

```text
false    main.lua:2: attempt to index a nil value (global 'totl')
false    main.lua:3: attempt to index a nil value (field 'itens')
false    main.lua:4: attempt to call a nil value (method 'somar')
```

- `global 'totl'`: quase sempre é erro de digitação ou `local` esquecido.
- `field 'itens'`: o campo não foi preenchido.
- `method 'somar'`: a [classe](/conceitos/classes-em-lua) não tem esse método, ou falta o `__index`.

## Erros antes de rodar

Nos erros de sintaxe, **nada** é executado:

```bash
echo 'x = = 3' | lua -
echo 'if x then print(1)' | lua -
echo 'print("oi)' | lua -
```

```text
lua: stdin:1: unexpected symbol near '='
lua: stdin:2: 'end' expected (to close 'if' at line 1) near <eof>
lua: stdin:1: unfinished string near '"oi)'
```

| Mensagem | Costuma ser |
| --- | --- |
| `unexpected symbol near` | Um sinal a mais, ou recurso de outra [versão](/conceitos/versoes-da-lua) |
| `'end' expected … near <eof>` | Faltou um `end` em algum lugar **acima** |
| `unfinished string` | Aspas que não fecharam |

`<eof>` é o fim do arquivo. A linha acusada é a última, mas o `end` que falta está antes. Olhe o `at line` da mensagem: ele diz qual bloco ficou aberto.

> [!sim] O roteiro
>
> Leia a linha acusada. Descubra **qual** valor é `nil`. Suba até onde ele deveria ter sido preenchido. Um `print` ali responde o resto.

> [!nao] Não tampe com um if
>
> `if endereco then` faz o erro sumir, e o defeito continua: o endereço deveria existir? Se sim, conserte a origem. Se não, o `if` está certo.

> [!atencao] As palavras mudam entre versões
>
> A 5.4 e a 5.5 dizem `attempt to call a nil value (global 'x')`. A 5.1 e o LuaJIT dizem `attempt to call global 'x' (a nil value)`. É o mesmo erro. Ao pesquisar na internet, procure pelo miolo da frase.
