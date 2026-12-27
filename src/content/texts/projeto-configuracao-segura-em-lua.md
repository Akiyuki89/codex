> [!definicao]
>
> A Lua nasceu também para **descrever configurações**. Neste projeto, o seu programa lê um `config.lua` escrito por outra pessoa, sem dar a ela acesso ao computador e sem confiar no que veio.

> [!analogia] A encomenda do bolo
>
> O cliente preenche o pedido: sabor, tamanho, a frase. Não disse o recheio? Vai o **da casa**. Pediu quarenta andares? O confeiteiro **recusa e explica**. E o cliente fica no balcão: ninguém entra na cozinha. Fechado o pedido, ele é plastificado.

```animacao
encomenda-do-bolo-lua
```

## O que queremos aceitar

```lua config.lua
-- a loja da Ana
local minuto = 60

titulo = "Loja da Ana"
porta = 8080
cache = { ligado = true, segundos = 5 * minuto }
```

Parece um arquivo de configuração comum. Mas tem comentário, uma conta e uma variável. É a vantagem sobre o [JSON](/conceitos/json-em-lua).

## 1. O formulário: padrões e regras

```lua regras.lua
local function inteiro(menor, maior)
  return function(v)
    return math.type(v) == "integer" and v >= menor and v <= maior,
      "um inteiro de " .. menor .. " a " .. maior
  end
end

local function do_tipo(nome)
  return function(v)
    return type(v) == nome, nome
  end
end

return {
  titulo = { padrao = "Sem título", regra = do_tipo("string") },
  porta = { padrao = 3000, regra = inteiro(1, 65535) },
  cache = {
    campos = {
      ligado = { padrao = false, regra = do_tipo("boolean") },
      segundos = { padrao = 60, regra = inteiro(1, 86400) },
    },
  },
}
```

Cada regra devolve duas coisas: se passou e **o que era esperado**. A segunda vai para a mensagem de erro.

## 2. O balcão: rodar no cercado

```lua carregar.lua
local REGRAS = require("regras")
local LIMITE = 100000

local function rodar(texto, nome)
  local dados = {}
  local f, erro = load(texto, "@" .. nome, "t", dados)
  if not f then return nil, erro end

  local co = coroutine.create(f)
  debug.sethook(co, function() error("demorou demais", 0) end, "", LIMITE)
  local certo, falha = coroutine.resume(co)
  if not certo then return nil, falha end
  return dados
end

local function conferir(dados, campos, caminho)
  local pronto = {}
  for nome in pairs(dados) do
    if not campos[nome] then
      return nil, "não conheço o campo " .. caminho .. tostring(nome)
    end
  end
  for nome, campo in pairs(campos) do
    local valor, erro = dados[nome], nil
    if campo.campos then
      if valor ~= nil and type(valor) ~= "table" then
        return nil, caminho .. nome .. " precisa ser uma tabela"
      end
      valor, erro = conferir(valor or {}, campo.campos, caminho .. nome .. ".")
      if not valor then return nil, erro end
    elseif valor == nil then
      valor = campo.padrao
    else
      local certo, esperado = campo.regra(valor)
      if not certo then
        return nil, caminho .. nome .. " precisa ser " .. esperado
          .. ", e veio " .. tostring(valor)
      end
    end
    pronto[nome] = valor
  end
  return pronto
end

local function travar(tabela)
  for nome, valor in pairs(tabela) do
    if type(valor) == "table" then tabela[nome] = travar(valor) end
  end
  return setmetatable({}, {
    __index = tabela,
    __newindex = function(_, nome)
      error("a configuração não muda: " .. tostring(nome), 2)
    end,
    __pairs = function() return pairs(tabela) end,
    __metatable = false,
  })
end

return function(caminho)
  local arquivo, erro = io.open(caminho, "r")
  if not arquivo then return nil, erro end
  local texto = arquivo:read("a")
  arquivo:close()

  local dados, falha = rodar(texto, caminho)
  if not dados then return nil, falha end
  local pronto, problema = conferir(dados, REGRAS, "")
  if not pronto then return nil, caminho .. ": " .. problema end
  return travar(pronto)
end
```

São três etapas, uma função para cada:

**Da encomenda ao bolo**

```fluxo
rodar: executa num ambiente vazio, com limite
conferir: recusa o estranho e completa o que falta
travar: entrega uma tabela que não muda
```

O truque está em `rodar`. As globais do arquivo, como `porta = 8080`, não viram globais do programa: elas caem na tabela `dados`, que é o [ambiente](/conceitos/ambientes-em-lua) dado ao `load`.

## 3. Usar

```lua main.lua
local carregar = require("carregar")

local config, erro = carregar(arg[1] or "config.lua")
if not config then
  io.stderr:write("configuração recusada: ", erro, "\n")
  os.exit(1)
end

print(config.titulo, config.porta, config.cache.segundos)
print(pcall(function() config.porta = 1 end))
```

```bash
lua main.lua
```

```text
Loja da Ana    8080    300
false    main.lua:10: a configuração não muda: porta
```

## 4. Tentar enganar

Cinco arquivos com problema, um de cada tipo:

```bash
echo 'prota = 80' > erro1.lua
echo 'porta = "oitenta"' > erro2.lua
echo 'cache = { segundos = 0 }' > erro3.lua
echo 'os.execute("rm -rf pasta")' > erro4.lua
echo 'while true do end' > erro5.lua
for n in 1 2 3 4 5; do lua main.lua erro$n.lua; done
```

```text
configuração recusada: erro1.lua: não conheço o campo prota
configuração recusada: erro2.lua: porta precisa ser um inteiro de 1 a 65535, e veio oitenta
configuração recusada: erro3.lua: cache.segundos precisa ser um inteiro de 1 a 86400, e veio 0
configuração recusada: erro4.lua:1: attempt to index a nil value (global 'os')
configuração recusada: demorou demais
```

Cada recusa diz **onde** e **por quê**. O nome trocado, `prota`, é o erro mais comum. Se fosse aceito calado, a pessoa passaria a tarde sem entender por que a porta não muda.

## Agora é com você

1. Deixe o arquivo ler variáveis de ambiente, com uma função `env("NOME", "padrão")` posta no cercado.
2. Junte **todos** os problemas numa lista, em vez de parar no primeiro.
3. Quando o nome for desconhecido, mostre quais existem.

> [!nao] A função posta no cercado aparece
>
> Se você puser `env` direto em `dados`, o `conferir` vai achar um campo desconhecido. Coloque-a no `__index` de uma [metatabela](/conceitos/index-e-newindex-em-lua) de `dados`: ela pode ser lida, e não aparece no `pairs`.

> [!atencao] Para a sua equipe ou para o mundo
>
> O limite conta instruções, e não protege de um texto gigante criado por uma função em C. Para arquivos da sua equipe, isto basta. Para arquivos de estranhos, leia [sandbox](/conceitos/sandbox-em-lua) até o fim.
