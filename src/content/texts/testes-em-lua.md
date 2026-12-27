> [!definicao]
>
> Um **teste automático** é um código que chama o **seu** código e confere se a resposta é a esperada. O **busted** é a ferramenta de testes mais usada em Lua: ele acha os testes, roda todos e mostra o que falhou.

> [!analogia] A ronda do vigia
>
> Antes de ir embora, o vigia passa por todas as portas e **experimenta cada maçaneta**, sempre na mesma ordem. Leva dois minutos. Se alguém mexeu numa fechadura à tarde, ele descobre na hora, e não quando some alguma coisa.

```animacao
ronda-do-vigia-lua
```

## O código e o teste

```bash
luarocks install busted
```

O código fica em `src/`, e os testes em `spec/`, com nomes que terminam em `_spec.lua`. É nesses que o busted procura.

```lua src/preco.lua
local M = {}

function M.com_desconto(valor, por_cento)
  if por_cento < 0 or por_cento > 100 then
    error("desconto inválido")
  end
  return valor - valor * por_cento / 100
end

return M
```

```lua spec/preco_spec.lua
local preco = require("src.preco")

describe("com_desconto", function()
  it("tira 10 por cento", function()
    assert.are.equal(90, preco.com_desconto(100, 10))
  end)

  it("aceita desconto zero", function()
    assert.are.equal(100, preco.com_desconto(100, 0))
  end)

  it("recusa mais de 100", function()
    assert.has_error(function()
      preco.com_desconto(100, 200)
    end, "desconto inválido")
  end)
end)
```

```bash
busted
```

```text
+++
3 successes / 0 failures / 0 errors / 0 pending : 0.000847 seconds
```

Cada sinal na primeira linha é um teste que passou. No seu terminal, pode ser uma bolinha verde.

Leia o teste em voz alta: “com_desconto tira 10 por cento”. Se a frase faz sentido, o nome está bom.

## Quando algo quebra

Alguém troca o sinal da conta, sem querer:

```bash
sed -i 's/valor - valor/valor + valor/' src/preco.lua
busted
```

```text
-++
2 successes / 1 failure / 0 errors / 0 pending : 0.001351 seconds

Failure -> spec/preco_spec.lua @ 4
com_desconto tira 10 por cento
spec/preco_spec.lua:5: Expected objects to be equal.
Passed in:
(number) 110.0
Expected:
(number) 90
```

O relatório diz o arquivo, a linha, o que **veio** e o que era **esperado**. Dois testes passaram: sem desconto, o sinal errado não aparece. Por isso um caso só não basta.

## As conferências

| Quero conferir | Uso |
| --- | --- |
| Mesmo valor, com `==` | `assert.are.equal(esperado, veio)` |
| Tabelas iguais **por dentro** | `assert.are.same({ 1, 2 }, lista)` |
| Verdadeiro ou falso | `assert.is_true(x)`, `assert.is_nil(x)` |
| Que dá erro | `assert.has_error(funcao, "mensagem")` |
| Decimais quase iguais | `assert.near(0.3, 0.1 + 0.2, 1e-9)` |

O **esperado vem primeiro**. Trocar a ordem não quebra nada, mas a mensagem de falha fica ao contrário.

Duas tabelas com o mesmo conteúdo são [diferentes para o `==`](/conceitos/referencias-e-copias-em-lua). Com `equal`, o teste falharia. Use `same`.

## Começar limpo

Um teste não pode depender do que o outro deixou. O `before_each` roda antes de **cada** `it`:

```lua spec/lista_spec.lua
describe("lista de compras", function()
  local lista

  before_each(function()
    lista = { "arroz" }
  end)

  it("recebe mais um item", function()
    table.insert(lista, "feijão")
    assert.are.same({ "arroz", "feijão" }, lista)
  end)

  it("começa com um item só", function()
    assert.are.equal(1, #lista)
  end)
end)
```

```bash
busted spec/lista_spec.lua
busted --filter "recebe" spec/lista_spec.lua
```

```text
++
2 successes / 0 failures / 0 errors / 0 pending : 0.000769 seconds
+
1 success / 0 failures / 0 errors / 0 pending : 0.001313 seconds
```

O `--filter` roda só os testes cujo nome combina.

## O que ninguém testou

O **luacov** marca cada linha visitada durante os testes. Um arquivo `.luacov` diz quais arquivos interessam:

```lua .luacov
return { include = { "^src/" } }
```

```bash
busted --coverage
luacov
grep -A3 "por_cento < 0" luacov.report.out
```

```text
++
2 successes / 0 failures / 0 errors / 0 pending : 0.01964 seconds
 2   if por_cento < 0 or por_cento > 100 then
*0     error("desconto inválido")
     end
 2   return valor - valor * por_cento / 100
```

Aqui o teste do erro foi retirado de propósito. O `***0` ou `*0` aponta a linha que ninguém visitou: a do `error`.

> [!sim] Escreva o teste do defeito
>
> Achou um erro? Antes de consertar, escreva um teste que **falha** por causa dele. Conserte até passar. Esse erro não volta calado.

> [!nao] 100% não é prova
>
> A cobertura diz que a linha **rodou**, e não que a resposta foi conferida. Um teste sem `assert` nenhum visita tudo e não garante nada.

> [!atencao] O assert daqui é outro
>
> Dentro do busted, `assert` vira uma tabela que também pode ser chamada. Por isso `assert(x)` continua valendo, ao lado de `assert.are.same`. No seu código em `src/`, use só a forma comum.
