> [!definicao]
>
> Depois do alerta vem a pergunta: **o que mais essa credencial fez?** O **Amazon Detective** responde com um mapa pronto: quem falou com quem, quando, e se aquilo era normal. O **Amazon Security Lake** junta registros de segurança de todas as contas e fontes em um [lago de dados](/conceitos/o-que-e-um-data-lake-no-lake-formation), no formato aberto **OCSF**.

> [!analogia] O mapa de barbante
>
> O investigador do filme tem uma parede com fotos ligadas por **barbante**: este conhece aquele, que esteve ali na terça. É o Detective. Para montar a parede, alguém precisou antes recolher cadernos de **dez porteiros**, cada um com a sua letra, e passar tudo para **uma ficha igual**. É o Security Lake.

```animacao
mapa-de-barbante-aws
```

## Detective: o mapa

Ele lê CloudTrail, fluxos de rede, achados do GuardDuty e, se você ligar, EKS. Monta um **grafo** com até um ano de comportamento. A partir de um achado, você pergunta:

- Este papel costuma chamar essas ações? A essa hora?
- De que endereços? Algum deles aparece em **outro** alerta?
- O que foi criado nessa janela?

Ele junta achados relacionados em um **grupo**, com a linha do tempo. O trabalho de uma tarde no Athena vira dez minutos de cliques.

Precisa do GuardDuty ligado, e leva cerca de duas semanas para conhecer o normal. Ligar no dia do incidente ajuda pouco.

## Security Lake: uma ficha só

Cada fonte escreve do seu jeito. O CloudTrail diz `sourceIPAddress`; a VPC diz `srcaddr`; o firewall, outra coisa. O **OCSF** dá um nome só para cada ideia. Um exemplo pequeno dessa tradução:

```json bruto.json
{
  "cloudtrail": [
    {"eventTime": "2027-01-02T03:10:05Z", "eventName": "CreateAccessKey", "sourceIPAddress": "203.0.113.50", "userIdentity": {"arn": "role/equipe-loja"}},
    {"eventTime": "2027-01-02T09:00:00Z", "eventName": "DescribeInstances", "sourceIPAddress": "198.51.100.7", "userIdentity": {"arn": "role/plantao"}}
  ],
  "vpc": [
    {"start": 1798858920, "srcaddr": "10.0.1.15", "dstaddr": "203.0.113.50", "bytes": 48200000, "action": "ACCEPT"}
  ]
}
```

```py uma_ficha.py
import json
from datetime import datetime, timezone

def do_cloudtrail(e):
    quando = datetime.fromisoformat(e["eventTime"])
    return {"time": quando, "class": "API Activity", "ip": e["sourceIPAddress"],
            "actor": e["userIdentity"]["arn"], "what": e["eventName"]}

def da_vpc(e):
    quando = datetime.fromtimestamp(e["start"], timezone.utc)
    return {"time": quando, "class": "Network Activity", "ip": e["dstaddr"],
            "actor": e["srcaddr"], "what": f"enviou {e['bytes'] / 1e6:.0f} MB"}

b = json.load(open("bruto.json"))
fichas = [do_cloudtrail(e) for e in b["cloudtrail"]] + [da_vpc(e) for e in b["vpc"]]

suspeito = "203.0.113.50"
for f in sorted((f for f in fichas if f["ip"] == suspeito), key=lambda f: f["time"]):
    print(f"{f['time']:%H:%M:%S}  {f['class']:<17} {f['actor']:<18} {f['what']}")
```

```bash
python3 uma_ficha.py
```

```text saída
03:02:00  Network Activity  10.0.1.15          enviou 48 MB
03:10:05  API Activity      role/equipe-loja   CreateAccessKey
```

O mesmo endereço criou uma chave e, minutos antes, recebeu 48 MB de uma máquina interna. Separados, nenhum dos dois registros chama atenção. Juntos, contam uma história. Só foi possível juntar porque as duas fontes passaram a dizer `ip`.

O Security Lake faz isso em escala, grava em Parquet no **seu** S3 e deixa consultar por Athena ou por ferramentas de outras empresas. Recebe também fontes de fora da AWS, se chegarem em OCSF.

## Qual dos dois

| | Detective | Security Lake |
| --- | --- | --- |
| Para quem | Quem investiga | Quem guarda e cruza tudo |
| Forma | Telas prontas | Arquivos e tabelas, com SQL |
| Guarda | Até 1 ano, no serviço | O que você definir, no seu S3 |
| Fontes de fora da AWS | Não | Sim |
| Precisa saber consultar? | Não | Sim |

Os dois conversam: o Detective consegue buscar os registros originais no Lake.

## Quanto custa

São Paulo, janeiro de 2027:

- **Detective**: US$ 4,50 por GB lido, nos primeiros 1.000 GB.
- **Security Lake**: US$ 0,75 por GB de CloudTrail, US$ 0,45 por GB das outras fontes e US$ 0,035 por GB de conversão, **mais** o S3 e as consultas.

Os dois cobram por **volume**, e o volume é o dos seus registros de rede. Antes de ligar, veja quantos GB por dia o GuardDuty diz que lê.

## Você precisa de um deles?

```ramos
Como é a sua empresa?
Poucas contas, sem equipe de segurança -> Nenhum. CloudTrail no S3 e Athena
Várias contas, alguém investiga todo mês -> Detective
Auditoria pede anos de registro consultável -> Security Lake
Já existe um SIEM -> Security Lake alimentando o SIEM com menos volume
```

O terceiro caso evita um erro caro: mandar tudo para o [SIEM](/conceitos/siem), que cobra por volume. Guarda-se tudo no Lake, e sobe-se só o que tem regra de alerta.

## Consultas que valem guardar

Para quem fica no Athena, tenha estas prontas **antes** do dia ruim:

1. Tudo que esta chave fez, em ordem.
2. Tudo que veio deste endereço, em todas as contas.
3. Chaves, usuários e papéis criados nas últimas 24 horas.
4. Chamadas em regiões que não usamos.

O artigo [investigar uma mudança no CloudTrail](/conceitos/investigar-uma-mudanca-no-cloudtrail) mostra a primeira.

> [!nao] Guarde longe de quem administra
>
> O lago de segurança mora na conta de registros, com [trava de exclusão](/conceitos/object-lock-arquivos-que-ninguem-apaga-no-s3). Registro que o suspeito consegue apagar não é prova.

> [!atencao] Ferramenta não investiga sozinha
>
> O Detective mostra que o papel `plantao` fez algo fora do normal às 3h. Só uma pessoa sabe que naquela noite houve uma migração. Antes de concluir, pergunte ao dono do sistema.
