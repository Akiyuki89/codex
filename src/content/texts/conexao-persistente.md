> [!definicao]
>
> REST é **stateless**: cada requisição traz tudo o que precisa. WebSocket é **stateful**: a conexão dura horas, e o servidor guarda dados sobre ela.

> [!analogia] Balcão ou mesa
>
> No **balcão**, qualquer atendente serve você, porque você diz tudo de novo. Na **mesa**, o garçom já sabe o seu pedido. É ótimo, até ele ir embora no meio do jantar e **ninguém mais saber** o que você pediu.

## O que muda

| | REST | WebSocket |
| --- | --- | --- |
| Duração | Milissegundos | Minutos ou horas |
| Quem começa a falar | O cliente | Qualquer um |
| Qual servidor atende | Qualquer um | **Aquele** em que conectou |
| Deploy | Ninguém nota | Todos caem e reconectam |
| Autenticação | A cada pedido | Na conexão, e precisa ser revista |

## A regra de ouro

> [!nao] Confiar na memória do servidor
>
> "Guardei o carrinho no objeto da conexão." Veio um deploy, e o carrinho sumiu.

| Pode ficar na memória | Precisa ir para fora |
| --- | --- |
| O id do usuário desta conexão | As mensagens do chat |
| Em quais salas ele está | Quem está online, com vários servidores |
| O contador do rate limit local | A última mensagem que cada um leu |

> [!sim] O teste
>
> Se este servidor reiniciar **agora**, o usuário perde algo? Se perde, está no lugar errado.
