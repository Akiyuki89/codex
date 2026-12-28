> [!definicao]
>
> O **tique** é um passo do motor. O jogo o chama a cada quadro, umas 60 vezes por segundo. Cada tique tem um orçamento pequeno de tempo, porque a tela precisa ser desenhada logo depois.

> [!analogia] O varal de lembretes
>
> Os lembretes ficam presos num varal, **o mais urgente na ponta**. Para saber se há algo a fazer, você olha **um papel só**. Se o primeiro é às cinco e são três, os outros quarenta também podem esperar. Ninguém relê o varal inteiro.

```animacao
varal-de-lembretes-lua
```

## A agenda

```lua motor/agenda.lua
--- Quem deve acordar, e quando. O próximo está sempre no topo (heap binário).
local Agenda = {}
Agenda.__index = Agenda

function Agenda.nova()
  return setmetatable({ n = 0 }, Agenda)
end

local function antes(a, b)
  if a.quando ~= b.quando then
    return a.quando < b.quando
  end
  return a.ordem < b.ordem -- empate: quem marcou primeiro acorda primeiro
end

function Agenda:marcar(quando, quem, vez)
  self.ordem = (self.ordem or 0) + 1
  local item = { quando = quando, ordem = self.ordem, quem = quem, vez = vez }
  self.n = self.n + 1
  local i = self.n
  while i > 1 and antes(item, self[i // 2]) do
    self[i] = self[i // 2]
    i = i // 2
  end
  self[i] = item
end

--- Tira e devolve o primeiro que já venceu, ou nil.
function Agenda:vencida(agora)
  local topo = self[1]
  if not topo or topo.quando > agora then
    return nil
  end
  local ultimo = self[self.n]
  self[self.n] = nil
  self.n = self.n - 1
  if self.n > 0 then
    local i = 1
    while true do
      local filho = i * 2
      if filho < self.n and antes(self[filho + 1], self[filho]) then
        filho = filho + 1
      end
      if filho > self.n or not antes(self[filho], ultimo) then
        break
      end
      self[i] = self[filho]
      i = filho
    end
    self[i] = ultimo
  end
  return topo
end

return Agenda
```

Isto é um **heap binário**: uma lista em que cada item é mais urgente que os dois “filhos” dele, nas posições `2i` e `2i + 1`. O primeiro é sempre o próximo a vencer. Pôr ou tirar um item mexe em poucas posições: com um milhão de lembretes, são umas vinte trocas.

O campo `ordem` resolve empates. Sem ele, duas missões que vencem no mesmo instante poderiam trocar de lugar de uma execução para outra.

## O motor

```lua motor/motor.lua
--- O motor de missões. Não conhece tela, arquivo nem relógio: tudo isso chega de fora.
local Agenda = require("motor.agenda")
local etapas = require("motor.etapas")
local retrato = require("motor.retrato")

local Motor = {
  instalar = require("motor.troca"),
  retrato = retrato.tirar,
  receber = retrato.por,
}
Motor.__index = Motor

local POR_TIQUE = 1000 -- tarefas por tique. O que passar disso fica para o próximo

--- `tela` tem diga(jogador, quem, texto), pergunte(jogador, texto, opcoes) e avisar(texto).
function Motor.novo(tela)
  return setmetatable({
    tela = tela,
    relogio = 0,
    missoes = {},
    jogadores = {},
    agenda = Agenda.nova(),
    fila = {},
    comeco = 1,
    fim = 0,
  }, Motor)
end

function Motor:enfileirar(tarefa)
  self.fim = self.fim + 1
  self.fila[self.fim] = tarefa
end

--- O jogo conta o que aconteceu. Nada roda aqui: a notícia espera o próximo tique.
function Motor:aconteceu(nome, evento, alvo, valor)
  self:enfileirar({ jogador = self.jogadores[nome], chave = evento .. " " .. alvo, valor = valor })
end

--- Acorda quem ainda espera por isso. O pcall garante que uma missão nunca derruba o jogo.
function Motor:tentar(espera, valor)
  local andamento = espera.quem
  if andamento.vez ~= espera.vez or not andamento.jogador.dentro then
    return
  end
  local ok, erro = pcall(etapas.acordar, self, andamento, valor)
  if not ok then
    etapas.quebrar(self, andamento, erro)
  end
end

--- Um passo do jogo. Devolve quantas tarefas fez.
function Motor:tique(segundos)
  self.relogio = self.relogio + segundos
  for _ = 1, POR_TIQUE do
    local item = self.agenda:vencida(self.relogio)
    if not item then
      break
    end
    self:enfileirar(item)
  end
  local feitas = 0
  while self.comeco <= self.fim and feitas < POR_TIQUE do
    local tarefa = self.fila[self.comeco]
    self.fila[self.comeco] = nil
    self.comeco = self.comeco + 1
    feitas = feitas + 1
    if tarefa.quem then
      self:tentar(tarefa, tarefa.valor)
    elseif tarefa.jogador then
      -- A lista sai do lugar antes de ser lida: quem quiser ouvir de novo entra numa lista nova.
      local lista = tarefa.jogador.ouvintes[tarefa.chave] or {}
      tarefa.jogador.ouvintes[tarefa.chave] = nil
      for _, espera in ipairs(lista) do
        self:tentar(espera, tarefa.valor)
      end
    end
  end
  return feitas
end

function Motor:comecar(nome, id)
  local jogador, m = self.jogadores[nome], self.missoes[id]
  if not m or jogador.andamentos[id] or jogador.feitas[id] then
    return false
  end
  for _, antes in ipairs(m.precisa) do
    if not jogador.feitas[antes] then
      return false
    end
  end
  local andamento = { id = id, jogador = jogador, vez = 0, dados = {} }
  jogador.andamentos[id] = andamento
  etapas.entrar(self, andamento, m.comeca)
  return true
end

function Motor:sair(nome)
  self.jogadores[nome].dentro = false
  self.jogadores[nome] = nil
end

return Motor
```

`aconteceu` só põe na fila. Assim, uma missão que avisa outra no meio do próprio código nunca a executa ali dentro. Tudo roda no tique, em ordem de chegada.

As três primeiras linhas de `Motor` buscam funções em outros arquivos. Para quem usa, continua sendo `motor:instalar(...)`.

### A lista sai antes de ser lida

Quando ana pega um ferro, o motor tira a lista `"pegou ferro"` do lugar e só depois a percorre. Quem ainda precisa de mais ferro entra numa lista **nova**. Percorrer e mudar a mesma tabela ao mesmo tempo é receita para pular itens.

As listas são de cada jogador. Ninguém olha as missões do vizinho, e quando ele sai, as listas dele vão junto.

### O orçamento

Duas missões que se avisam em círculo nunca esvaziariam a fila. O limite de mil tarefas por tique garante que o jogo continue desenhando.

E ele serve para mais uma coisa, que só a medição mostrou. Quando 20 mil jogadores entraram juntos numa etapa de 5 segundos, as 20 mil esperas venceram **no mesmo quadro**:

| Versão | Pior quadro |
| --- | --- |
| Limite de 10 mil tarefas, agenda sem limite | 43 ms |
| Limite de mil tarefas, agenda sem limite | 34 ms |
| Limite de mil nos dois | 3 e 4 ms |

Um quadro tem 16 ms. O primeiro caso é um tranco visível. No último, a última pessoa recebe o aviso um terço de segundo depois, e ninguém nota.

### O `pcall`

Erros dentro do roteiro já param na corrotina. O `pcall` cuida do resto: um defeito no próprio motor, provocado por uma missão esquisita. A regra é que **uma missão nunca derruba o jogo**.

> [!sim] Aviso para quem saiu
>
> `aconteceu` com um jogador que não está no mundo não dá erro, e a notícia é descartada. Foi uma escolha: num servidor, isso acontece todo dia, entre a pessoa cair e o jogo perceber.

> [!nao] Percorrer com `pairs` e contar com a ordem
>
> `pairs` não promete ordem nenhuma. Se a ordem importa, use uma lista e `ipairs`, como aqui. Um defeito que só aparece de vez em quando custa muito mais do que uma lista.

> [!atencao] Não espere precisão de relógio
>
> O tempo só anda no tique. Uma espera de 5 segundos vence no primeiro tique **depois** disso, e pode atrasar mais se a fila estiver cheia. Para missão, tanto faz. Para música ou luta, não serve.
