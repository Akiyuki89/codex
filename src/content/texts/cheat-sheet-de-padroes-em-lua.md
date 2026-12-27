> [!definicao]
>
> Os sinais de um [padrão](/conceitos/padroes-em-lua), as quatro funções que os usam e as receitas mais pedidas.

## O que encaixa

| Escreva | Encaixa em | Ao contrário |
| --- | --- | --- |
| `.` | Qualquer caractere | |
| `%a` | Letra, sem acento | `%A` |
| `%d` | Algarismo | `%D` |
| `%l`, `%u` | Minúscula, maiúscula | `%L`, `%U` |
| `%w` | Letra ou algarismo | `%W` |
| `%s` | Espaço, tabulação, quebra de linha | `%S` |
| `%p` | Pontuação | `%P` |
| `%x` | Algarismo hexadecimal | `%X` |
| `%c`, `%g` | Controle, visível | `%C`, `%G` |
| `[aeiou]`, `[0-9_]` | Um destes | `[^aeiou]` |
| `%.` | O próprio ponto. Vale para `( ) . % + - * ? [ ^ $` | |

## Quantas vezes e onde

| Escreva | Quer dizer |
| --- | --- |
| `+` | Uma ou mais, o máximo |
| `*` | Zero ou mais, o máximo |
| `-` | Zero ou mais, o **mínimo** |
| `?` | Zero ou uma |
| `^` no começo, `$` no fim | Preso no início, preso no final |
| `(...)` | [Captura](/conceitos/capturas-em-lua): devolve só esta parte |
| `()` | Captura a **posição** |
| `%1` | O mesmo texto da primeira captura |
| `%b()` | Do abre ao fecha, contando os de dentro |
| `%f[%w]` | A fronteira onde começa uma palavra |

O sinal de repetição vale para **uma** classe. `(ab)+` não repete o grupo.

## As quatro funções

```lua
local s = "a1 b22 c333"

print(s:find("%d+"))
print(s:match("(%a)(%d+)", 4))
print(s:gsub("%d", "*", 3))
for letra, numero in s:gmatch("(%a)(%d+)") do io.write(letra, "=", numero, " ") end
print()
```

```text
2    2
b    22
a* b** c333    3
a=1 b=22 c=333
```

| Função | Devolve |
| --- | --- |
| `find` | Começo, fim e as capturas |
| `match` | As capturas ou, sem elas, tudo que encaixou |
| `gmatch` | Um iterador, para usar no `for` |
| `gsub` | O texto novo **e** quantas trocas fez |

No `gsub`, a troca pode ser texto com `%1`, uma tabela ou uma função.

## Receitas

```lua
local function aparar(s) return s:match("^%s*(.-)%s*$") end

local function dividir(s, separador)
  local partes = {}
  for parte in (s .. separador):gmatch("(.-)" .. separador:gsub("%p", "%%%0")) do
    partes[#partes + 1] = parte
  end
  return partes
end

local function escapar(s) return (s:gsub("%p", "%%%0")) end

print("[" .. aparar("  oi, mundo ") .. "]")
print(#dividir("a,,c", ","), table.concat(dividir("a.b.c", "."), " "))
print(escapar("50% (hoje)"))
```

```text
[oi, mundo]
3    a b c
50%% %(hoje%)
```

```lua
print(("ana maria"):gsub("%f[%w]%l", string.upper))
print(("muito    espaço"):gsub("%s+", " "))
print(("1234567"):reverse():gsub("(%d%d%d)", "%1."):reverse())
print(("Olá {nome}"):gsub("{(%w+)}", { nome = "Ana" }))
print(("soma(1, max(2, 3)) + 4"):match("%b()"))
print(("/fotos/praia.tar.gz"):match("([^/]+)$"), ("a/b.txt"):match("%.(%w+)$"))
print(("titulo = Loja da Ana"):match("^(%w+)%s*=%s*(.-)%s*$"))
print(("2026-12-27"):match("^(%d+)-(%d+)-(%d+)$"))
```

```text
Ana Maria    2
muito espaço    1
1.234.567
Olá Ana    1
(1, max(2, 3))
praia.tar.gz    txt
titulo    Loja da Ana
2026    12    27
```

| Linha | Receita |
| --- | --- |
| 1 | Primeira letra de cada palavra em maiúscula |
| 2 | Um espaço só |
| 3 | Pontos de milhar. Com 6 algarismos, sobra um ponto no começo |
| 4 | Preencher um modelo |
| 5 | O que está entre parênteses |
| 6 | Nome do arquivo, extensão |
| 7 | Chave e valor de um arquivo de configuração |
| 8 | Partes de uma data |

O número no fim de algumas linhas é a contagem de trocas do `gsub`. Ponha parênteses em volta da chamada para ficar só com o texto.

## Formas para conferir

Todas presas com `^` e `$`, para valer o texto inteiro:

```lua
local formas = {
  { "inteiro", "^%-?%d+$", "-42", "4.2" },
  { "decimal", "^%-?%d+%.%d+$", "3.14", "3." },
  { "CEP", "^%d%d%d%d%d%-?%d%d%d$", "50000-123", "5000-123" },
  { "hora", "^[0-2]%d:[0-5]%d$", "23:59", "23:60" },
  { "cor", "^#%x%x%x%x%x%x$", "#ff8800", "#ff88" },
  { "e-mail, por alto", "^[%w%.%+_-]+@[%w%.-]+%.%a%a+$", "ana@exemplo.com", "ana@exemplo" },
}

for _, f in ipairs(formas) do
  local nome, padrao, bom, ruim = table.unpack(f)
  print(bom:find(padrao) ~= nil, ruim:find(padrao) ~= nil, nome)
end
```

```text
true    false    inteiro
true    false    decimal
true    false    CEP
true    false    hora
true    false    cor
true    false    e-mail, por alto
```

A forma da hora ainda aceita `29:00`. Padrão confere a **aparência**; o valor, confira com `tonumber`.

## Vindo da expressão regular

| Regex | Na Lua |
| --- | --- |
| `\d`, `\w`, `\s` | `%d`, `[%w_]`, `%s` |
| `.*?` | `.-` |
| `\b` | `%f[%w]` no começo, `%f[%W]` no fim |
| `\d{3}` | `%d%d%d` |
| `gato\|cão` | Dois `match`, com `or` |
| `(ab)+` | Um laço, ou a [LPeg](/conceitos/lpeg-em-lua) |

> [!atencao] Acentos ocupam dois bytes
>
> `%a` não encaixa em `ç`, e `.` pega só metade dele. Para uma letra inteira, use `utf8.charpattern`. Para palavras com acento, `[%a\128-\255]+`.
