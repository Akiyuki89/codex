> [!definicao]
>
> **Desempenho** é quanto tempo a pessoa espera e quanta gente o sistema aguenta. Melhorar começa por **medir**: sem isso, você otimiza o que não era o problema.

> [!analogia] O cano mais fino da casa
>
> O chuveiro está fraco. Você troca o chuveiro, e continua fraco. Troca o registro, nada. O problema era **um trecho de cano fino**, no meio do caminho. A água só passa na velocidade do ponto mais estreito. Ache o ponto, e só então quebre a parede.

```animacao
cano-mais-fino-adonisjs
```

## Medir sem mexer nas rotas

O Adonis [anuncia](/conceitos/eventos-no-adonis) o fim de cada pedido, com a duração. O Lucid anuncia cada consulta. Um arquivo junta os dois:

```ts start/medidas.ts
import emitter from '@adonisjs/core/services/emitter'
import string from '@adonisjs/core/helpers/string'

let consultas = 0
emitter.on('db:query', () => {
  consultas++
})

emitter.on('http:request_completed', ({ ctx, duration }) => {
  console.log(`${ctx.request.url()} ${string.prettyHrTime(duration)}, ${consultas} consultas`)
  consultas = 0
})
```

Crie-o com `node ace make:preload medidas`. O evento `db:query` só dispara com `debug: true` na conexão, em `config/database.ts`. O contador é um só: serve para um pedido por vez, na sua máquina.

## O suspeito número um

```ts start/routes.ts
import Reserva from '#models/reserva'

router.get('/devagar', async () => {
  const reservas = await Reserva.all()
  for (const reserva of reservas) await reserva.load('quarto')
  return reservas.map((r) => ({ id: r.id, quarto: r.quarto.nome }))
})

router.get('/rapido', async () => {
  const reservas = await Reserva.query().preload('quarto')
  return reservas.map((r) => ({ id: r.id, quarto: r.quarto.nome }))
})
```

```text As duas respostas são iguais
/devagar 3 ms, 4 consultas
/rapido 2.18 ms, 2 consultas
```

Com três reservas, a diferença mal se vê. O número a olhar é o das **consultas**: em uma, ele cresce com a lista. Com mil reservas, são mil e uma idas ao banco. Na outra, continuam duas. É o [N+1](/conceitos/preload-no-lucid).

## A ordem de investigação

| Olhe | Se for isso |
| --- | --- |
| Quantas consultas | `preload`, `withCount` |
| Uma consulta lenta | Um [índice](/conceitos/indices), e só as colunas que você usa |
| Uma lista enorme | [Paginar](/conceitos/paginacao-no-lucid) |
| Um serviço de fora | Prazo curto na espera, e [cache](/conceitos/cache-no-adonis) |
| E-mail, PDF, imagem | [Fila](/conceitos/filas-no-adonis) |
| O mesmo cálculo, toda hora | Cache |

A lista está em ordem: os primeiros são mais comuns e mais baratos.

## Um pesado para todos

O Node atende muita gente porque, enquanto espera o banco, cuida de outro pedido. Mas uma **conta longa** não solta a vez:

```ts start/routes.ts
router.get('/conta-longa', () => {
  let soma = 0
  for (let i = 0; i < 2_000_000_000; i++) soma += i % 7
  return { soma }
})
router.get('/leve', () => ({ ok: true }))
```

```bash
curl -o /dev/null http://localhost:3333/conta-longa &
sleep 0.2
curl -o /dev/null -w 'a rota leve levou %{time_total}s\n' http://localhost:3333/leve
wait
```

```text Uma pessoa pediu a conta, e a outra pagou
a rota leve levou 4.447368s
```

A rota leve não faz nada, e mesmo assim esperou. Tire a conta do processo: uma fila, ou uma *worker thread* do [Node](/conceitos/worker-threads).

## Em produção

- `NODE_ENV=production`, com o [build](/conceitos/deploy-do-adonis). Medir em desenvolvimento engana.
- Um CDN ou o Nginx entrega os arquivos estáticos.
- O número de conexões do banco, em `pool`, vezes os processos, não pode passar do que o banco aceita.
- Um [health check](/conceitos/health-checks-no-adonis) avisa antes do cliente.

> [!nao] “Vou trocar o framework”
>
> A diferença entre frameworks é de frações de milésimo por pedido. Uma consulta sem índice custa cem vezes isso. Quando o framework for mesmo o seu gargalo, você vai ter medições para provar.

> [!sim] Uma mudança por vez
>
> Meça, mude **uma** coisa, meça de novo. Com três mudanças juntas, você não sabe qual ajudou, nem se uma delas atrapalhou.

> [!atencao] Olhe o pior, e não a média
>
> Uma média de 80 ms pode esconder um em cada vinte pedidos com 3 segundos. Acompanhe o **p95**: o tempo que 95% dos pedidos não passam. Para achar a parte lenta dentro de cada um, o `@adonisjs/otel` envia rastros a uma ferramenta de observação.
