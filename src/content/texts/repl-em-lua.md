> [!definicao]
>
> O **modo interativo**, ou *REPL*, é uma conversa com a Lua: você digita uma linha, ela responde, e espera a próxima.

> [!analogia] Provar a sopa com a colher
>
> Você não serve a panela inteira para saber se falta sal. **Prova uma colherada**, ajusta, prova de novo. O modo interativo é a colher. O arquivo `.lua` é a panela que vai para a mesa.

```animacao
colher-de-sopa-lua
```

## Abrir e conversar

No terminal, digite só `lua` e aperte Enter. Aparece um `>`. Agora é a sua vez:

```text
> 2 + 3 * 4
14
> "lua" .. " cheia"
lua cheia
```

O que vem depois do `>` é o que você digitou. A linha de baixo é a resposta. Não foi preciso escrever `print`: no modo interativo, o valor aparece sozinho.

## Guardar valores

```text
> preco = 20
> preco * 3
60
```

A primeira linha não respondeu nada. Guardar um valor é uma ordem, não uma pergunta.

## Blocos com mais de uma linha

Se a ordem ainda não terminou, o sinal muda para `>>`:

```text
> for i = 1, 3 do
>>   print("volta", i)
>> end
volta	1
volta	2
volta	3
```

O `>>` quer dizer “continue, estou esperando o `end`”. Se ele aparecer sem você querer, provavelmente faltou fechar um parêntese, umas aspas ou um bloco.

## Perguntar sobre as peças prontas

Ótimo uso: descobrir o que existe.

```text
> type(print)
function
> math.pi
3.1415926535897931
> math.max(4, 9, 2)
9
> string.upper("silêncio")
SILêNCIO
```

Epa, o `ê` não subiu! Você acabou de descobrir, em cinco segundos, que letras com acento exigem [cuidado especial](/conceitos/utf8-em-lua). É para isso que a colher serve.

## Sair

| Sistema | Como sair |
| --- | --- |
| Qualquer um | Digite `os.exit()` |
| Linux e macOS | Ctrl + D |
| Windows | Ctrl + Z e depois Enter |

> [!nao] Não use local aqui
>
> Nos seus arquivos, toda variável deve começar com `local`. No modo interativo, cada linha é um programa separado, e a variável `local` **morre no fim da linha**. A 5.5 até avisa. Aqui, e só aqui, escreva sem `local`.

> [!atencao] Carregar o arquivo e continuar conversando
>
> O comando `lua -i ola.lua` roda o arquivo e **depois** abre o modo interativo, com as variáveis globais e funções globais do arquivo ainda vivas. É um jeito rápido de investigar um programa que se comporta mal.
