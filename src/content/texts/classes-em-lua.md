> [!definicao]
>
> Uma **classe** é um molde para criar **objetos** parecidos: mesmos comportamentos, dados diferentes. Em Lua, a classe é uma **tabela com os métodos**, e cada objeto é uma tabela que sabe procurar ali o que lhe falta.

> [!analogia] O forno e a receita da rede
>
> Uma rede de padarias tem **uma receita** na matriz. Cada loja tem o **seu** estoque de farinha. Quando a loja precisa saber como se faz o pão, consulta a receita da matriz. Não há cem cópias da receita, e cada loja gasta a sua farinha.

```animacao
receita-da-matriz-lua
```

## A classe inteira

```lua conta.lua
local Conta = {}
Conta.__index = Conta

function Conta.nova(dono, saldo)
  local self = setmetatable({}, Conta)
  self.dono = dono
  self.saldo = saldo or 0
  return self
end

function Conta:depositar(valor)
  self.saldo = self.saldo + valor
end

local ana = Conta.nova("Ana", 100)
local rui = Conta.nova("Rui")

ana:depositar(50)
print(ana.dono, ana.saldo)
print(rui.dono, rui.saldo)
print(rawget(ana, "depositar"))
```

```text
Ana    150
Rui    0
nil
```

O `rawget` mostra que `depositar` **não está** no objeto. Ele foi achado na classe.

## Linha por linha

| Linha | Papel |
| --- | --- |
| `local Conta = {}` | A tabela que guarda os métodos |
| `Conta.__index = Conta` | “O que faltar no objeto, procure em `Conta`” |
| `setmetatable({}, Conta)` | Cria um objeto vazio, ligado à classe |
| `self.saldo = …` | Os dados **deste** objeto |
| `function Conta:depositar` | Um método, que recebe o objeto em `self` |

A tabela `Conta` faz dois papéis: é a metatabela e é o lugar onde se procuram os métodos. Por isso ela aponta para si mesma.

## O que os dois-pontos fazem

São só um atalho para não repetir o objeto. Estas duas linhas são **iguais**:

```lua
local cao = { nome = "Rex" }
function cao.latir(self) print(self.nome .. ": au!") end

cao:latir()
cao.latir(cao)
```

```text
Rex: au!
Rex: au!
```

E na criação, `function Conta:depositar(valor)` é o mesmo que `function Conta.depositar(self, valor)`. O `self` aparece sozinho.

## O erro de todo mundo

Trocar os dois-pontos por ponto:

```lua
local Conta = {}
Conta.__index = Conta
function Conta:depositar(valor)
  self.saldo = self.saldo + valor
end

local ana = setmetatable({ saldo = 100 }, Conta)
ana.depositar(50)
```

```text
lua: main.lua:4: attempt to index a number value (local 'self')
…
```

O 50 caiu no lugar do `self`, e `valor` ficou vazio. Quando a mensagem disser `local 'self'`, olhe **quem chamou** e procure um ponto onde deveria haver dois.

> [!nao] Não ponha tabelas nos campos da classe
>
> `Conta.historico = {}` cria **uma** lista para todas as contas. A Ana deposita, e o Rui vê. Crie dentro da `nova`: `self.historico = {}`.

> [!atencao] Nem tudo precisa ser classe
>
> Se existe um só, uma tabela com funções basta. Se são só dados, uma tabela simples basta. Classe compensa quando há **vários** objetos com o mesmo comportamento.
