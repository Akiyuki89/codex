> [!definicao]
>
> Um **cercado** (em inglês, *sandbox*, “caixa de areia”) é um lugar onde um código roda sem alcançar o que está fora. A Lua faz isso trocando a tabela onde o código procura os nomes.

> [!analogia] A mesa de pintura das crianças
>
> A professora não confia que ninguém vá se machucar. Ela **escolhe o que está na mesa**: tinta lavável e tesoura sem ponta. O estilete está trancado em outra sala, e nem adianta procurar. E há um relógio: quando toca, o pincel para, **mesmo no meio do desenho**.

```animacao
mesa-de-pintura-lua
```

## O cercado

```lua motor/cercado.lua
--- Roda código de missão sem deixar que ele alcance o resto do jogo.
local cercado = {}

local PASSO = 100 -- de quantas em quantas instruções o vigia olha
local INSTRUCOES = 20000 -- quanto um roteiro pode fazer cada vez que acorda
local MEMORIA = 32 * 1024 -- quantos KB ele pode criar nesse tempo

-- Só entra o que não tem como travar nem encher a memória numa chamada só.
local textos = {
  format = string.format,
  lower = string.lower,
  upper = string.upper,
  sub = string.sub,
  len = string.len,
}

-- ("x"):rep(1e9) não passa pelo ambiente: ele chega à biblioteca pela metatabela dos textos.
getmetatable("").__index = textos

local function copiar(origem, nomes)
  local copia = {}
  for nome in string.gmatch(nomes, "%a+") do
    copia[nome] = origem[nome]
  end
  return copia
end

local function ambiente()
  local mundo = copiar(_G, "ipairs pairs next tostring tonumber type error")
  mundo.string = copiar(textos, "format lower upper sub len")
  mundo.math = copiar(math, "floor ceil min max abs")
  mundo.table = copiar(table, "insert remove concat")
  return setmetatable(mundo, {
    __metatable = false,
    __index = function(_, nome)
      error(string.format("'%s' não existe para uma missão", nome), 2)
    end,
    __newindex = function(_, nome)
      error(string.format("'%s' seria global. Use local", nome), 2)
    end,
  })
end

--- Continua uma corrotina com um vigia ligado. Devolve o mesmo que coroutine.resume.
function cercado.continuar(corrotina, ...)
  local restam = INSTRUCOES // PASSO
  local antes = collectgarbage("count")
  debug.sethook(corrotina, function()
    restam = restam - 1
    if restam < 0 then
      error("a missão passou do limite de instruções", 2)
    end
    if collectgarbage("count") - antes > MEMORIA then
      error("a missão passou do limite de memória", 2)
    end
  end, "", PASSO)
  return coroutine.resume(corrotina, ...)
end

--- Lê o texto de uma missão e devolve a tabela dela, ou nil e o motivo.
function cercado.abrir(texto, nome)
  -- "t" recusa bytecode, que poderia derrubar o interpretador.
  local bloco, erro = load(texto, "=" .. nome, "t", ambiente())
  if not bloco then
    return nil, erro
  end
  local ok, valor = cercado.continuar(coroutine.create(bloco))
  if not ok then
    return nil, valor
  end
  return valor
end

return cercado
```

### Escolher o que entra

Há dois jeitos de montar a mesa: tirar o que é perigoso ou pôr só o que é seguro. O primeiro falha quando você esquece uma coisa. Aqui a tabela começa **vazia**, e cada nome entra de propósito.

`os`, `io`, `require`, `load` e `debug` não estão lá. Quem tenta recebe a linha do erro:

```text
mina:1: 'os' não existe para uma missão
mina:1: 'contador' seria global. Use local
mina:1: a missão passou do limite de instruções
```

A segunda linha pega um tropeço comum: esquecer o `local`. Sem o aviso, duas missões passariam a dividir uma variável sem saber.

### A porta dos fundos dos textos

Tirar `string.rep` da mesa não basta. Em Lua, `("x"):rep(1e10)` pede 10 GB sem escrever a palavra `string`: todo texto carrega uma **metatabela** que leva direto à biblioteca. Por isso trocamos o `__index` dela por uma lista curta.

Isso vale para o programa inteiro. É o motivo de o motor escrever sempre `string.find(texto, ...)`, e nunca `texto:find(...)`.

As buscas por padrão ficaram de fora por outra razão. Certos padrões levam horas para responder, e o vigia **não consegue interromper** uma função escrita em C.

### O vigia

`debug.sethook` chama a nossa função a cada 100 instruções da corrotina. São 20 mil instruções por vez que o roteiro acorda, o que sobra para qualquer conversa e dura uma fração de milissegundo.

O `"t"` no `load` recusa **bytecode**, a forma já compilada do código. Um bytecode torto pode derrubar o interpretador, e nenhum vigia ajuda.

## Trocar com o jogo aberto

Quem escreve uma missão quer mudar uma fala e ver o resultado, sem fechar o jogo e refazer três horas de caminho.

```lua motor/troca.lua
local etapas = require("motor.etapas")
local missao = require("motor.missao")

--- Troca uma missão com o jogo aberto. Se a nova tiver problema, a antiga continua.
return function(motor, texto, nome)
  local nova, erros = missao.ler(texto, nome)
  if not nova then
    return nil, erros
  end
  local afetados = {}
  for _, jogador in pairs(motor.jogadores) do
    local andamento = jogador.andamentos[nova.id]
    if andamento then
      if not nova.etapas[nova.antigos[andamento.etapa] or andamento.etapa] then
        return nil, { string.format("%s está em '%s', que sumiu. Diga em 'antigos' para onde ir", jogador.nome, andamento.etapa) }
      end
      afetados[#afetados + 1] = andamento
    end
  end
  motor.missoes[nova.id] = nova
  for _, andamento in ipairs(afetados) do
    local trocou = nova.antigos[andamento.etapa]
    -- Conversa em curso termina com o código antigo. As outras etapas já usam os dados novos.
    if trocou or andamento.quebrada then
      etapas.entrar(motor, andamento, trocou or andamento.etapa)
    elseif not andamento.corrotina then
      andamento.vez = andamento.vez + 1
      etapas.preparar(motor, andamento)
    end
  end
  return nova.id
end
```

**Trocar uma missão**

```fluxo
Ler e conferir a versão nova inteira
Procurar quem está numa etapa que deixou de existir
Se há alguém sem lugar, recusar e dizer quem
Trocar a tabela da missão
Fazer cada etapa em curso esperar pelos dados novos
```

Nada muda antes de todas as conferências passarem. Uma troca que falha deixa tudo como estava.

| Quem está em | O que acontece com ele |
| --- | --- |
| Uma etapa `junte` ou `espere` | Mantém a conta e o tempo, e segue os dados novos |
| Uma conversa | Termina com o código antigo, e a próxima etapa já é a nova |
| Uma etapa quebrada por erro | Recomeça a etapa com o código novo |
| Uma etapa que mudou de nome | Vai para onde `antigos` mandar |

O código antigo continua existindo enquanto alguma corrotina o usa. Depois, o coletor de lixo o leva.

Este é o jogo aberto de verdade. Entre um comando e outro, o arquivo foi editado duas vezes: primeiro com um erro de digitação, depois pedindo dois ferros em vez de três. Ana já tinha um.

```text
> recarregar
missão recusada:
  etapa 'juntar': depois aponta para 'entregr', que não existe
missão pronta: mina
> recarregar
missão pronta: ferreiro
missão pronta: mina
> pegar ferro
Ferreiro: Ouvi o tilintar daqui! Traga para mim.
```

> [!sim] Etapa que mudou de nome
>
> Se `juntar` virou `coletar`, escreva `antigos = { juntar = "coletar" }` na missão nova. O mesmo aviso vale para quem carregar um jogo salvo do mês passado. Nunca tire uma linha de `antigos`.

> [!nao] Recarregar com `package.loaded[nome] = nil`
>
> É a receita mais comum e serve para módulos do programa. Para missões, ela troca o código e esquece as pessoas: quem estava na etapa removida fica parado para sempre, sem erro nenhum.

> [!atencao] O cercado segura descuido, não ataque
>
> A memória escapa: um laço que dobra um texto passou de 2 GB antes que as cem instruções acabassem. Só quem embute a Lua em C consegue pôr um teto de memória, trocando o alocador. Se qualquer jogador puder enviar missões, faça isso, e rode num processo separado.
