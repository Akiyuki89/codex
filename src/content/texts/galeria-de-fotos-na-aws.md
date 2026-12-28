> [!definicao]
>
> Um sistema **movido por eventos** não fica perguntando se há trabalho. Cada coisa que acontece (**uma foto chegou**) gera um aviso, e o aviso acorda quem precisa agir. Quando não há foto, nada roda e quase nada é cobrado.

> [!analogia] O forno da olaria
>
> Na olaria do bairro, você deixa o vaso cru numa **prateleira** e vai para casa. O oleiro pega as peças quando o forno tem lugar. Se vinte pessoas chegam juntas, a prateleira enche, e ninguém fica parado na porta do forno segurando o vaso. A prateleira é a fila. O forno é a função.

```animacao
forno-da-olaria-aws
```

## O que a galeria faz

A **Varal** é um serviço inventado para este projeto. Cada pessoa tem álbuns, e só ela os vê.

**O caminho de uma foto**

```fluxo
[Celular] pede licença para enviar
[Balde das originais (S3)] recebe o arquivo, direto do celular
[Fila (SQS)] guarda o aviso de que a foto chegou
[Função (Lambda)] confere, reduz e grava duas cópias
[Catálogo (DynamoDB)] marca a foto como pronta
[Vitrine (CloudFront)] entrega as cópias a quem pode ver
```

O navegador recebe a resposta na hora em que pede para enviar. O trabalho pesado acontece depois, longe dele.

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Envio pesado | Cada foto de vários MB atravessa a sua API | O celular envia direto ao S3, com uma licença curta |
| Aviso repetido | O mesmo evento chega duas vezes, e o trabalho dobra | A foto só sai de "esperando" uma vez |
| Foto estragada | Um arquivo ruim trava a fila ou repete as vizinhas | Recusa definitiva, resposta parcial e fila de sobras |
| Foto exposta | O endereço de uma foto de família cai na internet | Baldes fechados, autorização por álbum e com prazo |
| Conta alta | Entregar a original em cada miniatura | Duas cópias pequenas, e a original vai para um arquivo barato |

## As pastas

```arvore
galeria/
├── src/
│   ├── dominio/  # o que é uma foto e em que estado ela pode estar
│   ├── aplicacao/  # os três casos de uso e as portas
│   ├── infra/  # S3, DynamoDB, CloudFront, sharp e as versões em memória
│   └── lambdas/  # as duas funções: api e processar
├── infra/  # o Terraform
│   ├── nucleo/  # baldes, fila e tabela
│   └── tests/
├── local/  # a nuvem de mentira
├── medir/
├── testes/
└── empacotar.ts
```

## Sem conta e sem fatura

**Nada deste projeto foi criado numa conta de verdade da AWS.** Cada parte foi provada de um jeito, e nenhum deles é a nuvem:

| Parte | Como foi provada | O que falta provar |
| --- | --- | --- |
| Regra e funções | Testes no Node 26, com fotos de verdade | Tempo de partida e memória dentro da Lambda |
| S3, SQS e DynamoDB | Emulador, com os mesmos recursos do Terraform | Limites, demora e permissões reais |
| Permissões, API, login, CloudFront | `terraform validate` e testes com provedor simulado | Que a AWS aceita e se comporta assim |
| Preço | Conta feita com a lista oficial | A sua fatura |

O emulador é o [moto](https://docs.getmoto.org/), um programa livre que imita a AWS. Ele é gentil demais: numa prova nossa, aceitou um envio com a **assinatura trocada** e outro de 30 MB, que a AWS recusaria. Ele serve para provar o encaixe das peças. A segurança, só a nuvem de verdade prova.

Usamos Node 26.13, TypeScript 7.1, SDK da AWS 3.1197, sharp 0.35.6, Terraform 1.17.3, provedor da AWS 6.75.0 e moto 5.2.7.

## O laboratório

```bash local/ligar.sh
#!/usr/bin/env bash
# Liga o emulador moto e cria nele o núcleo da galeria, com o mesmo Terraform de produção.
set -euo pipefail
cd "$(dirname "$0")"
emulador=${EMULADOR:-25580} atalho=${ATALHO:-25581}

[ -d venv ] || { python3 -m venv venv && venv/bin/pip install -q 'moto[server]==5.2.7'; }
venv/bin/moto_server -H 127.0.0.1 -p "$emulador" >emulador.log 2>&1 &
echo $! >emulador.pid
node atalho.ts "$atalho" "$emulador" >atalho.log 2>&1 &
echo $! >atalho.pid
until curl -s "http://127.0.0.1:$emulador" >/dev/null; do sleep 0.3; done

export AWS_ACCESS_KEY_ID=lab AWS_SECRET_ACCESS_KEY=lab AWS_REGION=sa-east-1 AWS_EC2_METADATA_DISABLED=true
rm -f nuvem/terraform.tfstate*
terraform -chdir=nuvem init >/dev/null
HTTP_PROXY=http://127.0.0.1:$atalho AWS_ENDPOINT_URL=http://aws.lab \
  terraform -chdir=nuvem apply -auto-approve | grep '^Apply'

terraform -chdir=nuvem output -json pecas | node -e '
const p = JSON.parse(require("fs").readFileSync(0, "utf8"))
console.log(`export AWS_ACCESS_KEY_ID=lab AWS_SECRET_ACCESS_KEY=lab AWS_REGION=sa-east-1
export AWS_ENDPOINT_URL=http://127.0.0.1:'"$emulador"' S3_POR_CAMINHO=sim
export TABELA=${p.tabela} BALDE_ORIGINAIS=${p.originais} BALDE_PRONTAS=${p.prontas}
export FILA=${p.fila} SOBRAS=${p.sobras}`)' >lab.env
echo "Pronto. Agora: . local/lab.env"
```

```hcl local/nuvem/main.tf
# O mesmo núcleo que vai para a AWS, criado no emulador.
provider "aws" {
  region            = "sa-east-1"
  s3_use_path_style = true
}

module "nucleo" {
  source = "../../infra/nucleo"
  nome   = "galeria"
  site   = "http://localhost:5173"
}

output "pecas" {
  value = module.nucleo.pecas
}
```

```ts local/atalho.ts
// O Terraform chama endereços como 123456789012.aws.lab. Este atalho leva todos ao emulador.
import { createServer, request } from 'node:http'

const [porta, emulador] = process.argv.slice(2).map(Number)

createServer((pedido, resposta) => {
  const { pathname, search } = new URL(pedido.url!, 'http://aws.lab')
  const saida = request(
    { port: emulador, host: '127.0.0.1', method: pedido.method, path: pathname + search, headers: { ...pedido.headers, host: `127.0.0.1:${emulador}` } },
    (volta) => {
      resposta.writeHead(volta.statusCode!, volta.headers)
      volta.pipe(resposta)
    },
  )
  saida.on('error', () => resposta.destroy())
  pedido.pipe(saida)
}).listen(porta, '127.0.0.1')
```

```bash local/desligar.sh
#!/usr/bin/env bash
cd "$(dirname "$0")"
kill "$(cat emulador.pid)" "$(cat atalho.pid)"
rm -f emulador.pid atalho.pid lab.env nuvem/terraform.tfstate*
```

O `nuvem/main.tf` aponta para o **mesmo** `infra/nucleo` de produção. O que muda é só o endereço da nuvem. O atalho existe porque o Terraform chama alguns serviços por nomes que não existem no seu computador.

O emulador tem baldes, fila e tabela, mas não liga a fila à função. Essa ligação, que na AWS é um serviço pronto, nós imitamos:

```ts local/ponte.ts
import { DeleteMessageCommand, ReceiveMessageCommand, type SQSClient } from '@aws-sdk/client-sqs'
import type { SQSBatchResponse, SQSEvent } from 'aws-lambda'

type Funcao = (lote: SQSEvent, contexto: { getRemainingTimeInMillis(): number }) => Promise<SQSBatchResponse>

/** O que a AWS faz entre a fila e a função: entrega um lote e apaga só o que deu certo. */
export async function esvaziar(sqs: SQSClient, fila: string, funcao: Funcao) {
  let entregas = 0
  for (;;) {
    const { Messages = [] } = await sqs.send(
      new ReceiveMessageCommand({ QueueUrl: fila, MaxNumberOfMessages: 5, VisibilityTimeout: 1, WaitTimeSeconds: 2 }),
    )
    if (Messages.length === 0) return entregas
    entregas += Messages.length
    const lote = { Records: Messages.map((m) => ({ messageId: m.MessageId, body: m.Body })) } as SQSEvent
    const { batchItemFailures } = await funcao(lote, { getRemainingTimeInMillis: () => 60_000 })
    const falhas = new Set(batchItemFailures.map((f) => f.itemIdentifier))
    for (const m of Messages) {
      if (falhas.has(m.MessageId!)) continue
      await sqs.send(new DeleteMessageCommand({ QueueUrl: fila, ReceiptHandle: m.ReceiptHandle }))
    }
  }
}
```

```bash
npm install
local/ligar.sh && . local/lab.env
npm run nuvem
local/desligar.sh
```

## Aonde queremos chegar

| Pergunta | Versão apressada | Versão final |
| --- | --- | --- |
| Peso de uma página com 50 fotos | 92 MB | 0,7 MB |
| Processador gasto para reduzir uma foto | 234 ms | 137 ms |
| Reduções para 196 fotos boas, com falhas e repetições | 243 | 196 |
| Itens lidos para abrir um álbum, com 10.000 na tabela | 10.000 | 50 |
| Assinar os 100 endereços de uma página | 85 ms | 0,7 ms |
| Conta calculada para 100 mil fotos por mês | US$ 1.190 | US$ 61 |

As cinco primeiras linhas foram medidas num computador de 16 processadores lógicos. A última é uma **conta**, com suposições que você pode trocar.

> [!atencao] Nem toda galeria precisa disto
>
> Para o álbum de uma família só, uma pasta compartilhada resolve. Este desenho começa a valer quando há **muita gente enviando em horários imprevisíveis**. Ele cobra o preço em peças: são oito serviços da AWS para entender, permitir e vigiar.
