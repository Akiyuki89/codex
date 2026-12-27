> [!definicao]
>
> `math.random` devolve números que **parecem** sorteados. Eles vêm de uma conta que parte de um número inicial, a **semente**. Mesma semente, mesma sequência.

> [!analogia] O baralho novo
>
> Dois baralhos saídos da fábrica têm as cartas **na mesma ordem**. Se duas pessoas embaralharem com exatamente os mesmos movimentos, terminam com a mesma ordem. Os movimentos são a semente. Para surpreender, alguém precisa embaralhar **de outro jeito** a cada vez.

```animacao
baralho-novo-lua
```

## As três formas

| Chamada | Sorteia |
| --- | --- |
| `math.random(6)` | Um inteiro de 1 a 6 |
| `math.random(10, 20)` | Um inteiro de 10 a 20 |
| `math.random()` | Um decimal de 0 até quase 1 |

```lua
print(math.random(6), math.random(10, 20), math.random())
```

```text um resultado possível
3    17    0.31412926150711518
```

Rode de novo, e os números mudam.

## Escolher um item

```lua
local premios = { "bola", "livro", "pipa" }
print(premios[math.random(#premios)])
```

```text um resultado possível
pipa
```

Como as listas começam em 1, `math.random(#lista)` já cai sempre numa posição válida.

## Embaralhar

Percorra do fim para o começo e troque cada item com um **sorteado entre os que sobraram**:

```lua
local function embaralhar(t)
  for i = #t, 2, -1 do
    local j = math.random(i)
    t[i], t[j] = t[j], t[i]
  end
  return t
end

print(table.concat(embaralhar({ 1, 2, 3, 4, 5 }), " "))
```

```text um resultado possível
5 2 1 3 4
```

Esse método se chama **Fisher-Yates** e dá a mesma chance a todas as ordens. Usar `table.sort` com uma comparação sorteada parece esperto, mas pode falhar com [invalid order function](/conceitos/ordenar-em-lua) e favorece algumas ordens.

## Chances diferentes

Um baú com 70% de moeda, 25% de poção e 5% de espada:

```lua
local tabela = { { "moeda", 70 }, { "poção", 25 }, { "espada", 5 } }

local function sortear(sorte)
  for _, item in ipairs(tabela) do
    sorte = sorte - item[2]
    if sorte <= 0 then return item[1] end
  end
end

print(sortear(1), sortear(70), sortear(71), sortear(100))
```

```text
moeda    moeda    poção    espada
```

No jogo, chame `sortear(math.random(100))`. Receber a sorte **de fora** permitiu testar os limites sem depender do acaso.

## Repetir de propósito

```lua
math.randomseed(42)
local a = { math.random(100), math.random(100), math.random(100) }

math.randomseed(42)
local b = { math.random(100), math.random(100), math.random(100) }

print(table.concat(a, " ") == table.concat(b, " "))
```

```text
true
```

É assim que alguns jogos recriam o mesmo mundo a partir de um código, e que um teste com sorteio dá sempre o mesmo resultado.

> [!sim] Na 5.1 e no LuaJIT, semeie uma vez
>
> `math.randomseed(os.time())` no começo do programa. Sem isso, toda execução repete a mesma sequência. Da 5.4 em diante, a Lua já faz isso sozinha.

> [!nao] Não semeie dentro do laço
>
> `os.time()` só muda de segundo em segundo. Semear antes de cada sorteio faz sair o **mesmo número** muitas vezes seguidas.

> [!atencao] Não é segredo
>
> Quem vê alguns resultados pode descobrir os próximos. Para senhas, códigos de acesso e sorteios com dinheiro, use uma biblioteca de criptografia ou o gerador do sistema, como `/dev/urandom` no Linux.
