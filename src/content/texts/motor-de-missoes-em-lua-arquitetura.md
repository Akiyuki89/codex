> [!definicao]
>
> A **arquitetura** aqui tem uma regra: o motor não alcança nada do mundo de fora. O que ele precisa **chega pela mão** de quem o usa.

> [!analogia] O mestre da mesa de RPG
>
> O mestre conhece a aventura e decide o que acontece. Ele não liga se os jogadores usam **miniaturas de metal ou tampinhas de garrafa**. Eles dizem “abri a porta”, e ele responde “há um dragão”. A mesma aventura funciona pelo telefone.

```animacao
mestre-do-rpg-lua
```

## Entra acontecimento, sai fala

**Uma volta do jogo**

```fluxo
O jogador pega um ferro
O jogo avisa: aconteceu("ana", "pegou", "ferro")
O jogo chama tique(segundos)
O motor acorda quem esperava por isso
O motor chama tela:diga ou tela:pergunte
```

| O jogo chama | O motor chama |
| --- | --- |
| `instalar(texto, nome)` | `tela:diga(jogador, quem, texto)` |
| `receber(nome, retrato)` | `tela:pergunte(jogador, texto, opcoes)` |
| `comecar(nome, id)` | `tela:avisar(texto)` |
| `aconteceu(nome, evento, alvo, valor)` | |
| `tique(segundos)` | |
| `retrato(nome)` | |

São nove nomes, e essa é a conversa inteira entre os dois lados.

## O jogo de texto

```lua jogo.lua
--- Um jogo de texto, só para dar corpo ao motor. Uso: lua jogo.lua <nome>
local Motor = require("motor.motor")
local salvar = require("motor.salvar")

local LISTA = { "ferreiro", "mina" }
local nome = arg[1] or "ana"
local caminho = salvar.caminho("salvos", nome)

local tela = {}
function tela:diga(_, quem, texto)
  print(quem .. ": " .. texto)
end
function tela:pergunte(_, texto, opcoes)
  print(texto .. " (" .. table.concat(opcoes, " / ") .. ")")
end
function tela:avisar(texto)
  print("[aviso] " .. texto)
end

local motor = Motor.novo(tela)

local function instalar()
  for _, id in ipairs(LISTA) do
    local arquivo = assert(io.open("missoes/" .. id .. ".lua"))
    local ok, erros = motor:instalar(arquivo:read("a"), id)
    arquivo:close()
    print(ok and "missão pronta: " .. id or "missão recusada:\n  " .. table.concat(erros, "\n  "))
  end
end

local comandos = {}
function comandos.pegar(coisa) motor:aconteceu(nome, "pegou", coisa) end
function comandos.falar(com) motor:aconteceu(nome, "falou", com) end
function comandos.andar(onde) motor:aconteceu(nome, "andou", onde) end
function comandos.esperar(segundos) motor:tique(tonumber(segundos) or 1) end
function comandos.recarregar() instalar() end
function comandos.bolsa()
  for coisa, quantos in pairs(motor.jogadores[nome].bolsa) do
    print("  " .. coisa .. ": " .. quantos)
  end
end
function comandos.responder(resposta)
  for id in pairs(motor.jogadores[nome].andamentos) do
    motor:aconteceu(nome, "respondeu", id, resposta)
  end
end

local function guardar(de_qualquer_jeito)
  local jogador = motor.jogadores[nome]
  if jogador.mudou or de_qualquer_jeito then
    local ok, motivo = salvar.gravar(caminho, motor:retrato(nome))
    jogador.mudou = not ok
    if not ok then
      tela:avisar("não consegui salvar: " .. motivo)
    end
  end
end

instalar()
local retrato, aviso = salvar.abrir(caminho)
motor:receber(nome, retrato)
print((retrato and "Bem-vinda de volta, " or "Jogo novo para ") .. nome .. (aviso and " (" .. aviso .. ")" or ""))

while true do
  for _, id in ipairs(LISTA) do
    motor:comecar(nome, id)
  end
  motor:tique(0)
  guardar()
  io.write("> ")
  local linha = io.read()
  if not linha or linha == "sair" then
    guardar(true) -- o tempo que falta para a espada também muda
    break
  end
  local comando, resto = string.match(linha, "^(%S+)%s*(.*)$")
  if comandos[comando] then
    comandos[comando](resto)
  else
    print("Comandos: pegar X, falar X, andar X, responder X, esperar N, bolsa, recarregar, sair")
  end
end
```

Repare no que **não** está no motor e está aqui: `print`, `io.read`, `io.open` e a pasta `salvos`. Nos testes, a tela é uma tabela que guarda as falas numa lista.

O `tique` recebe quantos segundos passaram. No teste, um dia inteiro passa com `tique(86400)`, sem esperar nada.

## A segunda missão

```lua missoes/mina.lua
return {
  id = "mina",
  titulo = "A mina escura",
  precisa = { "ferreiro" },
  comeca = "descer",
  etapas = {
    descer = {
      roteiro = function(m)
        m.dados.passos = 0
        m.diga("Eco", "Quem vem lá?")
        while m.dados.passos < 3 do
          m.aguarde("andou", "mina")
          m.dados.passos = m.dados.passos + 1
          m.diga("Eco", string.format("Passo %d...", m.dados.passos))
        end
        if m.tem("espada") > 0 then
          m.de("cristal", 1)
        end
        return "fim"
      end,
    },
  },
}
```

A linha `precisa` diz que ela só abre depois do ferreiro. O `m.dados` é o caderninho da missão: tudo o que estiver ali vai para o jogo salvo.

## Conferir antes de abrir

```lua motor/missao.lua
--- Confere uma missão inteira antes de qualquer jogador entrar nela.
local cercado = require("motor.cercado")

local missao = {}

local function conferir_etapa(m, nome, etapa, erros)
  local function erro(...)
    erros[#erros + 1] = string.format("etapa '%s': ", nome) .. string.format(...)
  end
  if type(etapa) ~= "table" then
    return erro("deveria ser uma tabela")
  end
  local tipos = 0
  for _, tipo in ipairs({ "roteiro", "junte", "espere" }) do
    tipos = tipos + (etapa[tipo] ~= nil and 1 or 0)
  end
  if tipos ~= 1 then
    erro("precisa de um destes: roteiro, junte ou espere")
  end
  if etapa.roteiro and type(etapa.roteiro) ~= "function" then
    erro("roteiro deveria ser uma função")
  end
  if etapa.espere and type(etapa.espere) ~= "number" then
    erro("espere deveria ser um número de segundos")
  end
  local junte = etapa.junte
  if junte and not (type(junte) == "table" and junte.evento and junte.alvo and math.type(junte.quantos)) then
    erro("junte precisa de evento, alvo e quantos")
  end
  for coisa, quantos in pairs(etapa.premio or {}) do
    if not math.type(quantos) then
      erro("o prêmio '%s' deveria ser um número", coisa)
    end
  end
  if not etapa.roteiro and not etapa.depois then
    erro("falta dizer o que vem depois")
  end
  if etapa.depois and etapa.depois ~= "fim" and not m.etapas[etapa.depois] then
    erro("depois aponta para '%s', que não existe", etapa.depois)
  end
end

--- Devolve a missão pronta, ou nil e a lista de erros.
function missao.ler(texto, nome)
  local m, motivo = cercado.abrir(texto, nome)
  if not m then
    return nil, { motivo }
  end
  if type(m) ~= "table" or type(m.id) ~= "string" or type(m.etapas) ~= "table" then
    return nil, { "a missão precisa devolver uma tabela com id e etapas" }
  end
  local erros = {}
  if not m.etapas[m.comeca] then
    erros[1] = string.format("comeca aponta para '%s', que não existe", m.comeca)
  end
  for nome_etapa, etapa in pairs(m.etapas) do
    conferir_etapa(m, nome_etapa, etapa, erros)
  end
  m.antigos = m.antigos or {}
  m.precisa = m.precisa or {}
  if type(m.antigos) ~= "table" or type(m.precisa) ~= "table" then
    erros[#erros + 1] = "antigos e precisa deveriam ser tabelas"
  end
  if #erros > 0 then
    table.sort(erros)
    return nil, erros
  end
  return m
end

return missao
```

O texto da missão é executado dentro de um cercado, que veremos adiante, e o que sai é uma tabela. A partir daí são só perguntas: todo `depois` aponta para uma etapa que existe? Cada etapa tem um tipo, e um só? O prêmio é número?

Duas escolhas ajudam quem escreve:

- **Todos os erros de uma vez.** Parar no primeiro faz a pessoa consertar e rodar cinco vezes.
- **O erro diz o lugar.** Assim:

```text
missão recusada:
  etapa 'juntar': depois aponta para 'entregr', que não existe
```

O `table.sort(erros)` está ali porque `pairs` não promete ordem. Sem ele, a mesma missão mostraria os erros numa ordem diferente a cada vez.

> [!sim] O que a conferência não vê
>
> Ela confere os dados, e não o código dentro de um `roteiro`. Um `return "juntr"` no fim de uma conversa só aparece quando alguém chega lá. Nesse caso o motor para aquela missão e avisa, sem derrubar o jogo.

> [!nao] Deixar a missão chamar `print`
>
> Parece prático, e prende a missão ao terminal. No dia em que a fala precisar ir para um balão na tela, ou para outro jogador pela rede, todas as missões mudam. Por isso ela fala por `m.diga`.

> [!atencao] Mais arquivos que o necessário?
>
> Um jogo com quatro missões fixas ficaria bem num arquivo só. A separação começa a pagar quando outra pessoa escreve as missões, ou quando elas mudam depois de o jogo publicado.
