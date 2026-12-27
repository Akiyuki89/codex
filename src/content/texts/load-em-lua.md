> [!definicao]
>
> `load` **compila** um texto com código Lua e devolve uma **função**. O código só é executado quando você chama essa função.

> [!analogia] A massa pronta e o forno
>
> Você recebe a receita **por escrito**. Primeiro prepara a massa: se a receita estiver rasgada, você percebe **aí**, com o forno desligado. A massa pronta pode ir ao forno agora, depois, ou dez vezes. `load` prepara. Os parênteses assam.

```animacao
massa-e-forno-lua
```

## Preparar e assar

```lua
local f = load("return 2 + 3")

print(type(f))
print(f())
```

```text
function
5
```

O `return` dentro do texto é o que faz o resultado sair.

## Receita rasgada

Com erro de escrita, o `load` não derruba o programa. Ele devolve `nil` e o motivo:

```lua
local f, erro = load("return 2 +", "=calculo")

print(f)
print(erro)
```

```text
nil
calculo:1: unexpected symbol near <eof>
```

O segundo argumento é o **nome** que aparece nas mensagens. Com `=` na frente, ele sai limpo.

Por isso o uso normal é conferir antes:

```lua
local function avaliar(conta)
  local f, erro = load("return " .. conta, "=conta", "t", {})
  if not f then return nil, erro end
  local ok, resultado = pcall(f)
  if not ok then return nil, resultado end
  return resultado
end

print(avaliar("(4 + 6) * 3"))
print(avaliar("4 +* 6"))
print(avaliar("os.exit()"))
```

```text
30
nil    conta:1: unexpected symbol near '*'
nil    conta:1: attempt to index a nil value (global 'os')
```

O `pcall` segura os erros que só aparecem **ao executar**. Ele tem [artigo próprio](/conceitos/pcall-em-lua).

## Os quatro argumentos

| Argumento | Exemplo | Para quê |
| --- | --- | --- |
| Código | `"return 1"` | O texto a compilar |
| Nome | `"=conta"` | Aparece nas mensagens de erro |
| Modo | `"t"` | Só aceita texto. Recusa [bytecode](/conceitos/bytecode-em-lua) |
| Ambiente | `{}` | O que o código enxerga |

Olhe de novo a terceira resposta: `os` não existe para aquele texto, porque o ambiente era `{}`, uma tabela vazia. Sem o quarto argumento, o `os.exit()` teria **encerrado o seu programa**.

## Arquivos

- `loadfile("x.lua")` faz o mesmo com um arquivo: compila e devolve a função.
- `dofile("x.lua")` compila **e executa** na hora.
- Para módulos, use [require](/conceitos/require-em-lua), que procura o arquivo e o carrega uma vez só.

> [!nao] Não monte código com texto de usuário
>
> `load("x = " .. entrada)` executa **qualquer coisa** que a pessoa escrever. É o mesmo perigo da [injeção de SQL](/conceitos/sql-injection). Se precisar aceitar código de fora, use ambiente limitado, modo `"t"` e os cuidados do [sandbox](/conceitos/sandbox-em-lua).

> [!atencao] O texto não vê as suas locais
>
> O código carregado enxerga **globais**, e não as variáveis `local` de quem chamou. Para passar valores, use os três pontos: `load("local a, b = ... return a * b")(6, 7)`. Na 5.1, a função para textos chama-se `loadstring`.
