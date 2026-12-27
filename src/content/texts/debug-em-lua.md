> [!definicao]
>
> `debug` é a biblioteca de **introspecção**: com ela, o programa examina a si mesmo enquanto roda. Quem me chamou? Em que linha estou? Que variáveis existem aqui?

> [!analogia] O raio X
>
> No dia a dia, você conversa com a pessoa e pronto. Quando algo dói, o médico pede um **raio X** e vê por dentro. Ninguém tira raio X para dizer bom-dia. Ele é caro, revela tudo e serve para **diagnóstico**.

```animacao
raio-x-lua
```

## Onde estou e quem me chamou

```lua
local function registrar(texto)
  local quem = debug.getinfo(2, "Sl")
  print(quem.short_src .. ":" .. quem.currentline .. ": " .. texto)
end

registrar("começou")
registrar("terminou")
```

```text
main.lua:6: começou
main.lua:7: terminou
```

O número é a distância: 1 é a própria função, **2 é quem chamou**. As letras escolhem o que buscar, e pedir pouco deixa mais rápido.

| Letra | Traz |
| --- | --- |
| `S` | Arquivo e linhas onde a função foi definida |
| `l` | Linha atual |
| `n` | Nome da função, quando dá para saber |
| `u` | Quantidade de parâmetros e de *upvalues* |
| `f` | A própria função |

## Examinar uma função

```lua
local function somar(a, b, ...) return a + b end

local info = debug.getinfo(somar, "Su")
print(info.linedefined, info.nparams, info.isvararg)
print(debug.getinfo(print, "S").what)
```

```text
1    2    true
C
```

O `C` no fim diz que o `print` foi escrito em C, e por isso não há código Lua para mostrar.

## Olhar as variáveis

```lua
local function pedido()
  local item, preco = "sopa", 18
  local i = 1
  while true do
    local nome, valor = debug.getlocal(1, i)
    if not nome or nome:sub(1, 1) == "(" then break end
    if i <= 2 then print(nome, valor) end
    i = i + 1
  end
  return item, preco
end

pedido()
```

```text
item    sopa
preco    18
```

É assim que um [depurador](/conceitos/depurar-em-lua) mostra o conteúdo das variáveis. Existe também o `debug.setlocal`, que **troca** o valor.

## Vigiar a execução

O `sethook` pede para ser chamado de tempos em tempos. Com `"l"`, a cada linha nova:

```lua
local linhas = 0
debug.sethook(function() linhas = linhas + 1 end, "l")

local x = 0
for i = 1, 3 do
  x = x + i
end

debug.sethook()
print("linhas executadas:", linhas)
```

```text
linhas executadas:    9
```

Com uma contagem, ele vira um **limite de tempo** para um código que você não controla:

```lua
local function com_limite(f, instrucoes)
  local co = coroutine.create(f)
  debug.sethook(co, function() error("demorou demais", 0) end, "", instrucoes)
  return coroutine.resume(co)
end

print(com_limite(function() while true do end end, 100000))
```

```text
false    demorou demais
```

É uma das peças do [sandbox](/conceitos/sandbox-em-lua). No LuaJIT, o código já compilado pode não acionar o *hook*, e o limite falha.

> [!sim] Bons usos
>
> Registro com arquivo e linha, ferramentas de cobertura de testes, medidores de desempenho e depuradores.

> [!nao] Não use para furar o cercado
>
> O `debug.getupvalue` lê as variáveis escondidas de uma [closure](/conceitos/closures-em-lua), e o `debug.setmetatable` mexe em tipos inteiros. Um código que depende disso quebra na próxima mudança. Pela mesma razão, **nunca** ofereça a biblioteca `debug` a scripts de estranhos.

> [!atencao] Tem custo
>
> O *hook* de linha deixa o programa muitas vezes mais lento, porque roda código seu entre cada par de linhas. Ligue, colha o que precisa e desligue com `debug.sethook()`, sem argumentos.
