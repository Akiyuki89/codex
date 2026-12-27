> [!definicao]
>
> **Lua** é uma linguagem de programação de **script**: você escreve um texto com ordens, e um programa chamado **interpretador** lê e executa essas ordens. Ela foi desenhada para ser **pequena** e para caber **dentro** de outros programas.

> [!analogia] O controle remoto da festa
>
> Um salão de festas tem som, luzes e máquina de fumaça. Refazer a fiação a cada festa seria caro. Então o eletricista deixa **um painel de botões**. Quem organiza a festa combina os botões como quiser, sem abrir a parede. O salão é o programa grande. O painel é a Lua.

```animacao
painel-da-festa-lua
```

## Um gostinho da linguagem

Veja um programa inteiro. Leia em voz alta: quase dá para entender sem saber nada.

```lua festa.lua
local convidados = 12
local pizzas = 5

if convidados > pizzas * 2 then
  print("Peça mais pizza!")
else
  print("Dá para todo mundo.")
end
```

```text
Peça mais pizza!
```

Cada pizza serve duas pessoas. São 12 convidados e 5 pizzas, então falta comida. O programa fez a conta e escolheu o aviso.

## De onde ela veio

A Lua foi criada em **1993**, na **PUC-Rio**, por Roberto Ierusalimschy, Luiz Henrique de Figueiredo e Waldemar Celes. O nome é o da nossa Lua mesmo. Por isso se escreve **Lua**, com inicial maiúscula, e não LUA: não é uma sigla.

Ela é software livre, com a licença MIT. Você pode usar de graça, até em produto pago.

## O que faz dela uma linguagem diferente

| Característica | Na prática |
| --- | --- |
| **Pequena** | Poucas palavras para decorar e uma só estrutura para guardar coleções, a [tabela](/conceitos/tabelas-em-lua) |
| **Embutível** | Um programa em C, C++ ou outra linguagem consegue carregar a Lua dentro dele |
| **Portátil** | O código-fonte dela é C comum: compila em servidor, celular, videogame e placa pequena |
| **Dinâmica** | Você não declara o tipo das variáveis: quem tem tipo é o valor |

## Dois jeitos de usar

**Sozinha.** Você escreve um arquivo `.lua` e roda pelo terminal, com o comando `lua`. É assim que vamos estudar.

**Embutida.** Um programa maior, o **hospedeiro**, traz a Lua na barriga. Um jogo, por exemplo, deixa o motor pesado em C++ e as regras em Lua:

**Mudar a força de um monstro**

```fluxo
O motor do jogo já está pronto e compilado
A regra do monstro está num arquivo .lua
Alguém troca o número 10 por 15 no arquivo
O jogo lê o arquivo e a mudança vale, sem recompilar nada
```

> [!sim] Escolha Lua quando
>
> O programa precisa ser **ajustado por fora**: regras de jogo, extensões de editor, filtros de servidor. Também é uma ótima primeira linguagem, porque há pouco para decorar.

> [!nao] Pense em outra quando
>
> Você quer uma linguagem com tudo pronto na caixa: servidor web, gráficos, ciência de dados. A biblioteca padrão da Lua é curta de propósito. O resto vem do hospedeiro ou de [pacotes](/conceitos/luarocks-em-lua).

> [!atencao] Pequena não quer dizer limitada
>
> A Lua tem funções como valores, corrotinas, coletor de lixo e um mecanismo para criar o seu próprio sistema de objetos. Ela dá poucas peças, mas peças que se encaixam de muitos jeitos. Boa parte desta trilha é sobre esses encaixes.
