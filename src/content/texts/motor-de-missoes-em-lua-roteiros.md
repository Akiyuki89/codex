> [!definicao]
>
> Um **roteiro** é uma função que roda dentro de uma **corrotina**. Ela pode parar no meio com `coroutine.yield` e depois continuar da linha seguinte, com todas as variáveis no lugar.

> [!analogia] A consulta e o exame
>
> O médico ouve você e pede um exame de sangue. Ele não fica parado olhando para a porta até o resultado sair: **anota na ficha** o que falta e chama o próximo. Dias depois você volta com o papel, ele abre a ficha e continua **do ponto em que parou**.

```animacao
consulta-e-exame-lua
```

## O caminho de uma pergunta

**m.pergunte("Você ajuda?")**

```fluxo
A tela mostra a pergunta
O roteiro para e entrega ao motor o texto "respondeu ferreiro"
O motor anota: esta missão espera por isso
Passam-se segundos ou horas
O jogo avisa que ana respondeu "sim"
O motor continua a corrotina, e pergunte devolve "sim"
```

Para quem escreve a missão, `m.pergunte` é uma função comum que demora.

## O código

```lua motor/etapas.lua
--- A vida de uma missão em andamento: entrar numa etapa, esperar, concluir.
local cercado = require("motor.cercado")

local etapas = {}

local function ouvir(jogador, chave, andamento)
  local lista = jogador.ouvintes[chave] or {}
  jogador.ouvintes[chave] = lista
  lista[#lista + 1] = { quem = andamento, vez = andamento.vez }
end

function etapas.quebrar(motor, andamento, motivo)
  andamento.quebrada = true
  andamento.vez = andamento.vez + 1
  motor.tela:avisar(string.format("%s parou em %s/%s: %s", andamento.jogador.nome, andamento.id, andamento.etapa, motivo))
end

--- O que um roteiro pode pedir. As funções que esperam devolvem o controle ao motor.
function etapas.ferramentas(motor, andamento)
  local jogador = andamento.jogador
  return {
    dados = andamento.dados,
    diga = function(quem, texto)
      motor.tela:diga(jogador.nome, quem, texto)
    end,
    pergunte = function(texto, opcoes)
      motor.tela:pergunte(jogador.nome, texto, opcoes)
      return coroutine.yield("respondeu " .. andamento.id)
    end,
    aguarde = function(evento, alvo)
      return coroutine.yield(evento .. " " .. alvo)
    end,
    espere = function(segundos)
      assert(math.type(segundos), "espere pede um número de segundos")
      coroutine.yield(segundos)
    end,
    de = function(coisa, quantos)
      assert(math.type(quantos), "de pede uma quantidade")
      andamento.premios[#andamento.premios + 1] = { coisa, quantos }
    end,
    avise = function(evento, alvo)
      motor:aconteceu(jogador.nome, evento, alvo)
    end,
    tem = function(coisa)
      return jogador.bolsa[coisa] or 0
    end,
  }
end

function etapas.entrar(motor, andamento, etapa)
  andamento.vez = andamento.vez + 1 -- quem esperava pela etapa anterior deixa de valer
  andamento.etapa, andamento.conta, andamento.ate = etapa, 0, nil
  andamento.premios, andamento.corrotina, andamento.quebrada = {}, nil, nil
  andamento.jogador.mudou = true
  etapas.preparar(motor, andamento)
end

--- Põe a etapa para esperar o que ela espera. Também é usada ao carregar um jogo salvo.
function etapas.preparar(motor, andamento)
  local etapa = motor.missoes[andamento.id].etapas[andamento.etapa]
  if etapa.junte then
    ouvir(andamento.jogador, etapa.junte.evento .. " " .. etapa.junte.alvo, andamento)
  elseif etapa.espere then
    andamento.ate = andamento.ate or motor.relogio + etapa.espere
    motor.agenda:marcar(andamento.ate, andamento, andamento.vez)
  else
    andamento.corrotina = coroutine.create(etapa.roteiro)
    motor:enfileirar({ quem = andamento, vez = andamento.vez, valor = etapas.ferramentas(motor, andamento) })
  end
end

--- Fecha a etapa: prêmio e mudança acontecem juntos, e só aqui.
function etapas.concluir(motor, andamento, proxima)
  local jogador = andamento.jogador
  local m = motor.missoes[andamento.id]
  local etapa = m.etapas[andamento.etapa] or {}
  proxima = m.antigos[proxima] or proxima or etapa.depois
  if proxima ~= "fim" and not m.etapas[proxima] then
    return etapas.quebrar(motor, andamento, string.format("a próxima etapa, '%s', não existe", proxima))
  end
  for coisa, quantos in pairs(etapa.premio or {}) do
    jogador.bolsa[coisa] = (jogador.bolsa[coisa] or 0) + quantos
  end
  for _, premio in ipairs(andamento.premios) do
    jogador.bolsa[premio[1]] = (jogador.bolsa[premio[1]] or 0) + premio[2]
  end
  if proxima == "fim" then
    jogador.andamentos[andamento.id] = nil
    jogador.feitas[andamento.id] = true
    jogador.mudou = true
    andamento.vez = andamento.vez + 1
  else
    etapas.entrar(motor, andamento, proxima)
  end
end

function etapas.acordar(motor, andamento, valor)
  if andamento.corrotina then
    local ok, pedido = cercado.continuar(andamento.corrotina, valor)
    if not ok then
      etapas.quebrar(motor, andamento, pedido)
    elseif coroutine.status(andamento.corrotina) == "dead" then
      etapas.concluir(motor, andamento, pedido)
    elseif type(pedido) == "number" then
      motor.agenda:marcar(motor.relogio + pedido, andamento, andamento.vez)
    else
      ouvir(andamento.jogador, pedido, andamento)
    end
    return
  end
  local junte = motor.missoes[andamento.id].etapas[andamento.etapa].junte
  if junte then
    andamento.conta = andamento.conta + 1
    andamento.jogador.mudou = true
    if andamento.conta < junte.quantos then
      return ouvir(andamento.jogador, junte.evento .. " " .. junte.alvo, andamento)
    end
  end
  etapas.concluir(motor, andamento)
end

return etapas
```

### `ferramentas`: a caixa do roteiro

Cada missão recebe a sua tabela `m`. Três funções param a corrotina: `pergunte`, `aguarde` e `espere`. Elas entregam ao motor **o que esperam**: um texto como `"falou ferreiro"` ou um número de segundos. É o único jeito de uma missão falar com o motor.

### `concluir`: tudo ou nada

O `m.de("ouro", 5)` não mexe na bolsa. Ele anota numa lista. A bolsa só muda em `concluir`, junto com a troca de etapa.

Imagine o contrário. O roteiro dá 50 de ouro, e em seguida pergunta alguma coisa. A pessoa fecha o jogo antes de responder. Ao voltar, a etapa recomeça e dá **mais 50**. Em poucos minutos alguém descobre e fica rico.

### `vez`: avisos atrasados

Cada mudança de etapa soma 1 em `vez`. Quem anota uma espera anota junto a vez daquele momento. Quando o aviso chega, o motor compara: se a vez mudou, aquilo era para uma etapa que já passou, e é ignorado.

Sem isso, uma espera de 60 segundos criada numa etapa antiga poderia encerrar a etapa nova no meio.

### `preparar`: pela fila

Uma etapa de roteiro não começa na hora. Ela entra na fila do motor. Se começasse na hora, uma etapa que termina logo chamaria a próxima, que chamaria a próxima, e um círculo de etapas acabaria com a pilha da Lua.

### O fim do `acordar`

Aqui caem as etapas sem código. `junte` soma e volta a ouvir até chegar ao número. `espere` só chega aqui quando o tempo venceu, e conclui.

> [!sim] Uma variável fora da função é de todos
>
> Escrever `local vezes = 0` no topo do arquivo da missão cria **uma** variável para todos os jogadores, e ela some ao fechar o jogo. O que é de cada um vai em `m.dados`.

> [!nao] Fazer a etapa inteira em código
>
> Dá para contar ferros com um `for` e três `m.aguarde` dentro de um roteiro. Só que, ao carregar o jogo, a contagem recomeça do zero, porque a corrotina se perdeu. `junte` guarda a conta no salvo. Use roteiro para conversa e dados para o que demora.

> [!atencao] Uma corrotina por conversa
>
> Uma corrotina parada ocupa perto de 1 KB. Por isso as etapas `junte` e `espere` não criam nenhuma, e só quem está no meio de uma conversa paga esse preço.
