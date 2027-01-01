> [!definicao]
>
> Quando o scanner diz que terminou, ele só **entregou o pacote**. Quem calcula as medidas, fecha os problemas e dá o veredito é o **Compute Engine**, dentro do servidor. Os pacotes esperam em uma **fila**.

> [!analogia] A lavanderia
>
> Você deixou a roupa no balcão e recebeu um recibo. Isso não quer dizer que ela está limpa. Há **uma máquina** e seis cestos na frente do seu. E se a máquina parar com a roupa de alguém dentro, todos esperam.

```animacao
fila-da-lavanderia-sonar
```

## Os estados de uma tarefa

| Estado | Quer dizer |
| --- | --- |
| `PENDING` | Na fila |
| `IN_PROGRESS` | Sendo processada |
| `SUCCESS` | Pronta: o painel mudou |
| `FAILED` | Deu erro, e o painel **continua o de antes** |
| `CANCELED` | Alguém cancelou, ou outra mais nova tomou o lugar |

## Ver a fila andando

Aqui, quatro análises foram enviadas quase juntas:

```bash
curl -s -u "$SONAR_TOKEN:" "$SONAR/api/ce/activity?ps=4" |
  jq -r '.tasks[] | "\(.componentKey)  \(.status)  \(.executionTimeMs) ms"'
```

```text a hora de cada uma
projeto-2  SUCCESS  enviada 10:33:13  começou 10:33:15  levou 358 ms
projeto-4  SUCCESS  enviada 10:33:20  começou 10:33:21  levou 300 ms
projeto-3  SUCCESS  enviada 10:33:20  começou 10:33:22  levou 305 ms
projeto-1  SUCCESS  enviada 10:33:20  começou 10:33:22  levou 305 ms
```

Cada uma só começa quando a anterior acaba. As edições pagas maiores podem ter mais de um processador.

## A tela

Em **Administration, Projects, Background Tasks** está a fila do servidor todo. No projeto, o mesmo nome aparece em **Project Settings**. Nos três pontinhos da tarefa há:

- **Show Error Details**, quando falhou: a mensagem e a pilha.
- **Show Scanner Context**: as configurações que o scanner usou. Ótimo para saber **qual** propriedade chegou de verdade.

## A fila não anda

```ramos
O que você vê?
Uma IN_PROGRESS há uma hora -> Projeto enorme, ou memória no limite: leia o ce.log
Muitas PENDING, e uma rodando -> Está andando: espere, ou espace os envios
Todas PENDING, nenhuma rodando -> Alguém pausou, ou o processador caiu
Todas FAILED com o mesmo erro -> É o servidor: disco ou memória
Só o meu projeto falha -> É o pacote: veja os detalhes do erro
```

## Aliviar

| Ideia | Efeito |
| --- | --- |
| Analisar só na branch principal | Menos pacotes |
| Cancelar no CI a execução antiga quando chega uma nova | Sem trabalho repetido |
| Excluir arquivos gerados | Cada pacote fica menor |
| Mais heap para o `ce` | Projeto grande termina mais rápido |
| Rotinas da noite em horários diferentes | Sem pico às duas da manhã |

> [!nao] Reiniciar não perde a fila
>
> As tarefas ficam guardadas no banco. Ao voltar, o servidor continua de onde parou, e a que estava no meio recomeça.

> [!atencao] Recibo não é roupa limpa
>
> O scanner entregou, e o servidor lava. Olhe a fila antes de mandar o mesmo cesto de novo.
