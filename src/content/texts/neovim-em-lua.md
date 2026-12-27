> [!definicao]
>
> O **Neovim** é um editor de texto que roda no terminal. A configuração dele é um **programa em Lua**: o arquivo `init.lua`, executado toda vez que o editor abre.

> [!analogia] A cozinha do seu jeito
>
> Você chega numa cozinha alugada. Põe o sal perto do fogão, prende um lembrete na geladeira e deixa a cafeteira programada para as sete. Ninguém reformou a casa: você **arrumou** o que já havia. As opções são o sal no lugar certo. Os atalhos, o que fica à mão. A cafeteira é a ação automática.

```animacao
cozinha-do-seu-jeito-lua
```

## Onde fica o arquivo

```arvore
~/.config/nvim/
├── init.lua            # roda ao abrir o editor
└── lua/
    └── atalhos.lua     # carregado com require("atalhos")
```

No Windows, a pasta é `~/AppData/Local/nvim/`. Dentro do editor, `:echo stdpath("config")` mostra a sua.

Para experimentar sem salvar nada, digite `:lua` e um comando, ou `:lua =` para ver um valor:

```bash
nvim --headless -u NONE -c 'lua =vim.o.tabstop, _VERSION' -c 'qa'
```

```text
8
"Lua 5.1"
```

Repare no `Lua 5.1`: por dentro há o [LuaJIT](/conceitos/luajit). Nada de `//` nem de `<const>` aqui.

## Um init.lua para começar

```lua init.lua
vim.g.mapleader = " "

vim.o.number = true
vim.o.expandtab = true
vim.o.shiftwidth = 2
vim.o.ignorecase = true

vim.keymap.set("n", "<leader>w", "<cmd>write<cr>", { desc = "Salvar" })
vim.keymap.set("n", "<leader>d", function()
  vim.notify("Hoje é " .. os.date("%d/%m"))
end, { desc = "Mostrar a data" })
```

| Linha | O que faz |
| --- | --- |
| `vim.g.mapleader` | Escolhe a tecla que abre os **seus** atalhos. Aqui, o espaço |
| `vim.o.number` | Liga uma **opção**, como `:set number` |
| `vim.keymap.set` | Cria um **atalho**: modo, teclas, o que fazer, detalhes |

O `"n"` é o modo normal, `"i"` o de inserção e `"v"` o visual. A ação pode ser um comando ou uma **função Lua**, como no segundo atalho.

## Fazer algo sozinho

Um ***autocommand*** é uma função presa a um acontecimento. Esta apaga espaços sobrando no fim das linhas, antes de salvar:

```lua init.lua
vim.api.nvim_create_autocmd("BufWritePre", {
  pattern = "*.lua",
  callback = function()
    vim.cmd([[%s/\s\+$//e]])
  end,
})
```

Veja um arquivo antes e depois. O `cat -A` mostra o fim da linha como `$`:

```bash
printf 'local a = 1   \nprint(a)  \n' > teste.lua
cat -A teste.lua
nvim --headless -u init.lua teste.lua -c 'silent write' -c 'qa'
cat -A teste.lua
```

```text
local a = 1   $
print(a)  $
local a = 1$
print(a)$
```

Os colchetes duplos guardam o comando com as barras intactas. É a [string longa](/conceitos/strings-em-lua) da Lua, muito usada aqui.

## Escrever um comando seu

```lua init.lua
vim.api.nvim_create_user_command("Contar", function()
  local linhas = vim.api.nvim_buf_get_lines(0, 0, -1, false)
  local palavras = 0
  for _, linha in ipairs(linhas) do
    for _ in linha:gmatch("%S+") do
      palavras = palavras + 1
    end
  end
  print(palavras .. " palavras em " .. #linhas .. " linhas")
end, {})
```

```bash
printf 'o rato roeu\na roupa do rei\n' > frase.txt
nvim --headless -u init.lua frase.txt -c 'Contar' -c 'qa'
```

```text
7 palavras em 2 linhas
```

O primeiro `0` quer dizer “o arquivo aberto agora”. E as linhas, nesta função, contam a partir do **zero**, ao contrário das tabelas da Lua. O resultado, sim, é uma tabela comum.

## Plugins

Desde a versão 0.12, o próprio editor baixa plugins:

```lua
vim.pack.add({
  "https://github.com/nvim-mini/mini.nvim",
})

require("mini.pairs").setup()
```

O `vim.pack.add` baixa com o git, na primeira vez, depois de pedir confirmação. O `setup` é um costume dos plugins: uma função que recebe a sua configuração numa tabela. Para atualizar, use `vim.pack.update()`.

Quem tem muitos plugins costuma usar o **lazy.nvim**, que carrega cada um só quando faz falta.

> [!sim] Cresça aos poucos
>
> Copiar a configuração pronta de alguém traz mil linhas que você não sabe consertar. Comece com dez, suas. Quando algo incomodar, acrescente uma.

> [!nao] Editou e nada mudou
>
> O `init.lua` só roda na abertura. Feche e abra de novo, ou use `:restart`. Se o editor abrir reclamando, `nvim -u NONE` abre sem configuração nenhuma, para você corrigir.

> [!atencao] A ajuda está dentro
>
> `:help lua-guide` é um guia curto e oficial, instalado junto. E `:lua =vim.lsp` mostra qualquer tabela por dentro: o `=` usa a função `vim.print`, que abre os níveis para você.
