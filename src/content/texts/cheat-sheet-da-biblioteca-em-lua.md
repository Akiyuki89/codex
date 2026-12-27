> [!definicao]
>
> Tudo que vem **pronto** na Lua 5.5. A marca **5.5** ou **5.4** diz a partir de qual versão a função existe. O que não tem marca pode ainda faltar na 5.1.

## Funções soltas

| Função | O que faz |
| --- | --- |
| `print(...)` | Mostra valores separados por tabulação |
| `type(v)` | O nome do tipo |
| `tostring(v)`, `tonumber(s, base)` | Converte. `tonumber` devolve `nil` se não der |
| `ipairs(t)`, `pairs(t)`, `next(t, k)` | Percorre em ordem, percorre tudo, o próximo par |
| `select(n, ...)`, `select("#", ...)` | Do argumento `n` em diante, quantos são |
| `error(msg, nivel)`, `assert(v, msg)` | Lança um erro, lança se for falso |
| `pcall(f, ...)`, `xpcall(f, tratador, ...)` | Chama protegido |
| `setmetatable`, `getmetatable` | Põe e lê a metatabela |
| `rawget`, `rawset`, `rawequal`, `rawlen` | Acessa sem passar pelos metamétodos |
| `require(nome)` | Carrega um módulo, uma vez só |
| `load`, `loadfile`, `dofile` | Texto ou arquivo vira função; `dofile` já roda |
| `collectgarbage(opcao)` | Conversa com o coletor de lixo |
| `warn(msg)` **5.4** | Emite um aviso |

E três valores: `_G`, a tabela das globais; `_VERSION`, a versão; `arg`, o que veio do terminal.

## string

```lua
local s = "Lua é leve"
print(#s, s:len(), s:upper(), s:lower())
print(s:sub(1, 3), s:sub(-4), s:reverse():sub(1, 4), ("ab"):rep(3, "-"))
print(s:find("leve"), s:find(".", 1, true), s:match("%a+"))
print(s:gsub("l", "L"), s:byte(1), string.char(76, 117, 97))
print(("%05.1f|%-5s|%5d|%x|%q"):format(3.14159, "a", 42, 255, "oi"))
for palavra in s:gmatch("%S+") do io.write("[", palavra, "]") end
print()
```

```text
11    11    LUA é LEVE    lua é leve
Lua    leve    evel    ab-ab-ab
8    nil    Lua
Lua é Leve    76    Lua
003.1|a    |   42|ff|"oi"
[Lua][é][leve]
```

| Função | O que faz |
| --- | --- |
| `find(s, p, inicio, literal)` | Posições do começo e do fim. `true` desliga os padrões |
| `match`, `gmatch`, `gsub` | Acha, percorre e troca, com [padrões](/conceitos/cheat-sheet-de-padroes-em-lua) |
| `format(f, ...)` | Monta um texto com [formato](/conceitos/string-format-em-lua) |
| `byte`, `char` | Letra vira número, e o contrário |
| `pack`, `unpack`, `packsize` | Valores para bytes e de volta |
| `dump(f)` | A função em [bytecode](/conceitos/bytecode-em-lua) |

## table

```lua
local t = { 30, 10, 20 }
table.sort(t)
table.insert(t, 40)
print(table.concat(t, " "), table.remove(t, 1), table.unpack(t))
table.sort(t, function(a, b) return a > b end)
print(table.concat(t, " "), table.pack(7, nil, 9).n)
print(table.concat(table.move({ 1, 2, 3 }, 1, 3, 2), " "))
```

```text
10 20 30 40    10    20    30    40
40 30 20    3
1 1 2 3
```

| Função | O que faz |
| --- | --- |
| `insert(t, pos, v)`, `remove(t, pos)` | Põe e tira. Sem posição, no fim |
| `concat(t, sep, i, j)` | Junta num texto |
| `sort(t, antes)` | Ordena a própria tabela |
| `pack(...)`, `unpack(t, i, j)` | Valores viram tabela, e o contrário |
| `move(a, i, j, para, b)` | Copia um trecho |
| `create(n, m)` **5.5** | Tabela já com espaço reservado |

## math

```lua
print(math.floor(2.7), math.ceil(2.1), math.floor(2.5 + 0.5))
print(math.max(3, 9, 4), math.min(3, 9), math.abs(-5), math.sqrt(16))
print(math.fmod(-7, 3), -7 % 3, math.tointeger(3.0), math.type(3))
print(math.modf(3.75))
print(math.maxinteger, math.huge, math.ult(1, -1))
print(math.log(8, 2), math.exp(0), math.deg(math.pi), math.rad(180) == math.pi)
```

```text
2    3    3
9    3    5    4.0
-1    2    3    integer
3    0.75
9223372036854775807    inf    true
3.0    1.0    180.0    true
```

| Função | O que faz |
| --- | --- |
| `random()`, `random(n)`, `random(a, b)` | [Sorteia](/conceitos/aleatorio-em-lua): de 0 a 1, de 1 a `n`, de `a` a `b` |
| `randomseed(n)` | Fixa ou renova a semente |
| `sin`, `cos`, `tan`, `asin`, `acos`, `atan(y, x)` | Trigonometria, em **radianos** |
| `frexp(x)`, `ldexp(m, e)` | Separa e junta fração e expoente. Fora do manual na 5.3 e na 5.4, de volta na **5.5** |
| `mininteger`, `maxinteger`, `pi`, `huge` | Valores prontos |

## io e arquivos

| Função | O que faz |
| --- | --- |
| `io.write(...)`, `io.read(formato)` | Escreve sem pular linha, lê do teclado |
| `io.open(nome, modo)` | [Abre](/conceitos/arquivos-em-lua). Falhou: `nil` e o motivo |
| `io.lines(nome)` | Percorre as linhas e fecha no fim |
| `io.popen(comando)` | Lê a saída de outro programa |
| `io.tmpfile()`, `io.type(v)` | Arquivo temporário, é um arquivo? |
| `io.input`, `io.output`, `io.close`, `io.flush` | O arquivo padrão de entrada e de saída |
| `io.stdin`, `io.stdout`, `io.stderr` | Teclado, tela, avisos |

| Modo | Para |
| --- | --- |
| `"r"`, `"w"`, `"a"` | Ler, escrever **apagando**, acrescentar |
| `"r+"`, `"w+"`, `"a+"` | O mesmo, lendo e escrevendo |
| `b` no fim | Arquivo binário, no Windows |

Os formatos de leitura são `"l"`, uma linha; `"L"`, a linha com a quebra; `"n"`, um número; `"a"`, tudo; e um número, tantos bytes. O arquivo aberto tem os métodos `read`, `write`, `lines`, `seek`, `flush`, `setvbuf` e `close`.

## os

```lua
print(os.date("%d/%m/%Y %H:%M", os.time({ year = 2026, month = 12, day = 27, hour = 9 })))
print(os.date("*t", 0).year, os.getenv("NAO_EXISTE"))
print(os.difftime(100, 40))
```

```text
27/12/2026 09:00
1969    nil
60.0
```

| Função | O que faz |
| --- | --- |
| `time(t)`, `date(formato, t)` | Segundos desde 1970, [data](/conceitos/datas-em-lua) em texto |
| `clock()` | Segundos de processador gastos, para medir |
| `getenv(nome)` | Variável de ambiente |
| `execute(comando)`, `exit(codigo)` | Roda um programa, encerra este |
| `remove(nome)`, `rename(de, para)`, `tmpname()` | Arquivos |
| `setlocale(nome)` | Costumes regionais. Raro |

## utf8

```lua
local s = "maçã"
print(#s, utf8.len(s), utf8.char(231, 227))
print(utf8.codepoint(s, 1, -1))
print(s:sub(1, utf8.offset(s, 4) - 1))
for posicao, codigo in utf8.codes(s) do io.write(posicao, ":", codigo, " ") end
print()
```

```text
6    4    çã
109    97    231    227
maç
1:109 2:97 3:231 5:227
```

O `utf8.charpattern` é o padrão que encaixa em uma letra inteira. Mais em [utf8](/conceitos/utf8-em-lua).

## coroutine

| Função | O que faz |
| --- | --- |
| `create(f)`, `wrap(f)` | Cria. Com `wrap`, vira função |
| `resume(co, ...)`, `yield(...)` | Continua, pausa |
| `status(co)` | `suspended`, `running`, `normal` ou `dead` |
| `running()`, `isyieldable()` | Qual é a atual, dá para pausar aqui? |
| `close(co)` **5.4** | Encerra e fecha as variáveis `<close>` |

## debug e package

| Função | O que faz |
| --- | --- |
| `debug.traceback(msg)` | O caminho das chamadas |
| `debug.getinfo(f, "nSl")` | Nome, arquivo e linha |
| `debug.getlocal`, `debug.setlocal` | Lê e troca variáveis locais |
| `debug.getupvalue`, `debug.setupvalue`, `debug.upvalueid`, `debug.upvaluejoin` | O mesmo, para o que a closure guarda |
| `debug.sethook`, `debug.gethook` | Função chamada a cada linha, chamada ou contagem |
| `debug.debug()` | Para e espera comandos |
| `debug.getmetatable`, `debug.setmetatable`, `debug.getregistry`, `debug.getuservalue`, `debug.setuservalue` | Acesso por baixo do pano |
| `package.path`, `package.cpath` | Onde procurar módulos em Lua e em C |
| `package.loaded`, `package.preload` | O que já foi carregado, o que pode ser carregado sem arquivo |
| `package.searchers`, `package.searchpath`, `package.loadlib`, `package.config` | As peças do [require](/conceitos/require-em-lua) |

> [!atencao] Pergunte à própria Lua
>
> `for k in pairs(string) do print(k) end` lista o que há num grupo, na versão que está na sua frente. É a resposta certa quando o programa que hospeda a Lua mudou algo.
