> [!definicao]
>
> Estes testes não usam biblioteca nenhuma. Um **teste** aqui é uma função que dá erro quando algo está errado, e o `xpcall` anota o erro e segue para o próximo.

> [!analogia] O testador de brinquedos
>
> Antes de ir para a loja, a boneca passa por alguém que **puxa os braços, morde e joga no chão**. Ele não brinca do jeito certo. Ele faz o que uma criança de dois anos faria. O que solta uma peça na mão dele não chega à mão de ninguém.

```animacao
testador-de-brinquedos-lua
```

## O arquivo de testes

```lua testes/testes.lua
local Motor = require("motor.motor")
local cercado = require("motor.cercado")
local salvar = require("motor.salvar")

local PASTA = os.getenv("PASTA_DE_TESTE") or "/tmp"
local falhas = 0

local function teste(nome, corpo)
  local ok, erro = xpcall(corpo, debug.traceback)
  print((ok and "ok      " or "FALHOU  ") .. nome)
  if not ok then
    falhas = falhas + 1
    print(erro)
  end
end

local function igual(veio, esperado)
  if veio ~= esperado then
    error(string.format("veio %s, esperava %s", tostring(veio), tostring(esperado)), 2)
  end
end

local function novo_motor()
  local tela = { avisos = {}, falas = {} }
  function tela:diga(_, _, texto) self.falas[#self.falas + 1] = texto end
  function tela:pergunte(_, texto) self.falas[#self.falas + 1] = texto end
  function tela:avisar(texto) self.avisos[#self.avisos + 1] = texto end
  return Motor.novo(tela), tela
end

local function ler(caminho)
  local arquivo = assert(io.open(caminho))
  local texto = arquivo:read("a")
  arquivo:close()
  return texto
end

local function missao(id, etapas, extra)
  return string.format("return { id = %q, comeca = 'a', %s etapas = { %s } }", id, extra or "", etapas)
end

local FERREIRO = ler("missoes/ferreiro.lua")

--- Joga olhando só a etapa. Assim continua de onde estiver, inclusive depois de carregar.
local function jogar_um_pouco(motor)
  local andamento = motor.jogadores.ana.andamentos.ferreiro
  if andamento.etapa == "conversa" then
    motor:aconteceu("ana", "respondeu", "ferreiro", "sim")
  elseif andamento.etapa == "juntar" then
    motor:aconteceu("ana", "pegou", "ferro")
  elseif andamento.etapa == "entregar" then
    motor:aconteceu("ana", "falou", "ferreiro")
  end
  motor:tique(1)
end

teste("salvar e carregar em qualquer ponto não muda o prêmio", function()
  for corte = 0, 30 do
    local motor = novo_motor()
    assert(motor:instalar(FERREIRO, "ferreiro"))
    motor:receber("ana")
    motor:comecar("ana", "ferreiro")
    motor:tique(0)
    local passos = 0
    while motor.jogadores.ana.andamentos.ferreiro do
      if passos == corte then
        local texto = salvar.para_texto(motor:retrato("ana"))
        motor = novo_motor() -- o programa fechou: nada da memória sobrou
        assert(motor:instalar(FERREIRO, "ferreiro"))
        motor:receber("ana", assert(salvar.de_texto(texto)))
        motor:tique(0)
      end
      jogar_um_pouco(motor)
      passos = passos + 1
      assert(passos < 100, "a missão não anda")
    end
    igual(motor.jogadores.ana.bolsa.ouro, 50)
    igual(motor.jogadores.ana.bolsa.espada, 1)
  end
end)

teste("nenhuma missão escapa do cercado", function()
  local ataques = {
    "os.execute('ls')", "io.open('x')", "require('motor.motor')", "load('return 1')", "_G.print(1)",
    "debug.getinfo(1)", "getmetatable('').__index = nil", "coroutine.yield()", "contador = 1",
    "while true do end", "local t = {} while true do t[#t + 1] = {} end", "local s = ('x'):rep(3)",
    "local function f() return 1 + f() end f()", "local t = {} while true do table.insert(t, 1, 1) end",
  }
  for _, ataque in ipairs(ataques) do
    local antes = os.clock()
    local valor, motivo = cercado.abrir(ataque .. " return 'passou'", "ataque")
    assert(valor == nil and motivo, "passou: " .. ataque)
    assert(os.clock() - antes < 0.5, "demorou: " .. ataque)
  end
  assert(not cercado.abrir(string.dump(function() end), "bytecode"))
end)

teste("missão que quebra não para as outras, e a troca a conserta", function()
  local motor, tela = novo_motor()
  local ruim = missao("ruim", "a = { roteiro = function(m) m.de('ouro', 5) return nada.x end }")
  assert(motor:instalar(ruim, "ruim"))
  assert(motor:instalar(FERREIRO, "ferreiro"))
  motor:receber("ana")
  motor:comecar("ana", "ruim")
  motor:comecar("ana", "ferreiro")
  motor:tique(0)
  igual(#tela.avisos, 1)
  igual(#tela.falas, 2)
  igual(motor.jogadores.ana.bolsa.ouro, nil)
  assert(motor:instalar((string.gsub(ruim, "nada.x", "'fim'")), "ruim"))
  motor:tique(0)
  igual(motor.jogadores.ana.bolsa.ouro, 5)
end)

teste("troca ruim é recusada e a antiga continua", function()
  local motor = novo_motor()
  local boa = missao("m", "a = { junte = { evento = 'pegou', alvo = 'ferro', quantos = 5 }, depois = 'fim' }")
  assert(motor:instalar(boa, "m"))
  motor:receber("ana")
  motor:comecar("ana", "m")
  motor:aconteceu("ana", "pegou", "ferro")
  motor:tique(0)
  assert(not motor:instalar("return {", "m"))
  assert(not motor:instalar((string.gsub(boa, "'fim'", "'fin'")), "m"))
  local renomeada = string.gsub(string.gsub(boa, "a = {", "b = {"), "comeca = 'a'", "comeca = 'b'")
  local _, erros = motor:instalar(renomeada, "m")
  assert(string.find(erros[1], "sumiu", 1, true))
  igual(motor.jogadores.ana.andamentos.m.conta, 1)
  assert(motor:instalar((string.gsub(boa, "quantos = 5", "quantos = 2")), "m"))
  motor:aconteceu("ana", "pegou", "ferro")
  motor:tique(0)
  igual(motor.jogadores.ana.feitas.m, true)
end)

teste("círculo de eventos não trava o tique", function()
  local motor = novo_motor()
  assert(motor:instalar(missao("eco", [[a = { roteiro = function(m)
    m.avise("eco", "x") m.aguarde("eco", "x") return "a" end }]]), "eco"))
  motor:receber("ana")
  motor:comecar("ana", "eco")
  for _ = 1, 3 do
    igual(motor:tique(0), 1000)
  end
end)

teste("arquivo estragado nunca é aceito", function()
  local texto = salvar.para_texto({ nome = "ana", bolsa = { ouro = 50, peso = 1.5 }, feitas = { a = true } })
  igual(salvar.de_texto(texto).bolsa.peso, 1.5)
  for i = 1, #texto do
    igual(salvar.de_texto(string.sub(texto, 1, i - 1)), nil)
    local trocado = string.char(string.byte(texto, i) ~ 1)
    igual(salvar.de_texto(string.sub(texto, 1, i - 1) .. trocado .. string.sub(texto, i + 1)), nil)
  end
end)

teste("disco cheio avisa e o salvo anterior sobrevive", function()
  local caminho = salvar.caminho(PASTA, "../ana")
  igual(caminho, PASTA .. "/%2E%2E%2Fana.salvo")
  assert(salvar.gravar(caminho, { ouro = 1 }))
  assert(os.execute("ln -sf /dev/full '" .. caminho .. ".novo'"))
  igual(salvar.gravar(caminho, { ouro = 2 }), nil)
  igual(salvar.abrir(caminho).ouro, 1)
  os.remove(caminho .. ".novo")
  assert(salvar.gravar(caminho, { ouro = 3 }))
  local arquivo = assert(io.open(caminho, "wb")) -- alguém mexeu no arquivo
  arquivo:write("ouro = 999999")
  arquivo:close()
  local valor, aviso = salvar.abrir(caminho)
  igual(valor.ouro, 1)
  assert(aviso)
  os.remove(caminho)
  os.remove(caminho .. ".antes")
end)

os.exit(falhas == 0)
```

### Salvar em qualquer ponto

O primeiro teste joga a missão do ferreiro 31 vezes. Em cada uma, ele “fecha o jogo” num passo diferente: joga o motor fora, cria outro e carrega o retrato. No fim, a bolsa precisa ter 50 de ouro e uma espada, **sempre**.

A função `jogar_um_pouco` decide o que fazer olhando a etapa. Se seguisse uma lista fixa de comandos, ela se perderia ao recomeçar uma conversa.

### Testar os testes

Um teste que nunca falha pode não estar olhando nada. Tiramos proteções, uma por vez, e rodamos:

| O que tiramos | Quem reclamou |
| --- | --- |
| A troca da metatabela dos textos | Nenhuma missão escapa do cercado |
| O prêmio só no fim da etapa | Missão que quebra não para as outras |
| O limite de tarefas por tique | O círculo de eventos, que não terminou mais |
| O salvo anterior | Disco cheio avisa |
| A conta de `junte` no salvo | Salvar e carregar em qualquer ponto |

A primeira linha teve história. O teste original pedia um texto de 10 GB, a máquina se recusava, e ele passava **pelo motivo errado**. Trocamos por `('x'):rep(3)`, que só falha se a porta estiver fechada mesmo.

```bash
mkdir -p /tmp/salvos-de-teste
PASTA_DE_TESTE=/tmp/salvos-de-teste lua testes/testes.lua
```

```text
ok      salvar e carregar em qualquer ponto não muda o prêmio
ok      nenhuma missão escapa do cercado
ok      missão que quebra não para as outras, e a troca a conserta
ok      troca ruim é recusada e a antiga continua
ok      círculo de eventos não trava o tique
ok      arquivo estragado nunca é aceito
ok      disco cheio avisa e o salvo anterior sobrevive
```

Tudo leva 0,05 segundo. O teste do disco cheio usa o `/dev/full`, que só existe no Linux.

## A entrega

O motor são oito arquivos `.lua`, sem dependência. Para usar no seu jogo, copie a pasta `motor/`, escreva uma tela com três funções e chame `tique` no laço principal.

No LÖVE, a tela desenha o balão de fala, `love.update(dt)` chama `motor:tique(dt)`, e os salvos vão para a pasta que o `love.filesystem` indica. Não montamos essa versão, e o LÖVE usa a LuaJIT, que pede adaptação no cercado.

## Antes de publicar

- [ ] Todas as missões passam por `instalar` num teste, antes de cada versão
- [ ] Os avisos de `tela:avisar` chegam a você, com o nome da missão
- [ ] Um salvo de cada versão já publicada, guardado e aberto nos testes
- [ ] O pior quadro medido no computador mais fraco que você quer atender
- [ ] Salvos gravados aos poucos, e todos ao fechar
- [ ] Missões de estranhos só com teto de memória, em processo separado

## Para ir além

1. **Missão em grupo.** Três jogadores juntam dez ferros somados. Decida onde mora a conta e o que acontece quando um deles sai.
2. **Mapa das etapas.** Escreva um programa que lê uma missão e desenha as etapas e os caminhos. Aponte as que ninguém alcança.
3. **Versão do salvo.** O campo `formato` já existe e ninguém o usa. Mude o desenho da bolsa e escreva a conversão do formato 1 para o 2.

> [!nao] Testar só o caminho feliz
>
> Jogar a missão do começo ao fim, uma vez, prova pouco. Quem joga fecha a janela no meio, responde fora de hora e pega ferro antes de falar com o ferreiro. Os defeitos moram nesses caminhos.

> [!atencao] O que ficou de fora
>
> Não há tradução das falas, missão em grupo, editor visual nem rede. A queda de energia não foi testada, e nenhum jogo publicado usou este motor. Ele é um bom começo, com os perigos conhecidos à vista.
