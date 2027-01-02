> [!definicao]
>
> Uma tarefa do DataSync pode ter um **horário**. Ela acorda, compara os dois lados, copia o que mudou, confere e volta a dormir.

> [!analogia] O padeiro da madrugada
>
> Às quatro, a cidade dorme e o forno está livre. O padeiro olha a prateleira, vê o que falta e assa **só aquilo**. Às seis está tudo pronto, e ninguém viu. Se um dia ele não vem, o problema não é o pão: é descobrir **às oito**, com a fila na porta. Por isso há um combinado: às cinco e meia, ele manda uma mensagem.

```animacao
padeiro-da-madrugada-aws
```

## O horário é UTC

Todo mundo erra isso uma vez. O relógio do DataSync é o de Londres, sem horário de verão. Quatro da manhã em São Paulo:

```py fuso.py
from datetime import datetime
from zoneinfo import ZoneInfo

for local in ("04:00", "22:30"):
    h = datetime.fromisoformat(f"2027-01-04T{local}").replace(tzinfo=ZoneInfo("America/Sao_Paulo"))
    u = h.astimezone(ZoneInfo("UTC"))
    virou = " (já é o dia seguinte)" if u.date() != h.date() else ""
    print(f"{local} em São Paulo = cron({u.minute} {u.hour} * * ? *){virou}")
```

```bash
python3 fuso.py
```

```text saída
04:00 em São Paulo = cron(0 7 * * ? *)
22:30 em São Paulo = cron(30 1 * * ? *) (já é o dia seguinte)
```

Com dias da semana, a virada do dia importa: "segunda às 22:30" aqui é **terça** em UTC.

## A tarefa agendada, em Terraform

Com limite de banda, relatório e uma janela da madrugada. Conferido com `terraform validate`:

```hcl agenda.tf
resource "aws_cloudwatch_log_group" "datasync" {
  name              = "/aws/datasync/fotos"
  retention_in_days = 30
}

resource "aws_datasync_task" "fotos" {
  name                     = "fotos-toda-madrugada"
  source_location_arn      = var.origem
  destination_location_arn = var.destino
  cloudwatch_log_group_arn = aws_cloudwatch_log_group.datasync.arn

  schedule {
    schedule_expression = "cron(0 7 * * ? *)" # 04:00 em São Paulo
  }
  options {
    transfer_mode          = "CHANGED"
    preserve_deleted_files = "PRESERVE"
    verify_mode            = "ONLY_FILES_TRANSFERRED"
    bytes_per_second       = 6250000 # 50 Mbps
    log_level              = "TRANSFER"
  }
  excludes {
    filter_type = "SIMPLE_PATTERN"
    value       = "*.tmp|*/.cache"
  }
}

# avisa quando uma execução termina em erro
resource "aws_cloudwatch_event_rule" "falhou" {
  name = "datasync-falhou"
  event_pattern = jsonencode({
    source      = ["aws.datasync"]
    detail-type = ["DataSync Task Execution State Change"]
    detail      = { State = ["ERROR"] }
  })
}

resource "aws_cloudwatch_event_target" "aviso" {
  rule = aws_cloudwatch_event_rule.falhou.name
  arn  = var.topico
}
```

O resultado:

```text saída
Success! The configuration is valid.
```

## Cabe na madrugada?

A rodada lista **tudo** para achar o que mudou. Com muitos arquivos, a lista demora mais que a cópia:

```py janela.py
def rodada(arquivos, mudou_gb, por_segundo=3000, mbps=50):
    lista = arquivos / por_segundo / 60
    copia = mudou_gb * 8000 / mbps / 60
    return lista, copia
for nome, n, gb in [("fotos", 300_000, 8), ("arquivo morto", 40_000_000, 1)]:
    l, c = rodada(n, gb)
    print(f"{nome:<14} listar {l:>4.0f} min + copiar {c:>3.0f} min = {(l + c) / 60:.1f} h".replace(".", ","))
```

```bash
python3 janela.py
```

```text saída
fotos          listar    2 min + copiar  21 min = 0,4 h
arquivo morto  listar  222 min + copiar   3 min = 3,7 h
```

O ritmo de 3.000 arquivos por segundo é suposição: meça o seu na primeira execução. Se não cabe, divida por pasta, em várias tarefas, ou use um **manifesto**, que é a lista pronta dos arquivos a copiar e dispensa a busca.

Se a rodada anterior ainda não acabou, a próxima espera na fila. Duas execuções da mesma tarefa não correm juntas.

## A agenda que se desliga

Depois de falhar muitas vezes seguidas pelo mesmo motivo, como credencial vencida, a AWS pode **desativar** a agenda. Ela não volta sozinha. Um alarme sobre erro avisa no começo; para o silêncio total, vigie a **ausência** de sucesso: nenhuma execução boa nas últimas 26 horas.

```ramos
De quanto em quanto tempo?
Uma vez por dia, cópia de segurança -> DataSync agendado
De hora em hora -> Ainda serve. É o mínimo
A cada poucos minutos, ou assim que o arquivo chega -> Evento do S3 com Lambda, ou replicação
As pessoas precisam abrir a pasta pelos dois lados -> Storage Gateway
Disparar depois de outra tarefa -> Step Functions ou EventBridge, sem a agenda dele
```

## Quanto custa

Cobra-se o que foi **copiado**, e não o que foi listado. Uma noite sem novidades custa os pedidos de listagem. No modo avançado, há um valor por execução: US$ 0,55 no exemplo da página de preços. De hora em hora, são uns US$ 400 por mês só disso. Use o básico para rodadas muito frequentes.

> [!nao] Relatório de tarefa
>
> Ligue o *task report* na primeira semana. Ele grava no S3 a lista do que foi copiado, pulado e recusado. Responde em um minuto a "o arquivo tal foi?".

> [!atencao] Sincronização não é backup
>
> Se alguém apaga ou estraga um arquivo na origem, a próxima rodada leva o estrago. Ligue o [versionamento](/conceitos/versionamento-e-protecao-contra-exclusao-no-s3) no bucket de destino, e mantenha `PRESERVE`.
