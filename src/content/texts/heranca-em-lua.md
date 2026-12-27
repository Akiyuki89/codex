> [!definicao]
>
> **Herança** é criar uma classe a partir de outra. A **filha** reaproveita os métodos da **mãe** e pode trocar ou acrescentar alguns. Em Lua, é mais uma volta do `__index`: do objeto para a filha, e da filha para a mãe.

> [!analogia] O livro de receitas da família
>
> Você tem o seu caderno de receitas. O que não está nele, você procura no da **sua mãe**. O que não está no dela, no da **vó**. Seu bolo de cenoura tem calda diferente? Escreva no **seu** caderno, e ele vale antes do dela.

```animacao
caderno-de-receitas-lua
```

## Mãe e filha

```lua animais.lua
local Animal = {}
Animal.__index = Animal

function Animal.novo(nome)
  return setmetatable({ nome = nome }, Animal)
end

function Animal:falar() return "..." end
function Animal:apresentar() return self.nome .. " diz " .. self:falar() end

local Cao = setmetatable({}, { __index = Animal })
Cao.__index = Cao

function Cao.novo(nome)
  local self = Animal.novo(nome)
  return setmetatable(self, Cao)
end

function Cao:falar() return "au!" end

print(Animal.novo("Bicho"):apresentar())
print(Cao.novo("Rex"):apresentar())
```

```text
Bicho diz ...
Rex diz au!
```

A classe `Cao` não tem `apresentar`. Ele veio de `Animal`. E, lá dentro, `self:falar()` chamou o `falar` **do cachorro**. O mesmo código se comporta conforme o objeto: isso se chama **polimorfismo**.

## O caminho da busca

**rex:apresentar()**

```fluxo
Procura em rex: não tem
Procura em Cao: não tem
Procura em Animal: achou
Executa com self igual a rex
```

As duas linhas que montam esse caminho são estas:

- `setmetatable({}, { __index = Animal })` liga a filha à mãe.
- `Cao.__index = Cao` liga os objetos à filha. É a linha que todo mundo esquece.

## Aproveitar e completar

Às vezes a filha quer fazer **o que a mãe faz e mais um pouco**. Outras linguagens usam `super`. Aqui, você chama a mãe pelo nome:

```lua
local Conta = {}
Conta.__index = Conta
function Conta:sacar(valor) self.saldo = self.saldo - valor end

local Especial = setmetatable({}, { __index = Conta })
Especial.__index = Especial

function Especial:sacar(valor)
  if valor > self.saldo + self.limite then
    return nil, "passou do limite"
  end
  Conta.sacar(self, valor)
  return self.saldo
end

local bia = setmetatable({ saldo = 100, limite = 50 }, Especial)
print(bia:sacar(130))
print(bia:sacar(100))
```

```text
-30
nil    passou do limite
```

Repare: `Conta.sacar(self, valor)`, com **ponto** e o `self` escrito. Com `Conta:sacar(valor)`, o saque seria feito na própria classe.

## De que tipo é?

```lua
local Animal, Cao = {}, {}
setmetatable(Cao, { __index = Animal })
Cao.__index = Cao
local rex = setmetatable({}, Cao)

print(type(rex), getmetatable(rex) == Cao)
```

```text
table    true
```

O `type` sempre responde `table`. Para a classe, compare a metatabela.

> [!nao] Não herde só para reaproveitar uma função
>
> “Cachorro **é um** animal” faz sentido. “Pedido **é um** arquivo de log”, não. Se a frase soa errada, prefira guardar um objeto dentro do outro ou usar [mixins](/conceitos/mixins-em-lua).

> [!atencao] Bibliotecas de classes
>
> Há módulos pequenos que escondem essa montagem atrás de uma função `class`, como **middleclass** e **classic**. São práticos, e por baixo fazem exatamente o que você viu aqui. Se o projeto já usa um, siga com ele.
