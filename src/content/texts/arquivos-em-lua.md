> [!definicao]
>
> Para mexer num arquivo, você o **abre** com `io.open`, lê ou escreve, e o **fecha**. Entre abrir e fechar, você tem na mão um **objeto arquivo**, com métodos como `read` e `write`.

> [!analogia] A torneira e o balde
>
> Abra a torneira, encha o balde, **feche**. Se esquecer aberta, a água continua correndo e uma hora falta. E existe uma torneira perigosa, a do modo `w`: antes de encher, ela **esvazia o balde**.

```animacao
torneira-e-balde-lua
```

## Gravar

```lua
local f <close> = assert(io.open("compras.txt", "w"))
f:write("pão\n")
f:write("leite\n", "ovos\n")
f:close()

local g <close> = assert(io.open("compras.txt", "a"))
g:write("café\n")
g:close()

for linha in io.lines("compras.txt") do
  print(linha)
end
```

```text
pão
leite
ovos
café
```

| Modo | Faz | Se o arquivo não existe |
| --- | --- | --- |
| `"r"` | Lê (é o padrão) | Falha |
| `"w"` | **Apaga tudo** e escreve | Cria |
| `"a"` | Acrescenta no fim | Cria |
| `"r+"` | Lê e escreve por cima | Falha |

Acrescente `b`, como em `"rb"`, para imagens e outros binários. No Windows isso é obrigatório. No Linux, não muda nada.

O `<close>` garante que o arquivo feche mesmo se algo falhar. Ele é da [5.4 em diante](/conceitos/close-em-lua). O `f:close()` explícito, ali, serviu para o texto chegar ao disco antes de abrirmos de novo.

## Ler

Linha a linha, que serve para qualquer tamanho:

```lua
local n = 0
for linha in io.lines("compras.txt") do
  n = n + 1
  print(n, linha)
end
```

```text
1    pão
2    leite
3    ovos
```

Tudo de uma vez, quando o arquivo é pequeno:

```lua
local function ler_tudo(caminho)
  local f, erro = io.open(caminho, "rb")
  if not f then return nil, erro end
  local texto = f:read("a")
  f:close()
  return texto
end

print(#ler_tudo("compras.txt"))
print(ler_tudo("sumiu.txt"))
```

```text
16
nil    sumiu.txt: No such file or directory
```

## O arquivo existe?

A Lua não tem uma função para isso. A resposta mais honesta é **tentar abrir**:

```lua
local function existe(caminho)
  local f = io.open(caminho, "r")
  if f then f:close() end
  return f ~= nil
end

print(existe("main.lua"), existe("fantasma.txt"))
```

```text
true    false
```

Para listar pastas, ver datas ou criar diretórios, instale o pacote [luafilesystem](/conceitos/luarocks-em-lua).

## Gravar sem correr risco

Se a energia cair no meio de um modo `w`, o conteúdo antigo já foi apagado, e o novo está pela metade. A saída é gravar noutro arquivo e **trocar o nome** no fim:

```lua
local function gravar_seguro(caminho, texto)
  local temporario = caminho .. ".tmp"
  local f, erro = io.open(temporario, "wb")
  if not f then return nil, erro end
  f:write(texto)
  f:close()
  return os.rename(temporario, caminho)
end

print(gravar_seguro("notas.txt", "tudo ou nada"))
print(io.open("notas.txt"):read("a"))
```

```text
true
tudo ou nada
```

No Linux e no macOS, a troca de nome substitui o antigo num passo só. No Windows, o `os.rename` falha se o destino já existe.

> [!nao] Não use f antes de conferir
>
> `io.open(x):read()` numa linha só é bonito até o arquivo faltar. No último exemplo isso passou porque o arquivo acabou de ser criado. No seu programa, use `assert` ou trate o `nil`.

> [!atencao] O read dentro do laço
>
> `f:lines()` percorre um arquivo que você mesmo abriu, e **não** o fecha no fim. Já o `io.lines(caminho)` abre e fecha por conta própria, desde que o laço chegue ao final. Saiu com `break` na 5.1? Ele fica aberto. Da 5.4 em diante, fecha.
