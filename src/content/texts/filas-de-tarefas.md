> [!definicao]
>
> Uma **fila de tarefas** guarda trabalhos para outro processo executar depois. Quem pede não fica esperando.

> [!analogia] A cozinha do restaurante
>
> O garçom anota o pedido, prende a **comanda** no balcão e volta para o salão. Ele não fica parado olhando o prato ficar pronto.
>
> O cozinheiro pega uma comanda por vez. Se chegarem vinte mesas juntas, as comandas esperam, e ninguém é mandado embora.

## O problema

Gerar um relatório leva 40 segundos. Se isso acontece **dentro** da requisição, o navegador espera, a conexão pode cair, e dez pedidos juntos travam a API.

```animacao
fila-libera-a-resposta
```

## Como fica com a fila

```fluxo
POST /relatorios
A API grava o job na fila
Responde 202 com o id
O worker gera o arquivo
O cliente consulta o status ou recebe um aviso
```

O **202 Accepted** significa "aceitei, ainda não terminei". Devolva um id para a pessoa acompanhar.

## Quando usar

| Vai para a fila | Faça na hora |
| --- | --- |
| E-mail, SMS e notificação | Login |
| Relatório, vídeo e imagem | Buscar um produto |
| Integração com sistema de terceiros | Validar um formulário |
| Tarefa que pode falhar e ser repetida | Algo que a tela precisa mostrar já |

> [!atencao] Fila não deixa o trabalho mais rápido
>
> O relatório ainda leva 40 segundos. O que muda é **quem espera**. Se o trabalho chega mais depressa do que os workers dão conta, a fila só cresce.
