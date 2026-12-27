> [!definicao]
>
> `table.sort` coloca os itens de uma lista **em ordem**, dentro da própria lista. Você pode entregar uma função que decide **quem vem antes**.

> [!analogia] A foto da turma
>
> O fotógrafo não mede ninguém. Ele olha para **dois alunos por vez** e pergunta: “você é mais baixo que ele? Então fica antes”. Repetindo a pergunta com pares diferentes, a fila inteira se acerta. A função de comparação é a pergunta.

```animacao
foto-da-turma-lua
```

## O básico

```lua
local numeros = { 30, 4, 100, 8 }
table.sort(numeros)
print(table.concat(numeros, " "))

local nomes = { "Caio", "Ana", "Bia" }
table.sort(nomes)
print(table.concat(nomes, " "))
```

```text
4 8 30 100
Ana Bia Caio
```

O `sort` **não devolve** a lista. `local x = table.sort(t)` deixa `x` como `nil`. É um tropeço frequente.

## Escolher a pergunta

```lua
local numeros = { 30, 4, 100, 8 }
table.sort(numeros, function(a, b) return a > b end)
print(table.concat(numeros, " "))
```

```text
100 30 8 4
```

Leia: “`a` vem antes de `b` quando `a` é maior”. Do maior para o menor.

## Ordenar por um campo

```lua
local alunos = {
  { nome = "Caio", nota = 7 },
  { nome = "Ana", nota = 9 },
  { nome = "Bia", nota = 7 },
}

table.sort(alunos, function(a, b)
  if a.nota ~= b.nota then
    return a.nota > b.nota
  end
  return a.nome < b.nome
end)

for _, aluno in ipairs(alunos) do
  print(aluno.nota, aluno.nome)
end
```

```text
9    Ana
7    Bia
7    Caio
```

Primeiro a nota, da maior para a menor. No **empate**, o nome decide. Sempre defina o desempate: o `sort` da Lua não promete manter a ordem original entre itens iguais.

## A regra que não pode ser quebrada

Para itens **iguais**, a resposta tem de ser `false`. Quem escreve `<=` no lugar de `<` diz “ele vem antes” para os dois lados, e o algoritmo se perde:

```lua
local t = {}
for i = 1, 100 do t[i] = 7 end

table.sort(t, function(a, b) return a <= b end)
```

```text
lua: main.lua:4: invalid order function for sorting
…
```

O pior é que com listas pequenas pode não dar erro nenhum, e estourar só em produção.

| Certo | Errado |
| --- | --- |
| `a < b` | `a <= b` |
| `a.nota > b.nota` | `a.nota >= b.nota` |

## Dicionário não se ordena

Chaves com nome não têm posição. Junte as chaves numa lista e ordene a lista, como em [percorrer tabelas](/conceitos/percorrer-tabelas-em-lua).

> [!nao] Não misture tipos
>
> Uma lista com `10` e `"9"` faz o sort parar com `attempt to compare`. E uma lista só de textos numéricos ordena como texto: `"100"` vem antes de `"9"`. Converta antes, com `tonumber`.

> [!atencao] Acentos e maiúsculas
>
> A comparação padrão olha os bytes, a não ser que o programa troque a configuração regional. Nela, `"Z"` vem antes de `"a"`, e `"Ágata"` vai parar depois de `"Zeca"`. Para ignorar maiúsculas, compare `a:lower() < b:lower()`. Para acentos, compare versões sem acento, feitas por você com [gsub](/conceitos/gsub-em-lua).
