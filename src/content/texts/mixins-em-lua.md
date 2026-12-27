> [!definicao]
>
> Um **mixin** é um conjunto de métodos que se **mistura** a uma classe. **Composição** é montar um objeto usando outros como peças. As duas servem quando a [herança](/conceitos/heranca-em-lua) não encaixa.

> [!analogia] A mochila de cada trilheiro
>
> Uma lanterna, um apito e uma corda não são parentes. Mas a mochila de um pode levar **lanterna e apito**, e a de outro, **corda e lanterna**. Ninguém nasce “da família da lanterna”. Cada um pega as peças de que precisa.

```animacao
pecas-da-mochila-lua
```

## O problema da árvore

Um pato nada e voa. Um avião voa e não nada. Um peixe nada e não voa. Qual é a mãe de quem? Não há resposta boa. São **habilidades**, e não parentesco.

## Copiar a habilidade

```lua animais.lua
local Voa = {}
function Voa:voar() return self.nome .. " voa" end

local Nada = {}
function Nada:nadar() return self.nome .. " nada" end

local function misturar(classe, ...)
  for _, mixin in ipairs({ ... }) do
    for nome, metodo in pairs(mixin) do
      classe[nome] = metodo
    end
  end
  return classe
end

local Pato = misturar({}, Voa, Nada)
Pato.__index = Pato

local Peixe = misturar({}, Nada)
Peixe.__index = Peixe

local donald = setmetatable({ nome = "pato" }, Pato)
local nemo = setmetatable({ nome = "peixe" }, Peixe)

print(donald:voar(), donald:nadar())
print(nemo:nadar(), nemo.voar)
```

```text
pato voa    pato nada
peixe nada    nil
```

`misturar` é só um laço que copia funções. O método usa `self.nome`, então a habilidade espera que o objeto **tenha** um nome. Escreva essa exigência num comentário no topo do mixin.

## Composição: ter em vez de ser

O carro não **é** um motor. Ele **tem** um. Guarde o motor num campo e repasse:

```lua
local Motor = {}
Motor.__index = Motor
function Motor.novo() return setmetatable({ ligado = false }, Motor) end
function Motor:ligar() self.ligado = true end

local Carro = {}
Carro.__index = Carro
function Carro.novo(motor) return setmetatable({ motor = motor }, Carro) end
function Carro:partir()
  self.motor:ligar()
  return self.motor.ligado and "andando" or "parado"
end

print(Carro.novo(Motor.novo()):partir())
```

```text
andando
```

A vantagem: o carro recebe **qualquer coisa** que saiba `ligar`. Um motor elétrico, ou um motor de mentira para os testes, entra no mesmo lugar.

| Pergunte | Se a frase soa certa, use |
| --- | --- |
| “X **é um** Y”? | Herança |
| “X **sabe** Y”? | Mixin |
| “X **tem um** Y”? | Composição |

> [!nao] Não misture demais
>
> Com seis mixins, ninguém descobre de onde veio um método. Se dois tiverem um `atualizar`, o último apaga o primeiro **em silêncio**. Faça o `misturar` avisar com um `assert(classe[nome] == nil)`.

> [!atencao] Cópia não acompanha
>
> O mixin é copiado na hora da mistura. Se você acrescentar um método a `Voa` depois, `Pato` não ganha nada. Com herança, ganharia. Defina todos os métodos antes de misturar.
