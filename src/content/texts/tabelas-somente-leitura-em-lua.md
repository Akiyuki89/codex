> [!definicao]
>
> Um **proxy** é uma tabela que fica **na frente** de outra e controla o acesso. Com ele se faz uma tabela **somente leitura**: dá para consultar, mas toda tentativa de mudar vira erro.

> [!analogia] A vitrine da joalheria
>
> O colar está atrás do **vidro**. Você olha, compara, lê o preço. Se esticar a mão, encosta no vidro. A joia de verdade está do outro lado, e só o joalheiro tem a chave.

```animacao
vitrine-da-joalheria-lua
```

## O vidro

```lua
local function somente_leitura(t)
  return setmetatable({}, {
    __index = t,
    __newindex = function(_, chave)
      error("não pode alterar '" .. tostring(chave) .. "'", 2)
    end,
  })
end

local config = somente_leitura({ idioma = "pt", volume = 7 })

print(config.idioma)
config.volume = 11
```

```text
pt
lua: main.lua:13: não pode alterar 'volume'
stack traceback:
…
```

A tabela que você recebe está **vazia**, e esse é o truque:

- Ler um campo que não existe aciona o `__index`, que busca na tabela verdadeira.
- Gravar um campo que não existe aciona o `__newindex`, que recusa.

Como ela nunca ganha campos, **toda** gravação cai na armadilha. Se os dados estivessem nela, trocar um campo existente passaria direto.

O `2` no `error` faz a mensagem apontar para a linha de quem tentou mudar, e não para a função do vidro. Isso está em [error](/conceitos/error-em-lua).

## Percorrer através do vidro

Um `pairs` no proxy não acha nada, porque ele está vazio. O `#` funciona se houver `__len`. Ensine os dois:

```lua
local function somente_leitura(t)
  return setmetatable({}, {
    __index = t,
    __newindex = function() error("somente leitura", 2) end,
    __len = function() return #t end,
    __pairs = function() return pairs(t) end,
    __metatable = "trancada",
  })
end

local dias = somente_leitura({ "seg", "ter", "qua" })

print(#dias, dias[2])
for i, dia in ipairs(dias) do io.write(i, "=", dia, " ") end
print()
print(getmetatable(dias))
```

```text
3    ter
1=seg 2=ter 3=qua
trancada
```

O `__metatable` esconde as instruções, para ninguém trocar a fechadura.

## Vigiar em vez de proibir

O mesmo desenho, com um aviso no lugar do erro, mostra quem usa o quê. É ótimo para caçar um defeito:

```lua
local function vigiar(t)
  return setmetatable({}, {
    __index = function(_, k)
      print("leu", k)
      return t[k]
    end,
    __newindex = function(_, k, v)
      print("gravou", k, v)
      t[k] = v
    end,
  })
end

local jogador = vigiar({ vida = 3 })
jogador.vida = jogador.vida - 1
```

```text
leu    vida
gravou    vida    2
```

> [!nao] Não proteja tudo
>
> Cada leitura passa por mais uma etapa. Numa tabela consultada milhões de vezes por segundo, isso pesa. Use no que é compartilhado e delicado, como a configuração geral.

> [!atencao] O vidro só cobre o primeiro nível
>
> `config.tela.largura = 0` passa, porque `config.tela` devolve a tabela **verdadeira** de dentro. Para proteger tudo, o `__index` precisa ser uma função que devolve cada tabela interna também embrulhada.
