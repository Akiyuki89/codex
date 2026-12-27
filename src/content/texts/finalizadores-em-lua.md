> [!definicao]
>
> Um **finalizador** é a função guardada no metamétodo `__gc`. O coletor a chama quando percebe que o objeto **morreu**, para uma última limpeza.

> [!analogia] O porteiro da noite
>
> Quem sai do hotel deveria **devolver a chave** no balcão. Alguns esquecem. De madrugada, o porteiro percorre os quartos vazios, recolhe as chaves e apaga as luzes. Resolve, mas só na ronda dele, e ninguém sabe a que horas passa.

```animacao
ronda-do-porteiro-lua
```

## A ronda

```lua
local quarto = setmetatable({ numero = 12 }, {
  __gc = function(q)
    print("recolhi a chave do quarto", q.numero)
  end,
})

quarto = nil
print("hóspede saiu")
collectgarbage()
print("manhã")
```

```text
hóspede saiu
recolhi a chave do quarto    12
manhã
```

Sem o `collectgarbage()` forçado, a mensagem poderia vir muito depois, ou só no fim do programa.

## A ordem das linhas importa

O `setmetatable` olha se há `__gc` **naquele momento**. Pôr depois não vale:

```lua
local mt = {}
local tarde = setmetatable({}, mt)
mt.__gc = function() print("nunca aparece") end

tarde = nil
collectgarbage()
print("fim")
```

```text
fim
```

Este silêncio já custou muitas horas a muita gente. Preencha a metatabela primeiro. Se a função ainda não existe, ponha `mt.__gc = true` para marcar o lugar, e troque depois.

## close ou gc?

| | `<close>` | `__gc` |
| --- | --- | --- |
| Quando | No fim do bloco, sempre | Quando o coletor passar |
| Ordem | Do último para o primeiro | O último marcado primeiro, dentro da mesma coleta |
| Erro na função | Sobe normalmente | Vira só um aviso |
| Papel | O jeito certo de fechar | Rede de segurança |

Os arquivos da biblioteca `io` têm **os dois**. Você deveria fechar. Se esquecer, o coletor fecha um dia. No meio tempo, o arquivo fica aberto, e o texto pode não ter ido para o disco.

## Os dois juntos no seu objeto

```lua
local mt = {}
mt.__index = mt

function mt:fechar()
  if self.aberto then
    self.aberto = false
    print("fechou", self.nome)
  end
end
mt.__close = mt.fechar
mt.__gc = mt.fechar

local function abrir(nome)
  return setmetatable({ nome = nome, aberto = true }, mt)
end

do
  local a <close> = abrir("porta A")
end
abrir("porta B")
collectgarbage()
```

```text
fechou    porta A
fechou    porta B
```

O campo `aberto` evita fechar duas vezes: a porta A foi fechada no `end`, e o coletor, depois, não repetiu.

> [!sim] Onde ele é indispensável
>
> Em objetos criados por código C, que seguram memória ou conexões **fora** da Lua. O coletor não enxerga o que está lá. Veja [userdata](/conceitos/userdata-em-lua).

> [!nao] Não faça trabalho importante no __gc
>
> Salvar os dados do usuário “quando o objeto morrer” é perder dados. Ele pode rodar tarde, em ordem inesperada, e um erro ali vira apenas um aviso que nem aparece por padrão.

> [!atencao] Versões
>
> Tabelas aceitam `__gc` desde a **5.2**. Na 5.1 e no LuaJIT, só os *userdata* aceitam. No fim normal do programa, a Lua chama os finalizadores que restaram. Com `os.exit()`, só se você pedir: `os.exit(0, true)`.
