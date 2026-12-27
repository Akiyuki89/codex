> [!definicao]
>
> `global` é uma declaração da **Lua 5.5** que diz quais nomes **globais** o arquivo usa. A partir dela, um nome não declarado deixa de ser `nil` silencioso e vira **erro**.

> [!analogia] A lista de convidados
>
> Numa festa sem lista, qualquer um entra, e ninguém percebe o intruso. Com **lista na porta**, quem não está nela é barrado na hora. O nome digitado errado é o intruso. `global` põe a lista na porta.

```animacao
lista-na-porta-lua
```

## O intruso, sem lista

```lua
local contador = 0

contadro = contador + 1 -- nome trocado
print(contador)
```

```text
0
```

O programa rodou e respondeu errado. A linha 3 criou uma global nova, `contadro`, e ninguém avisou. Achar isso num arquivo de mil linhas dói.

## A linha que resolve

Ponha isto no topo do arquivo:

```lua
global <const> *

local contador = 0

contadro = contador + 1
print(contador)
```

```text
lua: main.lua:5: attempt to assign to const variable 'contadro'
```

O erro aponta o nome e a linha, **antes de rodar**. A primeira linha quer dizer: “todos os nomes globais, `*`, podem ser **lidos**, mas nenhum pode ser **criado ou trocado** aqui”. Por isso `print` continua funcionando.

## A lista completa

Se preferir, declare um por um:

```lua
global print, pontos

pontos = 10
print(pontos)
```

```text
10
```

Agora só existem `print` e `pontos`. Usar `math` neste arquivo seria erro, porque ele não está na lista.

| Escreva no topo | Efeito |
| --- | --- |
| Nada | Como sempre foi: qualquer nome é aceito |
| `global <const> *` | Lê qualquer global, não cria nenhuma |
| `global a, b` | Só `a` e `b` existem |
| `global none` | Declara só um nome qualquer, `none`. Na prática, barra todos os outros |

## Vale por bloco

A lista também obedece ao [escopo](/conceitos/variaveis-em-lua). Dentro de um `do … end`, ela some no `end`:

```lua
do
  global print
  print("com lista")
end
sobra = 1
print("sem lista", sobra)
```

```text
com lista
sem lista    1
```

> [!sim] Um bom começo de arquivo na 5.5
>
> `global <const> *` na primeira linha. Se o arquivo precisar mesmo criar uma global, escreva `global nome` logo abaixo, e a intenção fica visível.

> [!nao] Não use se o código precisa rodar em outra versão
>
> Na 5.4, na 5.1 e no LuaJIT, essa linha é erro de sintaxe. Em projetos assim, quem faz o papel do porteiro é o [luacheck](/conceitos/luacheck-em-lua).

> [!atencao] O porteiro olha o texto, não a execução
>
> A verificação acontece enquanto a Lua **lê** o arquivo. Uma função chamada de outro arquivo ainda pode criar globais à vontade. E, se você declarar com valor, `global x = 1`, e o `x` já existir com algum valor, a Lua dá erro ao executar: ela imagina que dois arquivos escolheram o mesmo nome.
