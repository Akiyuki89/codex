> [!definicao]
>
> Um **agendador** (*scheduler*) é o pedaço do programa que decide **quem roda agora**. Ele retoma cada corrotina um pouco, em rodízio, e parece que todas andam juntas.

> [!analogia] O professor de xadrez contra dez alunos
>
> Ele faz uma jogada na mesa 1 e **anda** para a 2. Enquanto o aluno da 1 pensa, ele joga nas outras. Parece que joga dez partidas ao mesmo tempo. Na verdade, joga uma por vez e **nunca espera parado**.

```animacao
professor-de-xadrez-lua
```

## O rodízio

```lua
local tarefas = {}

local function nova(f, ...)
  local co = coroutine.create(f)
  table.insert(tarefas, { co = co, args = table.pack(...) })
end

local function rodar()
  while #tarefas > 0 do
    local t = table.remove(tarefas, 1)
    local ok, erro = coroutine.resume(t.co, table.unpack(t.args, 1, t.args.n))
    if not ok then print("tarefa falhou:", erro) end
    if coroutine.status(t.co) == "suspended" then
      table.insert(tarefas, t)
    end
  end
end

local function contar(nome, n)
  for i = 1, n do
    print(nome, i)
    coroutine.yield()
  end
end

nova(contar, "A", 3)
nova(contar, "B", 2)
rodar()
```

```text
A    1
B    1
A    2
B    2
A    3
```

As duas se intercalaram, e nenhuma sabia da outra. O segredo está em três linhas: tira a primeira da fila, retoma e, se ela não terminou, **põe no fim**.

## Esperar sem travar

Se a tarefa quer esperar 2 segundos, ela não pode parar o programa. Ela avisa **quando quer voltar** e sai da frente:

```lua agendador.lua
local agora = 0
local dormindo = {}

local function esperar(segundos)
  coroutine.yield(segundos)
end

local function agendar(co, ...)
  local ok, segundos = coroutine.resume(co, ...)
  if not ok then error(debug.traceback(co, segundos), 0) end
  if coroutine.status(co) == "suspended" then
    table.insert(dormindo, { co = co, volta = agora + (segundos or 0) })
  end
end

local function iniciar(f, ...) agendar(coroutine.create(f), ...) end

local function rodar()
  while #dormindo > 0 do
    table.sort(dormindo, function(a, b) return a.volta < b.volta end)
    local t = table.remove(dormindo, 1)
    agora = t.volta
    agendar(t.co)
  end
end

iniciar(function()
  print(agora, "põe o arroz")
  esperar(20)
  print(agora, "arroz pronto")
end)

iniciar(function()
  print(agora, "põe o ovo")
  esperar(8)
  print(agora, "ovo pronto")
end)

rodar()
```

```text
0    põe o arroz
0    põe o ovo
8    ovo pronto
20    arroz pronto
```

Do ponto de vista de cada tarefa, o código é uma **linha reta**: faz, espera, faz. O ovo ficou pronto antes, embora tenha começado depois.

Aqui o relógio é de mentira: `agora` pula direto para a próxima hora marcada. Assim o exemplo termina num instante. Num programa real, `agora` viria do relógio, e o agendador dormiria até lá.

## Onde isso já existe pronto

| Programa | Quem é o agendador |
| --- | --- |
| Roblox | O próprio motor, com `task.wait` e `task.spawn` |
| OpenResty | O Nginx: a rede chegou, a corrotina continua |
| LÖVE | Você, dentro do `love.update` |
| Neovim | O laço de eventos do editor |

> [!sim] Boa ocasião para um agendador seu
>
> Cenas de jogo (“anda até a porta, espera, fala”), robôs, simulações e testes que dependem do tempo.

> [!nao] Não faça uma espera que gasta
>
> `while os.clock() < fim do end` mantém o processador a 100% e ninguém mais anda. Se nada houver para fazer, use a espera do hospedeiro, como o `love.timer.sleep`.

> [!atencao] Empate na hora marcada
>
> O [table.sort](/conceitos/ordenar-em-lua) não promete manter a ordem de quem marcou a mesma hora. Se isso importar, guarde também um número de chegada e use-o no desempate.
