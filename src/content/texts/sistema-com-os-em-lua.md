> [!definicao]
>
> `os` é a biblioteca que conversa com o **sistema operacional**: variáveis de ambiente, comandos do terminal, nomes de arquivos e relógio.

> [!analogia] O zelador do prédio
>
> Você mora no apartamento e não mexe na casa de máquinas. Para isso existe o **zelador**: “acenda a luz do corredor”, “tire esse lixo”, “que horas são?”. Ele faz o que você pede, **ao pé da letra**. Por isso, cuidado com bilhetes escritos por estranhos.

```animacao
zelador-do-predio-lua
```

## Variáveis de ambiente

```bash
COR=azul lua -e 'print(os.getenv("COR"), os.getenv("SUMIU"))'
```

```text
azul    nil
```

É o lugar para senhas e endereços que mudam de máquina para máquina. O padrão comum: `local porta = os.getenv("PORTA") or "8080"`. O valor chega sempre como texto.

## Rodar um comando

```lua
local ok, motivo, codigo = os.execute("ls pasta-que-nao-existe 2> /dev/null")
print(ok, motivo, codigo)
```

```text
nil    exit    2
```

O `os.execute` mostra a saída do comando na tela e devolve se deu certo. Na 5.1, ele devolvia só um número.

## Ler a resposta

Para **usar** o que o comando escreveu, o caminho é o `io.popen`:

```lua
local p = assert(io.popen("printf 'sol\\nlua\\n'"))
for linha in p:lines() do
  print("veio:", linha)
end
print(p:close())
```

```text
veio:    sol
veio:    lua
true    exit    0
```

Ele devolve um objeto parecido com um arquivo. O `close` espera o comando terminar e conta como foi.

## Arquivos

```lua
io.open("a.txt", "w"):close()

print(os.rename("a.txt", "b.txt"))
print(os.remove("b.txt"))
print(os.remove("b.txt"))
```

```text
true
true
nil    b.txt: No such file or directory    2
```

| Função | Faz |
| --- | --- |
| `os.remove(caminho)` | Apaga, sem lixeira |
| `os.rename(de, para)` | Renomeia ou move |
| `os.tmpname()` | Dá um nome para um arquivo temporário |
| `os.exit(codigo)` | Encerra o programa. Zero é sucesso |
| `os.clock()` | Segundos de processador usados, para [medir](/conceitos/medir-desempenho-em-lua) |
| `os.time`, `os.date` | [Datas e horas](/conceitos/datas-em-lua) |

## O bilhete do estranho

Este código parece inocente:

```lua
local nome = "foto.png; echo INVADIDO"
os.execute("echo apagando " .. nome)
```

```text
apagando foto.png
INVADIDO
```

O zelador leu **dois** pedidos, porque o `;` separa comandos no terminal. No lugar do `echo` poderia haver algo que apaga a pasta inteira. Se for inevitável usar texto de fora, embrulhe em aspas simples e escape as que vierem dentro:

```lua
local function aspas(s)
  return "'" .. s:gsub("'", "'\\''") .. "'"
end

os.execute("echo apagando " .. aspas("foto.png; echo INVADIDO"))
```

```text
apagando foto.png; echo INVADIDO
```

Agora tudo virou um nome só, esquisito e inofensivo.

> [!sim] Prefira a biblioteca ao comando
>
> `os.remove(x)` é mais seguro e mais portátil que `os.execute("rm " .. x)`. O `rm` nem existe no Windows.

> [!atencao] Nem todo hospedeiro oferece
>
> Roblox e Redis **tiram** essas funções da Lua deles, por segurança. Se `os.execute` for `nil`, não é defeito: é o [cercado](/conceitos/sandbox-em-lua) funcionando.
