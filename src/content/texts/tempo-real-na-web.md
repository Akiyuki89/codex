> [!definicao]
>
> **Tempo real** na web é a tela mudar quando algo acontece no servidor, sem o usuário recarregar.

> [!analogia] "Já chegou?"
>
> **Polling** é a criança no banco de trás perguntando a cada minuto. **Long polling** é você responder só quando chegar. **SSE** é o alto-falante do aeroporto. **WebSocket** é um telefonema: os dois falam quando quiserem.

## As opções

```animacao
perguntar-ou-ser-avisado
```

| Técnica | Quem fala | Bom para |
| --- | --- | --- |
| Polling | O cliente pergunta | Algo que muda a cada minuto |
| Long polling | O servidor segura a resposta | Redes que bloqueiam o resto |
| **SSE** | Só o servidor | Notificação, feed, progresso |
| **WebSocket** | Os dois | Chat, jogo, edição em conjunto |

## Decida em duas perguntas

```fluxo
Atraso de 30 segundos incomoda? Não → polling
O cliente também precisa enviar sem parar? Não → SSE
Sim → WebSocket
```

> [!sim] Comece pelo simples
>
> SSE é HTTP comum, reconecta sozinho e passa por quase todo proxy. Muita tela "em tempo real" não precisa de mais do que [isso](/conceitos/sse-no-nestjs).

> [!atencao] O custo do WebSocket
>
> Conexões abertas ocupam memória, o balanceador precisa de ajuste, e reconectar, autenticar e escalar ficam por sua conta.
