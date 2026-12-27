> [!definicao]
>
> Antes de executar, a Lua **traduz** o seu texto para ***bytecode***: uma lista de instruções pequenas e diretas. Quem executa essa lista é a **máquina virtual** da Lua, um programa que imita um processador.

> [!analogia] A partitura e a caixinha de música
>
> O compositor escreve a **partitura**, para gente ler. Para a caixinha de música, alguém transforma as notas em **pinos num cilindro**. A caixinha não lê partitura: ela gira o cilindro. O seu arquivo é a partitura. O bytecode é o cilindro.

```animacao
caixinha-de-musica-lua
```

## O caminho

**Do texto ao resultado**

```fluxo
Seu arquivo .lua, que é texto
O compilador da Lua confere a escrita
Sai o bytecode, na memória
A máquina virtual executa instrução por instrução
```

Isso acontece toda vez, em instantes. É também a razão de um [erro de sintaxe](/conceitos/mensagens-de-erro-em-lua) aparecer antes de qualquer linha rodar: o cilindro nem ficou pronto.

## Só conferir

O `luac` vem junto com a Lua. Com `-p`, ele lê e não executa:

```lua soma.lua
local a, b = 1, 2
local c = a + b * 2
print(c)
```

```bash
luac -p soma.lua && echo "escrita correta"
```

```text
escrita correta
```

É ótimo num script que confere todos os arquivos antes de publicar.

## Olhar os pinos

```bash
luac -l soma.lua | sed 's/ at 0x[0-9a-f]*//'
```

```text
main <soma.lua:0,0> (11 instructions)
0+ params, 5 slots, 1 upvalue, 3 locals, 2 constants, 0 functions
    1    [1]    VARARGPREP    0
    2    [1]    LOADI        0 1
    3    [1]    LOADI        1 2
    4    [2]    MULK         2 1 0    ; 2
    5    [2]    MMBINK       1 0 8 0    ; __mul 2
    6    [2]    ADD          2 0 2
    7    [2]    MMBIN        0 2 6    ; __add
    8    [3]    GETTABUP     3 0 1    ; _ENV "print"
    9    [3]    MOVE         4 2
    10    [3]    CALL         3 2 1    ; 1 in 0 out
    11    [3]    RETURN       3 1 1    ; 0 out
```

Você não precisa decorar isso. Note só o desenho:

- `LOADI` põe os números 1 e 2 em duas **casinhas**, chamadas *registradores*. São as suas variáveis `local`.
- `MULK` e `ADD` fazem a conta direto nas casinhas. Por isso as locais são rápidas.
- `GETTABUP` busca `print` dentro de `_ENV`. É uma busca em tabela: toda [global](/conceitos/ambientes-em-lua) passa por ali.

## Gravar o cilindro

```bash
luac -o soma.luac soma.lua
lua soma.luac
lua5.4 soma.luac
```

```text
5
lua5.4: soma.luac: bad binary format (version mismatch)
```

O arquivo compilado roda na mesma versão e é recusado em outra. A Lua 5.4 não lê o bytecode da 5.5.

| Dá para esperar | Não dá para esperar |
| --- | --- |
| Começo um pouco mais rápido em arquivos enormes | Execução mais rápida: a tradução é a mesma |
| Arquivo sem comentários | Segredo: há ferramentas que remontam o texto |
| | Que funcione em outra versão ou outro programa |

De dentro do programa, `string.dump(f)` dá o bytecode de uma função.

> [!nao] Não carregue bytecode de estranhos
>
> A Lua não confere se as instruções fazem sentido. Um arquivo mal-intencionado pode derrubar ou invadir o programa. Ao usar o [load](/conceitos/load-em-lua) com algo de fora, passe o modo `"t"`, que só aceita **texto**.

> [!atencao] Uma máquina com registradores
>
> Muitas linguagens usam uma máquina de **pilha**, que empilha e desempilha valores a cada conta. A Lua, desde a 5.0, usa **registradores**, com menos instruções para o mesmo trabalho. O [LuaJIT](/conceitos/luajit) vai além e traduz os trechos quentes para o processador de verdade.
