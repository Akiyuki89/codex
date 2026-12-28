> [!definicao]
>
> **Salvar** é transformar o estado do jogo em texto que sobrevive ao programa. O trabalho está em escolher **o que é estado**. Aqui são a bolsa, as missões feitas e, em cada missão aberta, a etapa, a conta, o tempo que falta e o caderninho `dados`.

> [!analogia] A luz acabou no teatro
>
> No meio da peça, a luz cai. Quando volta, ninguém tenta retomar da sílaba em que o ator parou. **Recomeçam a cena**. O público revê meio minuto, e tudo faz sentido. Só não pode acontecer de o vilão ser preso duas vezes: o que muda a história fica para **o fim da cena**.

```animacao
luz-no-teatro-lua
```

## Por que recomeçar a etapa

A Lua não oferece um jeito de gravar uma corrotina parada. Há dois caminhos conhecidos:

| Caminho | Ganho | Preço |
| --- | --- | --- |
| Guardar cada resposta e repetir o roteiro inteiro | Volta na linha exata | Mudar uma linha do roteiro estraga os salvos antigos |
| Guardar a etapa e recomeçá-la | O roteiro pode mudar à vontade | A pessoa revê algumas falas |

Ficamos com o segundo, porque trocar missões com o jogo publicado faz parte do plano. E, como o prêmio só sai no fim da etapa, recomeçar nunca paga em dobro.

## Tirar e pôr o retrato

```lua motor/retrato.lua
local etapas = require("motor.etapas")

local retrato = {}

--- O que precisa ir para o disco: só dados, nenhuma corrotina.
function retrato.tirar(motor, nome)
  local jogador = motor.jogadores[nome]
  local andamentos = {}
  for id, a in pairs(jogador.andamentos) do
    andamentos[id] = { etapa = a.etapa, conta = a.conta, dados = a.dados, falta = a.ate and a.ate - motor.relogio }
  end
  return { formato = 1, nome = nome, bolsa = jogador.bolsa, feitas = jogador.feitas, andamentos = andamentos }
end

--- Põe um jogador no mundo, novo ou vindo de um retrato.
function retrato.por(motor, nome, salvo)
  salvo = salvo or { bolsa = {}, feitas = {}, andamentos = {} }
  local jogador = { nome = nome, bolsa = salvo.bolsa, feitas = salvo.feitas, andamentos = {}, ouvintes = {}, dentro = true }
  motor.jogadores[nome] = jogador
  for id, r in pairs(salvo.andamentos) do
    local m = motor.missoes[id]
    local andamento = { id = id, jogador = jogador, vez = 1, dados = r.dados, conta = r.conta, premios = {} }
    andamento.etapa = m and m.antigos[r.etapa] or r.etapa
    andamento.ate = r.falta and motor.relogio + r.falta
    jogador.andamentos[id] = andamento
    if m and m.etapas[andamento.etapa] then
      etapas.preparar(motor, andamento)
    else
      etapas.quebrar(motor, andamento, "essa missão ou etapa não existe mais")
    end
  end
end

return retrato
```

O tempo é guardado como **quanto falta**, e não como a hora do fim. O relógio do motor recomeça do zero a cada vez que o jogo abre.

Uma missão que não existe mais não é apagada. Ela fica parada, com aviso, e volta a andar se alguém a reinstalar. Apagar o progresso de uma pessoa por causa de um arquivo esquecido seria bem pior.

## O arquivo

```lua motor/salvar.lua
--- Guarda e lê jogos salvos. O arquivo tem só dados: ler um deles nunca executa nada.
local salvar = {}

local function escrever(valor, partes, dentro)
  local tipo = math.type(valor) or type(valor)
  if tipo == "string" then
    partes[#partes + 1] = "s" .. #valor .. ":" .. valor
  elseif tipo == "integer" then
    partes[#partes + 1] = "i" .. valor .. ";"
  elseif tipo == "float" then
    partes[#partes + 1] = string.format("f%a;", valor)
  elseif tipo == "boolean" then
    partes[#partes + 1] = valor and "v" or "n"
  elseif tipo == "table" then
    assert(not dentro[valor], "tabela que contém a si mesma")
    dentro[valor] = true
    partes[#partes + 1] = "{"
    for chave, item in pairs(valor) do
      escrever(chave, partes, dentro)
      escrever(item, partes, dentro)
    end
    partes[#partes + 1] = "}"
    dentro[valor] = nil
  else
    error("não sei guardar um valor do tipo " .. tipo)
  end
end

local function ler(texto, i, fundo)
  local letra = string.sub(texto, i, i)
  if letra == "v" or letra == "n" then
    return letra == "v", i + 1
  elseif letra == "s" then
    local dois = string.find(texto, ":", i, true)
    local tamanho = tonumber(string.sub(texto, i + 1, dois - 1))
    return string.sub(texto, dois + 1, dois + tamanho), dois + tamanho + 1
  elseif letra == "i" or letra == "f" then
    local fim = string.find(texto, ";", i, true)
    return assert(tonumber(string.sub(texto, i + 1, fim - 1))), fim + 1
  end
  assert(letra == "{" and fundo < 50, "arquivo torto")
  local tabela, chave = {}, nil
  i = i + 1
  while string.sub(texto, i, i) ~= "}" do
    chave, i = ler(texto, i, fundo + 1)
    tabela[chave], i = ler(texto, i, fundo + 1)
  end
  return tabela, i + 1
end

--- Soma de conferência (Fletcher, em pedaços de 4 bytes).
local function soma(texto)
  local a, b = 1, 0
  texto = texto .. string.rep("\0", -#texto % 4)
  for i = 1, #texto, 4 do
    a = (a + string.unpack("<I4", texto, i)) % 4294967291
    b = (b + a) % 4294967291
  end
  return string.format("%08x%08x", b, a)
end

function salvar.para_texto(valor)
  local partes = {}
  escrever(valor, partes, {})
  local corpo = table.concat(partes)
  return soma(corpo) .. corpo
end

--- Devolve o valor, ou nil e o motivo.
function salvar.de_texto(texto)
  local corpo = string.sub(texto, 17)
  if #texto < 17 or string.sub(texto, 1, 16) ~= soma(corpo) then
    return nil, "arquivo estragado"
  end
  local ok, valor = pcall(ler, corpo, 1, 0)
  if not ok then
    return nil, valor
  end
  return valor
end

--- Nome de jogador vira nome de arquivo sem barra nem ponto: "../x" não sai da pasta.
function salvar.caminho(pasta, nome)
  local seguro = string.gsub(nome, "[^%w]", function(c)
    return string.format("%%%02X", string.byte(c))
  end)
  return pasta .. "/" .. seguro .. ".salvo"
end

local function ler_arquivo(caminho)
  local arquivo, motivo = io.open(caminho, "rb")
  if not arquivo then
    return nil, motivo
  end
  local texto = arquivo:read("a")
  arquivo:close()
  return salvar.de_texto(texto)
end

--- Escreve ao lado e troca de nome no fim. O salvo anterior fica guardado.
function salvar.gravar(caminho, valor)
  local ok, texto = pcall(salvar.para_texto, valor)
  if not ok then
    return nil, texto
  end
  local arquivo, motivo = io.open(caminho .. ".novo", "wb")
  if not arquivo then
    return nil, motivo
  end
  local escreveu, erro = arquivo:write(texto)
  local fechou, erro_ao_fechar = arquivo:close()
  if not (escreveu and fechou) then
    return nil, erro or erro_ao_fechar
  end
  os.rename(caminho, caminho .. ".antes")
  return os.rename(caminho .. ".novo", caminho)
end

function salvar.abrir(caminho)
  local valor, motivo = ler_arquivo(caminho)
  if valor then
    return valor
  end
  local antes = ler_arquivo(caminho .. ".antes")
  if antes then
    return antes, "usei o salvo anterior: " .. motivo
  end
  return nil, motivo
end

return salvar
```

Uma tabela com `nome` e `bolsa` fica assim:

```text
5547756e3e90205d{s4:nomes3:anas5:bolsa{s4:ouroi50;}}
```

Os 16 primeiros caracteres são a soma de conferência. Depois, cada texto diz o próprio tamanho antes: `s5:bolsa`. Não há aspas para fechar nem caractere especial para escapar.

### Por que não usar `load`

O jeito mais curto de salvar em Lua é escrever `return { ouro = 50 }` e ler com `load`. Funciona, e transforma o jogo salvo em **programa**. Quem baixar um salvo da internet roda o que estiver escrito nele. O nosso leitor só conhece dados, e qualquer outra coisa é “arquivo torto”.

### A troca de nome

**Gravar sem perder o que já havia**

```fluxo
Escrever tudo em ana.salvo.novo
Fechar e conferir se deu certo
Renomear ana.salvo para ana.salvo.antes
Renomear ana.salvo.novo para ana.salvo
```

Se o programa cair em qualquer linha, sobra ao menos um arquivo inteiro. Entre os dois últimos passos não existe `ana.salvo`, e por isso `abrir` tenta o `.antes`.

Trocamos o arquivo por um texto qualquer e abrimos o jogo:

```text
Bem-vinda de volta, ana (usei o salvo anterior: arquivo estragado)
```

### O nome vira arquivo

Uma pessoa pode se chamar `../../config`. Sem cuidado, o jogo escreveria fora da pasta. Tudo o que não é letra ou número vira código, e `../bia` é gravado como `%2E%2E%2Fbia.salvo`.

> [!sim] Um arquivo por jogador
>
> Gravar todos num arquivo só parava o jogo por 0,3 segundo, com 20 mil jogadores. Um jogador leva 0,03 milissegundo para virar texto. Grave quem mudou, alguns por quadro.

> [!nao] Achar que a soma impede trapaça
>
> Ela percebe estrago por acidente. Quem quiser se dar ouro pode mudar o valor e refazer a conta, porque o código está no computador dele. Em jogo pela rede, o salvo que vale é o do servidor.

> [!atencao] A energia pode acabar
>
> `close` entrega os dados ao sistema, que os grava um pouco depois. A Lua pura não tem o comando que espera o disco confirmar. Numa queda de energia, dá para perder o último salvo. O `.antes` ajuda, e não é garantia.
