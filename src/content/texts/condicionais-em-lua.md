> [!definicao]
>
> Uma **condicional** faz o programa escolher um caminho. `if` pergunta, `then` diz o que fazer quando a resposta é sim, e `else` cobre todo o resto.

> [!analogia] O porteiro do brinquedo
>
> No parque, o porteiro mede a altura. Menos de 1 metro: não entra. Até 1,40: entra com um adulto. Mais que isso: entra sozinho. Ele pergunta **de cima para baixo** e para na **primeira** resposta que serve.

```animacao
porteiro-do-brinquedo-lua
```

## O porteiro em código

```lua
local function porteiro(altura)
  if altura < 1.0 then
    return "não entra"
  elseif altura <= 1.4 then
    return "entra com adulto"
  else
    return "entra"
  end
end

print(porteiro(0.9))
print(porteiro(1.3))
print(porteiro(1.7))
```

```text
não entra
entra com adulto
entra
```

O segundo teste não precisa repetir “e maior que 1 metro”. Se chegou ali, é porque a primeira resposta foi não.

A **ordem importa**. Se o teste de `<= 1.4` viesse primeiro, uma criança de 90 centímetros entraria.

## Juntar perguntas

```lua
local idade, tem_ingresso = 20, false

if idade >= 18 and tem_ingresso then
  print("pode entrar")
elseif idade >= 18 and not tem_ingresso then
  print("falta o ingresso")
end
```

```text
falta o ingresso
```

| Palavra | Verdadeiro quando |
| --- | --- |
| `and` | As duas partes são verdadeiras |
| `or` | Pelo menos uma é verdadeira |
| `not` | A parte é falsa |

## Sem switch, com tabela

Outras linguagens têm `switch` para comparar um valor com muitas opções. Na Lua, uma [tabela](/conceitos/dicionarios-em-lua) resolve em menos linhas:

```lua
local mensagens = {
  verde = "siga",
  amarelo = "atenção",
  vermelho = "pare",
}

print(mensagens["amarelo"])
print(mensagens["azul"] or "cor desconhecida")
```

```text
atenção
cor desconhecida
```

O `or` faz o papel do “nenhuma das opções”. Se cada opção precisa **fazer** algo, guarde funções na tabela, como em [funções como valores](/conceitos/funcoes-como-valor-em-lua).

## Sair cedo

Quando os `if` começam a se empilhar, inverta a pergunta e saia logo:

```lua
local function sacar(saldo, valor)
  if valor <= 0 then return nil, "valor inválido" end
  if valor > saldo then return nil, "saldo insuficiente" end
  return saldo - valor
end

print(sacar(100, 30))
print(sacar(100, 500))
```

```text
70
nil    saldo insuficiente
```

O caso normal fica no fim, sem recuo, à vista.

> [!nao] Cuidado com o elseif separado
>
> `else if`, com espaço, funciona, mas **abre outro if** e passa a exigir mais um `end`. O resultado é um erro de `end` faltando no fim do arquivo. Escreva `elseif`, junto.

> [!atencao] Um sinal de igual a menos
>
> `if x = 5 then` é erro de sintaxe na Lua, e isso é uma sorte. Em C, a mesma linha trocaria o valor de `x` sem avisar. Comparar é com `==`. Guardar é com `=`.
