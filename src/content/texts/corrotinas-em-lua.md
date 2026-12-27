> [!definicao]
>
> Uma **corrotina** (*coroutine*) é uma função que pode **pausar no meio** e depois **continuar do mesmo ponto**, com as variáveis intactas. `coroutine.yield` pausa. `coroutine.resume` continua.

> [!analogia] O marcador de página
>
> Você lê um capítulo, põe o **marcador**, fecha o livro e vai fazer café. Na volta, abre no marcador e segue. Uma função comum é um livro que você só pode ler de uma vez. A corrotina vem com marcador.

```animacao
marcador-de-pagina-lua
```

## A primeira pausa

```lua
local livro = coroutine.create(function()
  print("capítulo 1")
  coroutine.yield()
  print("capítulo 2")
  coroutine.yield()
  print("fim")
end)

coroutine.resume(livro)
print("  ...café...")
coroutine.resume(livro)
print("  ...almoço...")
coroutine.resume(livro)
```

```text
capítulo 1
  ...café...
capítulo 2
  ...almoço...
fim
```

Acompanhe com o dedo: o programa principal e o livro **se revezam**. Cada `resume` abre no marcador. Cada `yield` põe o marcador e volta para quem chamou.

- `coroutine.create` recebe a função e **não executa nada** ainda.
- O primeiro `resume` começa do início.

## O que fica guardado

Tudo. As variáveis `local` e até o ponto exato dentro de um laço:

```lua
local contador = coroutine.create(function()
  for i = 1, 3 do
    print("dentro:", i)
    coroutine.yield()
  end
end)

coroutine.resume(contador)
coroutine.resume(contador)
print(coroutine.status(contador))
```

```text
dentro:    1
dentro:    2
suspended
```

O `i` continuou do 2 para a frente, sem você guardar nada.

## Os estados

| `coroutine.status(co)` | Situação |
| --- | --- |
| `suspended` | Ainda não começou, ou está pausada |
| `running` | É ela que está rodando agora |
| `normal` | Chamou outra corrotina e espera |
| `dead` | Terminou, ou quebrou com erro |

## Não é uma thread do sistema

O `type` de uma corrotina é `"thread"`, e isso confunde. As *threads* do sistema rodam **ao mesmo tempo** e são interrompidas a qualquer momento. As corrotinas **se revezam**: só uma anda por vez, e ela para apenas onde está escrito `yield`.

| | Corrotina | Thread do sistema |
| --- | --- | --- |
| Rodam juntas | Não | Sim |
| Quem decide a troca | A própria corrotina | O sistema |
| Duas mexendo no mesmo dado | Sem susto entre um `yield` e outro | Precisa de trava |

> [!sim] Onde aparecem
>
> Personagens de jogo que fazem algo por vários quadros, leitura de dados aos poucos, servidores que esperam a rede sem travar. O OpenResty e o Neovim usam corrotinas por baixo.

> [!nao] Não espere mais velocidade
>
> Uma conta pesada numa corrotina leva o mesmo tempo e **trava todas as outras**, porque ela não devolve a vez. Corrotina organiza esperas. Não usa mais núcleos do processador.

> [!atencao] O nome vem de “cooperar”
>
> Todo mundo precisa colaborar e chamar `yield`. Basta uma corrotina egoísta, com um laço sem pausa, para o programa inteiro congelar.
