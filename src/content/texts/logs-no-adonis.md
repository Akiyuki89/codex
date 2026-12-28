> [!definicao]
>
> Um **log** é uma anotação do que o sistema fez: a hora, a gravidade, a frase e os dados. O Adonis usa o **Pino**, um registrador rápido, e já entrega um pronto em `ctx.logger`.

> [!analogia] A caderneta da babá
>
> “14h, mamou. 15h, dormiu. **16h, febre de 38.**” A mãe não estava lá, mas lê e entende o dia. A babá não anota cada piscada, e a febre fica em destaque. Um bom log é isso: poucas linhas, com hora, e o grave salta aos olhos.

```animacao
caderneta-da-baba-adonisjs
```

## Escrever

```ts start/routes.ts
import Quarto from '#models/quarto'

router.get('/quartos/:id', async ({ params, logger }) => {
  logger.info({ quarto: params.id }, 'buscando quarto')

  const quarto = await Quarto.find(params.id)
  if (!quarto) {
    logger.warn({ quarto: params.id }, 'quarto não existe')
    return { mensagem: 'não achei' }
  }
  return { nome: quarto.nome }
})
```

```bash
curl http://localhost:3333/quartos/99
```

```text No terminal, em desenvolvimento
[22:20:21.033] INFO (423928): buscando quarto
    request_id: "7e914a74-68dd-4173-8344-e850f5ffec2e"
    quarto: "99"
[22:20:21.041] WARN (423928): quarto não existe
    request_id: "7e914a74-68dd-4173-8344-e850f5ffec2e"
    quarto: "99"
```

O `request_id` é o mesmo nas duas linhas. Com cem pessoas ao mesmo tempo, é ele que separa a história de cada uma. Fora de um pedido, importe o serviço: `import logger from '@adonisjs/core/services/logger'`.

Primeiro o **objeto**, depois a **frase**. Assim dá para procurar por `quarto = 99`, sem caçar no meio do texto.

## Seis níveis

| Nível | Para quê | Exemplo |
| --- | --- | --- |
| `trace` e `debug` | Investigar | O conteúdo de um cálculo |
| `info` | Fato normal | Reserva criada |
| `warn` | Estranho, mas seguiu | Pagamento demorou, tentei de novo |
| `error` | Uma operação falhou | O e-mail não saiu |
| `fatal` | O sistema vai parar | Sem banco ao ligar |

O `LOG_LEVEL` do `.env` é o piso. Com `info`, o que é `debug` nem aparece. Para investigar um problema, baixe o piso, sem mexer no código.

## Em produção

```bash
curl http://localhost:3333/quartos/99
```

```json Uma linha por fato (aqui, a segunda)
{"level":40,"time":1798410022357,"pid":423963,"hostname":"pousada","request_id":"vq8k…","quarto":"99","msg":"quarto não existe"}
```

Cada linha é um JSON na **saída padrão**. O 40 é o `warn`. Não grave arquivos você mesmo: a hospedagem recolhe a saída e guarda.

## Anotar um erro

```ts rascunho.ts
import logger from '@adonisjs/core/services/logger'

try {
  await fetch('http://127.0.0.1:9/pagar')
} catch (err) {
  logger.error({ err, reserva: 12 }, 'pagamento não respondeu')
}
```

```text Saída
[22:20:23.520] ERROR (424004): pagamento não respondeu
    reserva: 12
    err: {
      "type": "TypeError",
      "message": "fetch failed: bad port",
      "stack":
```

O nome `err` é especial: com ele, o log traz o tipo, a mensagem e a pilha do erro. Com outro nome, você pode ficar sem parte disso. Erros que ninguém tratou já são anotados pelo [handler](/conceitos/erros-no-adonis).

## O que nunca anotar

Senha, token, número de cartão, documento. O log é copiado, guardado por meses e lido por muita gente. Diga ao logger o que tapar:

```ts config/logger.ts (trecho)
app: {
  enabled: true,
  name: env.get('APP_NAME'),
  level: env.get('LOG_LEVEL'),
  redact: { paths: ['password', '*.password', '*.token'] },
}
```

```ts rascunho.ts
import logger from '@adonisjs/core/services/logger'

logger.info({ form: { email: 'bia@pousada.test', password: 'so-para-treino' } }, 'cadastro')
```

```text Saída
[22:20:24.515] INFO (424038): cadastro
    form: {
      "email": "bia@pousada.test",
      "password": "[Redacted]"
    }
```

> [!nao] Isso é uma rede, e não o plano
>
> O `redact` só tapa os caminhos que você listou. O seguro é não mandar o formulário inteiro para o log: escolha os campos.

> [!nao] `console.log` no servidor
>
> Não tem hora, nem nível, nem número do pedido, e não dá para desligar. Serve para um teste rápido no seu computador.

> [!sim] Escreva para quem vai ler às três da manhã
>
> “erro 2” não ajuda. “pagamento não respondeu”, com o id da reserva, sim. Anote o começo e o fim do que importa, e não cada passo.

> [!atencao] Um dado em todas as linhas
>
> `const log = ctx.logger.child({ reserva: 12 })` cria um logger que repete aquele dado sozinho. Para saber **quanto tempo** cada parte levou entre vários serviços, o pacote oficial `@adonisjs/otel` envia rastros no padrão OpenTelemetry.
