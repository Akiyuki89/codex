> [!definicao]
>
> A Lua tem várias **versões** em uso ao mesmo tempo. A mais nova é a **5.5**, lançada em dezembro de 2025. Programas que embutem a Lua costumam ficar anos na mesma versão, e por isso a **5.1**, de 2006, continua viva.

> [!analogia] As tomadas da casa
>
> Sua avó tem tomadas antigas. Seu apartamento tem as novas. A energia é a mesma, e a maioria dos aparelhos funciona nos dois lugares. Mas **o pino novo não entra na tomada velha**. Antes de levar o aparelho, você olha a tomada.

```animacao
tomadas-antigas-lua
```

## Pergunte a versão

```lua
print(_VERSION)
```

```text
Lua 5.5
```

Rode essa linha **dentro do programa que você usa**. A resposta vale mais que qualquer página da internet.

## O mapa

| Nome | O que é | Onde aparece |
| --- | --- | --- |
| **Lua 5.5** | A versão atual | Instalação nova no seu computador |
| **Lua 5.4** | A anterior, de 2020 | Muitos projetos e distribuições de Linux |
| **Lua 5.1** | Antiga, congelada em 2012 | Redis, World of Warcraft |
| **LuaJIT** | Outro interpretador, muito rápido, que segue a 5.1 | Neovim, LÖVE, OpenResty |
| **Luau** | Linguagem derivada da 5.1, com tipos | Roblox |

## O que mudou no caminho

| Desde | Novidade |
| --- | --- |
| 5.2 | `goto` e `_ENV` |
| 5.3 | Números inteiros de verdade, a divisão `//`, os operadores de bits e a biblioteca `utf8` |
| 5.4 | `<const>` e `<close>` |
| 5.5 | A palavra `global`, a variável do `for` protegida e a lista de argumentos com nome |

Veja a mesma linha em duas versões. Na atual:

```lua
print(7 // 2)
```

```text
3
```

Na 5.1, o sinal `//` nem existe:

```bash
echo 'print(7 // 2)' | lua5.1 -
```

```text
lua5.1: stdin:1: unexpected symbol near '/'
```

O programa não roda. Repare que o erro não fala em versão: ele só diz que achou um símbolo estranho. Quando um exemplo da internet der **`unexpected symbol`** num programa antigo, desconfie da versão.

## O número engana

Em muitos projetos, ir de 5.4 para 5.5 seria uma atualização tranquila. Na Lua, **não é garantido**. O segundo número marca uma versão nova da linguagem, que pode ter pequenas quebras. Só o terceiro, como em 5.5.**1**, é apenas correção de defeitos.

Um exemplo real: na 5.5, `global` virou palavra reservada. Um programa antigo com uma variável chamada `global` pode precisar de ajuste.

> [!sim] Qual estudar
>
> A **5.5**, que é a desta trilha. Quase tudo vale também na 5.4. Quando algo mudou entre 5.1, 5.4 e 5.5, o artigo avisa.

> [!nao] Não atualize a Lua de dentro de um programa
>
> O Redis e o Neovim trazem a Lua embutida. Instalar a 5.5 no computador **não muda** a que está dentro deles. São duas Luas separadas.

> [!atencao] Leia o manual da versão certa
>
> O manual oficial fica em lua.org/manual, com uma página para cada versão. Se você escreve para o Redis, abra o da **5.1**. Se abrir o da 5.5, vai encontrar funções que não existem lá.
