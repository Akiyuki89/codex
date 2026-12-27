> [!definicao]
>
> Um programa em Lua é um **arquivo de texto** com ordens. O interpretador começa na primeira linha e vai **de cima para baixo**, uma ordem de cada vez.

> [!analogia] O bilhete na geladeira
>
> “Tire o lixo. Regue a planta. Feche a janela.” Quem lê o bilhete faz **na ordem em que está escrito**. Se você escreveu “feche a janela” primeiro, a janela fecha primeiro. O programa é o bilhete. A Lua é quem lê.

```animacao
bilhete-na-geladeira-lua
```

## Escreva e rode

Crie um arquivo chamado `ola.lua` com esta linha:

```lua ola.lua
print("Olá, mundo!")
```

No terminal, entre na pasta do arquivo e rode:

```bash
lua ola.lua
```

```text
Olá, mundo!
```

Pronto. Você é programador de Lua desde agora.

## O que cada pedaço faz

| Pedaço | Papel |
| --- | --- |
| `print` | O nome de uma função que já vem pronta: mostrar na tela |
| `( )` | Os parênteses entregam alguma coisa para a função |
| `"Olá, mundo!"` | O texto, entre aspas. As aspas não aparecem na tela |

## Várias ordens

```lua recado.lua
print("Tire o lixo")
print("Regue a planta")
print("Total de tarefas:", 1 + 1)
```

```text
Tire o lixo
Regue a planta
Total de tarefas:    2
```

Duas coisas para notar. O `print` aceita **mais de um valor**, separados por vírgula, e deixa um espaço de tabulação entre eles. E `1 + 1` não tem aspas: é uma conta, e a Lua a resolve **antes** de mostrar.

Com aspas, a conta vira texto:

```lua
print("1 + 1")
print(1 + 1)
```

```text
1 + 1
2
```

## Quando dá errado

Troque uma letra e veja o que acontece:

```lua ola.lua
print("começando")
prit("Olá!")
```

```text
começando
lua: ola.lua:2: attempt to call a nil value (global 'prit')
stack traceback:
    ola.lua:2: in main chunk
    [C]: in ?
```

Leia sem susto:

- `ola.lua:2` é o arquivo e a **linha**.
- `attempt to call a nil value` quer dizer “você mandou executar algo que não existe”.
- `global 'prit'` é o nome que a Lua procurou e não achou.

A primeira linha funcionou, porque ela veio antes do erro. As linhas de baixo, `stack traceback`, contam o caminho até ali. Por enquanto, pode ignorar.

> [!sim] Crie o hábito
>
> Escreva duas ou três linhas, **rode**, veja, e só então continue. Quem escreve cinquenta linhas antes de rodar tem cinquenta lugares para procurar o erro.

> [!atencao] Não precisa de ponto e vírgula
>
> A Lua entende sozinha onde uma ordem acaba. O `;` é aceito, mas quase ninguém usa. E o arquivo não precisa de nenhuma linha de abertura especial: um arquivo de uma linha já é um programa completo.
