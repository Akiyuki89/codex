> [!definicao]
>
> Instalar a Lua é colocar no computador o **interpretador**: um programa chamado `lua` que lê seus arquivos e executa o que está escrito.

> [!analogia] O tocador de música
>
> Um arquivo de música sozinho não faz barulho. Você precisa de um **tocador**. O arquivo `.lua` é a música. O comando `lua` é o tocador. Sem ele, o seu programa é um texto parado.

```animacao
tocador-de-musica-lua
```

## Escolha o seu sistema

**macOS**, com o [Homebrew](https://brew.sh):

```bash
brew install lua
```

**Ubuntu e Debian**. O número faz parte do nome do pacote:

```bash
sudo apt install lua5.4
```

Nos Ubuntu mais novos também existe o `lua5.5`. Para saber o que o seu oferece, rode `apt search '^lua5'`.

**Windows**, com o [Scoop](https://scoop.sh):

```text
scoop install lua
```

O `winget install DEVCOM.Lua` também funciona e traz a 5.4. Outra saída é usar o Linux dentro do Windows, com o WSL, e seguir as instruções do Ubuntu.

## Confira

Feche o terminal, abra de novo e pergunte a versão:

```bash
lua -v
```

```text
Lua 5.5.1  Copyright (C) 1994-2026 Lua.org, PUC-Rio
```

O número pode ser outro. O importante é aparecer uma resposta, e não “comando não encontrado”.

## Compilar é mais rápido do que parece

A Lua é tão pequena que dá para construir a partir do código oficial. Você precisa do `gcc` e do `make`, que no Ubuntu vêm com `sudo apt install build-essential`:

```bash
curl -O https://www.lua.org/ftp/lua-5.5.1.tar.gz
tar xzf lua-5.5.1.tar.gz
cd lua-5.5.1
make
```

O executável aparece em `src/lua`. Para copiar para o sistema, use `sudo make install`.

## Um lugar para escrever

Use um editor de código, como o Visual Studio Code, com a extensão **Lua**, do autor sumneko. Ela pinta as palavras, completa nomes e avisa sobre erros enquanto você digita. Quem usa Neovim já tem Lua dentro do editor.

Crie uma pasta só para os estudos:

```arvore
estudos-lua/
├── ola.lua  # seu primeiro programa
└── testes.lua  # rascunhos à vontade
```

> [!nao] Não instale três versões no primeiro dia
>
> Você vai ler sobre 5.1, LuaJIT e Luau. Comece com **uma** Lua no terminal. As outras entram quando você for mexer no programa que as usa.

> [!atencao] Quando o terminal não acha o comando
>
> Se aparecer `command not found`, há duas causas comuns. Ou o terminal foi aberto **antes** da instalação: feche e abra. Ou o comando tem outro nome: no Ubuntu, experimente `lua5.4`. O número entrou no nome para permitir várias versões lado a lado.
