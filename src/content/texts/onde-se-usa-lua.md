> [!definicao]
>
> A Lua é usada principalmente como **linguagem de extensão**: a parte de um programa que o usuário ou a equipe pode **mudar sem recompilar** o resto.

> [!analogia] O tempero na mesa
>
> O restaurante cozinha o prato na cozinha, longe de você. Na mesa ficam o **sal, a pimenta e o limão**. Você não mexe no fogão, mas deixa a comida do seu jeito. Os programas desta página põem a Lua na mesa.

```animacao
tempero-na-mesa-lua
```

## Quem põe a Lua na mesa

| Programa | O que se faz com Lua |
| --- | --- |
| **LÖVE** | Escreve jogos 2D inteiros |
| **Roblox** | Programa os jogos da plataforma, em **Luau**, uma linguagem derivada da Lua |
| **Neovim** | Configura o editor e cria extensões |
| **Redis** | Envia pequenos programas que rodam dentro do banco |
| **OpenResty** (Nginx) | Decide o que fazer com cada pedido que chega ao servidor |
| **World of Warcraft** | Cria complementos para a tela do jogo |
| **Wireshark** e **Nmap** | Ensina a ferramenta a entender um novo tipo de tráfego de rede |

Esta trilha tem um artigo sobre cada um dos cinco primeiros, no módulo “Onde a Lua trabalha”.

## O mesmo idioma, funções diferentes

A linguagem é a mesma em todos: `if`, `local`, `function`. O que muda são as **funções extras** que cada programa oferece.

No terminal, para mostrar um texto:

```lua
print("oi")
```

```text
oi
```

No Neovim, o mesmo aviso pode ir para a barra de mensagens do editor:

```bash
nvim --headless -u NONE -c 'lua vim.notify("oi, editor")' -c 'q'
```

```text
oi, editor
```

E no Redis, o script devolve a resposta para quem pediu:

```bash
redis-cli EVAL 'return "oi, banco"' 0
```

```text
oi, banco
```

Então aprender Lua tem duas etapas: primeiro a **linguagem**, que vale para todos; depois o **conjunto de funções** do programa que você usa. Esta trilha cobre a primeira inteira e abre a porta da segunda.

## O mesmo motivo em todos

```ramos
Por que escolheram a Lua
Cabe em qualquer programa: o interpretador tem algumas centenas de kilobytes
Conversa bem com C e C++
O script pode ficar preso num cercado, sem acesso ao computador
Quem não é programador consegue mudar um valor
```

> [!sim] Faz sentido aprender Lua se
>
> Você joga ou cria jogos, vive num editor como o Neovim, cuida de servidores com Nginx ou Redis, ou quer entender como uma linguagem funciona por dentro. A Lua é pequena o bastante para ser estudada **inteira**.

> [!nao] Não copie sem olhar a origem
>
> Um código de Roblox não roda no Neovim, e um complemento de jogo não roda no terminal. Antes de copiar, veja **para qual programa** ele foi escrito.

> [!atencao] A versão também muda
>
> Cada hospedeiro traz a sua Lua. O Redis usa a 5.1, o Neovim e o LÖVE usam o LuaJIT. Um recurso novo pode não existir lá. Isso é tão importante que tem artigo próprio: [versões da Lua](/conceitos/versoes-da-lua).
