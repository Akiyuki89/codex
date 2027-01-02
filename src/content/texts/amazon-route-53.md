> [!definicao]
>
> **Amazon Route 53** é o serviço de [DNS](/conceitos/dns) da AWS. DNS é o que transforma `quitanda.com.br` num endereço de máquina. O número 53 é a porta que esse serviço usa na internet desde sempre.

> [!analogia] A lista telefônica
>
> Ninguém decora o telefone da quitanda: procura-se o nome na lista. Mudou de número? Corrige-se a lista, e a placa da rua continua igual. Só que muita gente **anotou** o número antigo num papel na geladeira e vai continuar ligando para ele até jogar o papel fora.

```animacao
lista-telefonica-aws
```

## As três tarefas

| Tarefa | O que é | Dá para fazer em outro lugar? |
| --- | --- | --- |
| **Registrar** | Comprar o nome, por ano | Sim. `.com.br` é no Registro.br |
| **Responder** | Guardar os registros e responder ao mundo | É o que quase todos usam no Route 53 |
| **Vigiar** | Testar destinos e trocar quando caem | Só com ele respondendo |

## O que acontece quando alguém digita o nome

**De quitanda.com.br a um endereço**

```fluxo
Celular do cliente | "qual o endereço de quitanda.com.br?"
Resolvedor da operadora | se já sabe, responde na hora
Servidores raiz | "pergunte a quem cuida do .br"
Servidores do .com.br | "pergunte a estes quatro da AWS"
Route 53 | "é 198.51.100.20, e vale por 60 segundos"
O resolvedor guarda por 60 segundos | e responde a todos os clientes dele
```

O último passo é o papel na geladeira. Chama-se **TTL**, e explica quase todo "mudei e não mudou".

## Criar a zona

```bash
ZONA=$(aws route53 create-hosted-zone --name quitanda.com.br \
  --caller-reference "$(date +%s)" --query HostedZone.Id --output text)

cat > registro.json <<'J'
{"Changes": [{"Action": "UPSERT", "ResourceRecordSet": {
  "Name": "www.quitanda.com.br", "Type": "A", "TTL": 60,
  "ResourceRecords": [{"Value": "198.51.100.20"}]}}]}
J
aws route53 change-resource-record-sets --hosted-zone-id $ZONA \
  --change-batch file://registro.json --query ChangeInfo.Status --output text

aws route53 list-resource-record-sets --hosted-zone-id $ZONA \
  --query 'ResourceRecordSets[].[Name,Type,TTL]' --output text
```

```text saída
INSYNC
quitanda.com.br.	NS	172800
quitanda.com.br.	SOA	900
www.quitanda.com.br.	A	60
```

Os registros `NS` e `SOA` nascem com a zona e não devem ser apagados. A saída vem de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack). Na AWS, a primeira resposta é `PENDING`, e em cerca de um minuto vira `INSYNC`: todos os servidores do mundo já sabem.

`UPSERT` quer dizer "crie ou atualize". Use-o no lugar de `CREATE`, que falha se o registro existe.

## Ligar o domínio à zona

Criar a zona **não muda nada** na internet. Falta avisar quem vendeu o domínio:

1. Peça os quatro servidores de nome: `aws route53 get-hosted-zone --id … --query DelegationSet.NameServers`.
2. No Registro.br, no painel do domínio, troque os servidores DNS por esses quatro.
3. Espere. A troca pode levar de minutos a dois dias.
4. Confira com `dig NS quitanda.com.br +short`.

Antes da troca, **copie todos os registros antigos** para a zona nova. Os de e-mail (`MX` e os `TXT`) são os esquecidos de sempre, e o e-mail para.

O erro que mais prende iniciantes: apagar a zona e criar outra. A nova vem com **outros quatro** servidores, e o domínio fica apontando para os antigos, que não respondem mais.

## O papel na geladeira, simulado

```py geladeira.py
TTL = 300
mudanca = 1000                       # segundo em que o endereço foi trocado
anotou = {"Ana": 720, "Beto": 990, "Caio": 1010}   # quando cada operadora perguntou

for nome, t in anotou.items():
    velho = t < mudanca
    print(f"{nome}: recebe {'o endereço antigo até ' + str(t + TTL) if velho else 'já o novo'}"
          + (f", {t + TTL - mudanca} s depois da troca" if velho else ""))
print("pior caso:", TTL, "segundos")
```

```bash
python3 geladeira.py
```

```text saída
Ana: recebe o endereço antigo até 1020, 20 s depois da troca
Beto: recebe o endereço antigo até 1290, 290 s depois da troca
Caio: recebe já o novo
pior caso: 300 segundos
```

Por isso, antes de uma mudança planejada, baixe o TTL para 60 **com um dia de antecedência**. Depois volte para algo como 3.600, que responde mais rápido e custa menos consultas.

## Quanto custa

| Item | Preço, em janeiro de 2027 |
| --- | --- |
| Zona | US$ 0,50 por mês cada, até 25 |
| Consulta padrão | US$ 0,40 por milhão |
| Consulta a um [alias](/conceitos/tipos-de-registro-e-alias-na-aws) para recurso da AWS | Zero |
| Domínio | Por ano, conforme a terminação |

Um site com 5 milhões de consultas por mês, todas pagas, gasta US$ 2,50. É raro o DNS pesar na conta. Uma zona apagada em até 12 horas não é cobrada.

## Disponibilidade

Os quatro servidores ficam em quatro terminações diferentes (`.com`, `.net`, `.org`, `.co.uk`), para que a falha de uma não leve as outras. A AWS promete **100%** nas respostas, o que é raro. A parte que **altera** registros mora na Virgínia, e já esteve fora em dias ruins: um plano de recuperação que depende de editar registros na hora é frágil. Prefira a troca automática por [health check](/conceitos/health-checks-e-troca-automatica-de-destino-na-aws).

> [!nao] Zona avançada
>
> No fim de 2026 surgiu a *Advanced Hosted Zone*, por mais US$ 5 por mês, com recursos como cair para a resposta pública quando um nome não existe na zona privada. Para um site comum, a zona padrão atende.

> [!atencao] Quem controla o DNS controla tudo
>
> Com acesso à zona, alguém desvia o site, o e-mail e ainda emite certificados no seu nome. Poucas pessoas com permissão, segundo fator no Registro.br também, e um aviso a cada mudança na zona.
