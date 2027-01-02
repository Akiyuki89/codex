> [!definicao]
>
> Três coisas quebram agendas: o **fuso**, que muda o que "9h" significa; a **repetição**, que atravessa mudanças de relógio; e o **cancelamento**, que disputa com um toque já a caminho.

> [!analogia] A reunião com o primo
>
> Você combina com o primo em Nova York: "toda terça, às 9h **daí**". Em março, o relógio dele avança uma hora. Se você anotou "terça, 11h aqui", liga no horário errado a partir da outra semana. O combinado era sobre a parede **dele**, e não sobre uma distância fixa entre vocês.

```animacao
relogio-do-primo-aws
```

## Guarde o combinado, e não a conta

| Guardar | Serve para |
|---|---|
| `2030-03-12T09:00` e `America/Manaus` | compromissos futuros de gente |
| instante em UTC | o que **já aconteceu**: pagamento, log, clique |

Parece mais limpo converter tudo para UTC. Só que as regras mudam: o Brasil tinha horário de verão até 2019, e um decreto pode trazê-lo de volta. Quem guardou a hora local e o fuso não precisa corrigir nada. Quem guardou só o UTC tem milhares de visitas deslocadas em uma hora, sem saber qual era o combinado.

## A mesma terça, três semanas

```py repetir.py
def horas_reais(inicio, fuso, vezes, passo=timedelta(days=7)):
    """Mesma hora no relógio da parede; devolve também a hora em UTC."""
    z = ZoneInfo(fuso)
    for n in range(vezes):
        local = (datetime.fromisoformat(inicio) + passo * n).replace(tzinfo=z)
        yield local, local.astimezone(ZoneInfo("UTC"))
```

```text Toda terça, às 9h, em março de 2027
America/Sao_Paulo
  02/03 às 09:00  =  12:00 em UTC
  09/03 às 09:00  =  12:00 em UTC
  16/03 às 09:00  =  12:00 em UTC
America/New_York
  02/03 às 09:00  =  14:00 em UTC
  09/03 às 09:00  =  14:00 em UTC
  16/03 às 09:00  =  13:00 em UTC
```

Em São Paulo nada muda. Em Nova York, entre o dia 9 e o dia 16, a hora em UTC anda de 14h para 13h. Um agendamento do tipo "a cada 168 horas" erraria daí em diante.

No Scheduler, a repetição certa é `cron(0 9 ? * TUE *)` com `ScheduleExpressionTimezone`. Com `rate(7 days)`, não.

## A hora que não existe

Na noite em que o relógio avança, ele pula das 2h para as 3h:

```text Domingo, 14 de março de 2027
14/03 às 01:30 em Nova York: existe
14/03 às 02:30 em Nova York: não existe
14/03 às 03:30 em Nova York: existe
```

A documentação do Scheduler diz o que acontece com o `cron`: a execução daquele dia é **pulada**. Na noite em que o relógio volta, 2h30 acontece duas vezes, e ele roda **uma**. Para o agendamento único, com `at`, ela não diz. Por isso a função `existe` confere antes, e a tela pede outro horário.

Duas regras evitam quase tudo: não agende nada importante entre 1h e 3h, e deixe a pessoa escolher o fuso pela **cidade**, e não por "UTC-3".

## Remarcar e cancelar

```py agenda.py
def remarcar(id, quando):
    visita = tabela.get_item(Key={"id": id}, ConsistentRead=True)["Item"]
    versao = int(visita.pop("versao")) + 1
    visita.pop("estado")
    desmarcar_lembretes(id)
    marcar({**visita, "quando": quando}, versao)

def cancelar(id):
    tabela.update_item(Key={"id": id}, UpdateExpression="SET estado = :c", ExpressionAttributeValues={":c": "cancelada"})
    desmarcar_lembretes(id)

def desmarcar_lembretes(id):
    for nome in ANTES:
        try:
            relogio.delete_schedule(Name=f"{id}-{nome}", GroupName=GRUPO)
        except relogio.exceptions.ResourceNotFoundException:
            pass  # já tocou, ou nunca existiu
```

No cancelamento, a ordem importa. Primeiro a visita muda de estado; depois os despertadores são apagados. Se a segunda parte falhar, o toque vem, e a função encontra "cancelada".

Na ordem inversa, uma falha no meio deixaria a visita de pé e **sem** lembrete. Ninguém perceberia.

## Decidir na hora do toque

```py avisar.py
def avisar(toque):
    visita = tabela.get_item(Key={"id": toque["visita"]}, ConsistentRead=True).get("Item")
    if not visita or visita["estado"] != "marcada":
        return "cancelada: nada a dizer"
    if visita["versao"] != toque["versao"]:
        return "toque de um horário antigo"
    try:  # o mesmo toque pode chegar duas vezes
        tabela.update_item(Key={"id": toque["visita"]}, UpdateExpression="ADD avisados :l", ConditionExpression="NOT contains(avisados, :n)",
                           ExpressionAttributeValues={":l": {f"{toque['lembrete']}-{toque['versao']}"}, ":n": f"{toque['lembrete']}-{toque['versao']}"})
    except tabela.meta.client.exceptions.ConditionalCheckFailedException:
        return "já avisado"
    enviar(visita, toque["lembrete"])
    return "avisado"
```

```text Quatro toques chegam na função
o toque certo:             avisado
o mesmo toque, de novo:    já avisado
toque do horário antigo:   toque de um horário antigo
visita cancelada:          cancelada: nada a dizer
mensagens enviadas:        1
```

Os três recusados são casos reais:

- **De novo**: o Scheduler e a fila prometem entregar **pelo menos** uma vez. Duas acontece.
- **Horário antigo**: a pessoa remarcou às 15h29m59s. O toque das 15h30 já estava na fila, com a versão 1. A visita está na 2.
- **Cancelada**: o apagar falhou, ou chegou tarde.

A anotação de "avisado" vem **antes** do envio. Se a máquina cair entre os dois, aquela pessoa fica sem o lembrete. Na ordem contrária, ela receberia dois. Não há jeito de garantir exatamente um quando o envio é um serviço de fora; é preciso **escolher** qual falha incomoda menos. Para um lembrete, calar. Para um alarme de incêndio, repetir.

## Conferir se está vivo

Um agendador falha em silêncio: o que não aconteceu não gera erro. Crie um **lembrete de teste** por hora, que grava o horário em uma métrica, e um alarme para quando a métrica **faltar**. Ele percebe uma permissão retirada ou uma função quebrada antes dos clientes.

O próximo projeto é [o encurtador de links](/conceitos/encurtador-na-aws-o-caso).

> [!atencao] Testar só com o próprio fuso
>
> A equipe em São Paulo testa com visitas em São Paulo, e tudo passa. Ponha no conjunto de testes uma visita em Manaus, uma em Nova York na semana da mudança e uma às 23h30, que na véspera já é outro dia.
