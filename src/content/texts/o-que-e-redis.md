> [!definicao]
>
> **Redis** é um banco de dados que guarda tudo na **memória RAM**, a parte do computador que é rápida e esquece quando a energia acaba. Você dá um **nome** para cada dado, e ele devolve o dado quando alguém diz esse nome.

> [!analogia] A Pizzaria do Beto
>
> No balcão há um **quadro-negro**. "Mesa 4: calabresa." Quem passa bate o olho e já sabe. Lá nos fundos fica o **livro-caixa**, grosso e organizado, com tudo o que a pizzaria já vendeu. Consultar o livro exige andar até lá e folhear. O **Redis é o quadro-negro**; o banco tradicional é o livro-caixa.

```animacao
quadro-no-balcao-redis
```

## Um nome e um valor

O par básico do Redis é este:

| Parte | O que é | No quadro |
| --- | --- | --- |
| **Chave** | O nome do dado | "mesa:4" |
| **Valor** | O dado em si | "calabresa" |

Duas ordens já bastam para começar. `SET` escreve e `GET` lê:

```text conversa
> SET mesa:4 "calabresa"
OK
> GET mesa:4
"calabresa"
> GET mesa:9
(nil)
```

A linha com `>` é o que você digita. A linha de baixo é a resposta do Redis.

- `OK`: escrito.
- `"calabresa"`: o valor que estava lá.
- `(nil)`: **nada**. Ninguém escreveu na `mesa:9`.

## Por que a memória muda tudo

O computador tem dois lugares para guardar coisas:

| | Memória (RAM) | Disco |
| --- | --- | --- |
| Velocidade | Muito alta | Bem mais baixa |
| Tamanho | Menor e mais cara | Grande e barato |
| Sem energia | Apaga | Continua lá |
| Na pizzaria | Quadro-negro | Livro-caixa |

Um banco em disco também usa memória para acelerar, mas a casa dele é o disco. No Redis é o contrário: **a casa é a memória**, e o disco serve só de cópia de segurança.

## Não é só texto

O quadro aceita mais do que frases soltas. Cada valor tem um **tipo**, e cada tipo tem as próprias ordens:

```text conversa
> RPUSH fila:forno "calabresa" "mussarela"
(integer) 2
> HSET cliente:7 nome "Dona Rosa" bairro "Centro"
(integer) 2
> ZADD mais-pedidas 120 "calabresa" 95 "mussarela"
(integer) 2
> TYPE fila:forno
list
> TYPE cliente:7
hash
> TYPE mais-pedidas
zset
```

Uma fila, uma ficha de cliente e um ranking, prontos para usar. Os tipos têm [um artigo de visão geral](/conceitos/estruturas-do-redis).

## Ele é um servidor

O Redis é um programa que fica **ligado, esperando pedidos**. Outros programas falam com ele pela rede. Por isso, dez computadores diferentes podem ler e escrever no mesmo quadro.

**O caminho de um pedido**

```fluxo
Seu programa | Diz: GET mesa:4
A rede | Leva a mensagem
Redis | Olha na memória
Seu programa | Recebe "calabresa"
```

O nome vem de *Remote Dictionary Server*, "servidor de dicionário remoto". Dicionário, porque tudo é um nome que leva a um valor.

> [!atencao] O quadro tem tamanho
>
> O que vai para o Redis ocupa memória. Não coloque lá o histórico inteiro da empresa. Guarde o que precisa de resposta rápida e deixe o resto no banco em disco.
