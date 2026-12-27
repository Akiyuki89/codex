> [!definicao]
>
> A Lua trata o tempo de duas formas: um **número de segundos** contados desde 1º de janeiro de 1970, com `os.time`, bom para **calcular**; e um **texto ou tabela**, com `os.date`, bom para **mostrar**.

> [!analogia] O quilômetro da estrada
>
> Na estrada, o marco diz “**km 412**”. Para saber a distância entre dois lugares, basta subtrair. Para contar a um amigo, você diz “perto da ponte de Goiana”. O número serve à conta. O nome serve à conversa.

```animacao
marco-da-estrada-lua
```

## O número

```lua
local natal = os.time({ year = 2026, month = 12, day = 25, hour = 12 })
local ano_novo = os.time({ year = 2027, month = 1, day = 1, hour = 12 })

print(natal)
print((ano_novo - natal) / (24 * 60 * 60))
```

```text
1798210800
7.0
```

O primeiro número depende do fuso do computador, então o seu pode ser outro. A diferença entre os dois é sempre 7 dias.

Sem argumento, `os.time()` dá o momento **atual**. A conta com datas é uma subtração, em segundos. Um dia tem 86.400 deles.

## O molde

```lua
local t = os.time({ year = 2026, month = 12, day = 25, hour = 18, min = 5 })

print(os.date("%d/%m/%Y", t))
print(os.date("%H:%M", t))
print(os.date("%Y-%m-%dT%H:%M:%S", t))
```

```text
25/12/2026
18:05
2026-12-25T18:05:00
```

| Letra | Vira | Letra | Vira |
| --- | --- | --- | --- |
| `%d` | Dia, 01 a 31 | `%H` | Hora, 00 a 23 |
| `%m` | Mês, 01 a 12 | `%M` | Minuto |
| `%Y` | Ano, com 4 algarismos | `%S` | Segundo |
| `%A` | Dia da semana, por extenso | `%j` | Dia do ano |

Cuidado com maiúsculas: `%m` é mês e `%M` é minuto.

O `%A` sai em inglês na configuração padrão. Para português, uma tabela resolve:

```lua
local dias = { "domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado" }

local t = os.time({ year = 2026, month = 12, day = 25, hour = 12 })
print(dias[os.date("*t", t).wday])
```

```text
sexta
```

O molde `"*t"` devolve uma **tabela** com `year`, `month`, `day`, `hour`, `min`, `sec`, `wday` e outros.

## Somar dias

Não some 86.400 à mão. Mexa no campo, e o `os.time` acerta mês, ano e bissexto:

```lua
local d = { year = 2026, month = 12, day = 25, hour = 12 }

d.day = d.day + 10
print(os.date("%d/%m/%Y", os.time(d)))

d.day, d.month, d.year = 31, 2, 2028
print(os.date("%d/%m/%Y", os.time(d)))
```

```text
04/01/2027
02/03/2028
```

O dia 35 de dezembro virou 4 de janeiro. E 31 de fevereiro virou 2 de março. Isso serve também para **conferir** uma data: se voltou diferente, ela não existe.

## Ler uma data escrita

Não há função pronta. Use um [padrão](/conceitos/capturas-em-lua):

```lua
local d, m, a = ("25/12/2026"):match("^(%d%d)/(%d%d)/(%d%d%d%d)$")
local t = os.time({ year = a, month = m, day = d, hour = 12 })
print(os.date("%j", t))
```

```text
359
```

> [!sim] Ponha hora 12 quando só o dia importa
>
> Sem o campo `hour`, a Lua já usa meio-dia. Escrever deixa claro, e o meio-dia protege da troca de horário de verão, que acontece de madrugada.

> [!nao] Não guarde a data formatada
>
> Guarde o número, ou o texto `2026-12-25`, que fica na ordem certa quando ordenado. `25/12/2026` ordena pelo dia, e a lista sai embaralhada.

> [!atencao] O fuso muda a resposta
>
> `os.date` usa o fuso **do computador**. O mesmo número mostra horas diferentes em Recife e em Lisboa. Com `!` no começo do molde, sai o horário universal: `os.date("!%H:%M", t)`. Em servidores, guarde e compare em universal.
