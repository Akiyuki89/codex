> [!definicao]
>
> Este é um **projeto pequeno** que usa tudo o que você viu até aqui: variáveis, números, condição e laço. O computador pensa num número de 1 a 100, e você tenta descobrir.

> [!analogia] Quente ou frio
>
> A brincadeira é antiga: alguém esconde um objeto e diz “**quente**” ou “**frio**” enquanto você procura. A cada dica, sobra menos lugar. O jogo faz o mesmo com “maior” e “menor”.

```animacao
quente-ou-frio-lua
```

## Passo 1: a dica

Comece pela parte que decide, sem teclado e sem sorteio. Assim dá para testar.

```lua
local segredo = 42

local function dica(palpite)
  if palpite < segredo then
    return "É maior."
  elseif palpite > segredo then
    return "É menor."
  end
  return "Acertou!"
end

print(dica(10), dica(90), dica(42))
```

```text
É maior.    É menor.    Acertou!
```

## Passo 2: o teclado

`io.read()` espera a pessoa digitar e apertar Enter. O que chega é sempre **texto**:

```lua
io.write("Digite um número: ")
local texto = io.read()
print(type(texto), tonumber(texto))
```

```text
Digite um número: 7
string    7
```

Se a pessoa digitar `sete`, o `tonumber` devolve `nil`. O jogo precisa aguentar isso.

## Passo 3: o jogo

```lua adivinha.lua
local segredo = math.random(1, 100)
local tentativas = 0

print("Pensei em um número de 1 a 100.")

while true do
  io.write("Seu palpite: ")
  local palpite = tonumber(io.read())

  if not palpite then
    print("Digite um número, por favor.")
  else
    tentativas = tentativas + 1
    if palpite < segredo then
      print("É maior.")
    elseif palpite > segredo then
      print("É menor.")
    else
      print("Acertou em " .. tentativas .. " tentativas!")
      break
    end
  end
end
```

```text uma partida com o segredo 42
Pensei em um número de 1 a 100.
Seu palpite: 50
É menor.
Seu palpite: sete
Digite um número, por favor.
Seu palpite: 25
É maior.
Seu palpite: 42
Acertou em 3 tentativas!
```

O `sete` não derrubou o programa e não contou como tentativa.

## Confira se você entendeu

- [ ] Por que a contagem de tentativas está dentro do `else`?
- [ ] O que aconteceria sem o `break`?
- [ ] Por que `segredo` é criado fora do `while`?

As respostas: um palpite inválido não deve contar. O jogo continuaria perguntando para sempre, mesmo depois do acerto. E, dentro do laço, o segredo mudaria a cada volta.

## Desafios

1. Limite o jogo a 7 tentativas e conte o segredo no fim.
2. Avise “está quente!” quando o palpite errar por até 5.
3. Pergunte se a pessoa quer jogar de novo, com um `repeat` por fora.

> [!sim] Sete bastam
>
> Chute sempre o **meio** do que sobrou: 50, depois 25 ou 75, e assim por diante. Cada dica corta as opções pela metade, e com 7 palpites você acerta qualquer número de 1 a 100. Essa ideia se chama [busca binária](/conceitos/complexidade-big-o).

> [!atencao] O sorteio muda sozinho
>
> Desde a 5.4, a Lua embaralha o sorteio cada vez que o programa começa. Na 5.1 e no LuaJIT, sem chamar `math.randomseed(os.time())` antes, o “número secreto” é o mesmo em toda partida. Mais em [números aleatórios](/conceitos/aleatorio-em-lua).
