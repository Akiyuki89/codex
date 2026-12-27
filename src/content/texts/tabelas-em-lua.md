> [!definicao]
>
> Uma **tabela** (*table*) guarda pares de **chave** e **valor**. É a única estrutura de dados composta da Lua, e com ela se fazem listas, dicionários, objetos e módulos.

> [!analogia] O armário de gavetas
>
> Um armário só, com gavetas etiquetadas. Se as etiquetas são **1, 2, 3**, ele é uma fila de coisas. Se são **“meias”, “camisas”**, ele é uma organização por nome. O móvel é o mesmo. Você decide o que escrever nas etiquetas.

```animacao
armario-de-gavetas-lua
```

## O mesmo armário, dois usos

```lua
local cores = { "azul", "verde", "preto" }
local produto = { nome = "Caderno", preco = 20 }

print(cores[1])
print(produto.nome, produto.preco)
```

```text
azul
Caderno    20
```

- Em `cores`, você não escreveu as etiquetas. A Lua numerou sozinha, **começando em 1**.
- Em `produto`, as etiquetas são textos.

## Abrir uma gaveta

| Escreva | Quando |
| --- | --- |
| `t.nome` | A chave é um texto que serviria como nome de variável |
| `t["nome"]` | A mesma coisa, por extenso |
| `t["data de hoje"]` | A chave tem espaço ou sinais |
| `t[variavel]` | A chave está guardada numa variável |
| `t[1]` | A chave é um número |

A diferença entre ponto e colchete derruba muita gente:

```lua
local produto = { nome = "Caderno" }
local campo = "nome"

print(produto.campo)
print(produto[campo])
```

```text
nil
Caderno
```

`produto.campo` procura a etiqueta **“campo”**, ao pé da letra. `produto[campo]` olha o que está **dentro** da variável.

## Guardar, trocar e apagar

```lua
local produto = { nome = "Caderno", preco = 20 }

produto.preco = 18
produto.cor = "azul"
produto.nome = nil

print(produto.preco, produto.cor, produto.nome)
```

```text
18    azul    nil
```

Não existe um comando de apagar. Guardar `nil` numa chave **é** apagar.

## Misturar e aninhar

```lua
local turma = {
  professora = "Rosa",
  "Ana",
  "Bia",
  sala = { andar = 2, numero = 14 },
}

print(turma.professora, turma[1], turma.sala.numero)
```

```text
Rosa    Ana    14
```

A vírgula depois do último item é permitida, e facilita acrescentar linhas. Uma tabela pode guardar outras, em quantos níveis você quiser.

> [!nao] Não pule níveis no escuro
>
> `turma.quadra.numero` dá erro: `attempt to index a nil value (field 'quadra')`. Consultar uma gaveta que não existe devolve `nil`. Procurar **dentro** do `nil` é que quebra. Se o nível pode faltar, teste: `turma.quadra and turma.quadra.numero`.

> [!atencao] Quase tudo pode ser chave
>
> Número, texto, `true`, uma função e até outra tabela servem de chave. Só `nil` e o “não é número” (`0/0`) são proibidos. E cuidado: `t[1]` e `t["1"]` são gavetas **diferentes**.
