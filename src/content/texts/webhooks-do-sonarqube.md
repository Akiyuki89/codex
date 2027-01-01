> [!definicao]
>
> Um **webhook** é uma ligação ao contrário: em vez de você perguntar "já acabou?" a cada minuto, o **SonarQube avisa**. Ele faz um `POST` para um endereço seu, com o veredito em JSON.

> [!analogia] A campainha
>
> Ficar indo ao portão de cinco em cinco minutos ver se a encomenda chegou cansa. A **campainha** resolve: o entregador toca. Só que qualquer um toca campainha. Por isso a encomenda importante vem com um **lacre**, e você confere o lacre antes de assinar.

```animacao
campainha-e-lacre-sonar
```

## Um receptor em 20 linhas

```js receptor.mjs
import { createServer } from 'node:http'
import { createHmac, timingSafeEqual } from 'node:crypto'

const SEGREDO = process.env.SEGREDO_DO_WEBHOOK

createServer((pedido, resposta) => {
  const partes = []
  pedido.on('data', (p) => partes.push(p)).on('end', () => {
    const corpo = Buffer.concat(partes)
    const certo = Buffer.from(createHmac('sha256', SEGREDO).update(corpo).digest('hex'))
    const veio = Buffer.from(pedido.headers['x-sonar-webhook-hmac-sha256'] ?? '')
    if (certo.length !== veio.length || !timingSafeEqual(certo, veio)) {
      console.log('assinatura errada: ignorado')
      return resposta.writeHead(401).end()
    }
    const { project, qualityGate } = JSON.parse(corpo)
    console.log(`${project.key}: ${qualityGate.status}`)
    resposta.writeHead(204).end()
  })
}).listen(8080)
```

A assinatura é calculada sobre o corpo **como ele chegou**, byte por byte. Converter para JSON antes de conferir muda os espaços e quebra a conta.

## Cadastre e analise

```bash
curl -s -u "$SONAR_TOKEN:" -X POST "$SONAR/api/webhooks/create" \
  -d name=aviso -d project=oficina \
  -d url=http://receptor:8080/ --data-urlencode "secret=$SEGREDO_DO_WEBHOOK"
sonar-scanner
```

```text o que o receptor escreveu
oficina: OK
assinatura errada: ignorado
```

A segunda linha é um `POST` falso, mandado por nós **sem** a assinatura certa.

## O que vem no corpo

```text os campos de uma entrega real
{
  "status": "SUCCESS",
  "project": "oficina",
  "branch": "main",
  "qualityGate": {
    "name": "Sonar way",
    "status": "OK",
    "condicoes": 4
  }
}
```

`status` diz se a **tarefa** terminou. `qualityGate.status` diz se o **código** passou. São duas perguntas diferentes.

## Regras do servidor

| Regra | Valor |
| --- | --- |
| Prazo para atender | 10 segundos |
| Tenta de novo se falhar | Não |
| Quantos por projeto | 10, mais 10 globais |
| Histórico das entregas | 30 dias |
| Endereços de rede privada | **Bloqueados** de fábrica |

O último pega quase todo mundo. O servidor recusa chamar endereços internos, para que ninguém o use como ponte para dentro da rede. Libere **só** o que precisa, em `sonar.validateWebhooks.allowedAddresses`. Para este teste, com os dois em uma rede fechada do Docker, a conferência foi desligada.

```ramos
Não chegou nada
A última entrega mostra erro -> Leia na tela: Project Settings, Webhooks
Nenhuma entrega aparece -> A análise não terminou, ou o webhook é de outro projeto
Chega, e a assinatura não bate -> Você está calculando sobre o JSON convertido
Demora mais de 10 segundos para responder -> Responda logo, e faça o trabalho depois
```

> [!atencao] Campainha com lacre
>
> O servidor toca quando acaba. Confira o lacre, responda rápido, e só então faça o que tem de fazer.
