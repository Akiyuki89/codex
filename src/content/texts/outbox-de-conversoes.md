> [!definicao]
>
> A **outbox** é uma **tabela de avisos a entregar**, gravada **junto** com a venda. Um programa à parte lê a tabela, entrega às plataformas e anota o resultado.

> [!analogia] O bilhete na lancheira
>
> A professora precisa de uma autorização assinada. Se a mãe disser “depois eu mando”, esquece. Então ela põe o bilhete **dentro da lancheira**, junto do lanche. Um não sai de casa sem o outro. Se a professora faltou, o bilhete continua lá e é entregue amanhã.

```animacao
bilhete-na-lancheira-trafego
```

## O problema

O código ingênuo faz duas coisas soltas: grava o pedido e chama a Meta. Entre uma e outra, o servidor reinicia. **O pedido existe, e a plataforma nunca soube.** Na ordem inversa é pior: ela conta uma venda que não existe.

A solução geral está em [outbox e inbox](/conceitos/outbox-e-inbox). Aqui ela aparece aplicada às conversões, com **uma linha por destino**: a Meta fora do ar não segura o envio ao Google.

## O programa

```ts outbox.ts
import { DatabaseSync } from 'node:sqlite'

const banco = new DatabaseSync(':memory:')
banco.exec(`
  CREATE TABLE pedidos (numero TEXT PRIMARY KEY, centavos INTEGER);
  CREATE TABLE entregas (
    event_id TEXT, destino TEXT, estado TEXT DEFAULT 'pendente',
    tentativas INTEGER DEFAULT 0, erro TEXT,
    PRIMARY KEY (event_id, destino)
  );
`)

function vender(numero: string, centavos: number, destinos: string[]) {
  banco.exec('BEGIN')
  try {
    banco.prepare('INSERT INTO pedidos VALUES (?, ?)').run(numero, centavos)
    for (const destino of destinos) {
      banco.prepare('INSERT INTO entregas (event_id, destino) VALUES (?, ?)').run(`purchase:${numero}`, destino)
    }
    banco.exec('COMMIT')
  } catch (erro) {
    banco.exec('ROLLBACK')
    throw erro
  }
}

const respostas: Record<string, number[]> = { meta: [503, 200], google: [200], tiktok: [400] }
const chamar = async (destino: string) => respostas[destino].shift() ?? 200
const MAXIMO = 5

async function entregar() {
  const lista = banco.prepare("SELECT * FROM entregas WHERE estado = 'pendente'").all() as any[]
  for (const { event_id, destino, tentativas } of lista) {
    const status = await chamar(destino)
    const vezes = tentativas + 1
    const passageiro = status === 429 || status >= 500
    const estado = status < 300 ? 'entregue' : passageiro && vezes < MAXIMO ? 'pendente' : 'parado'
    banco.prepare('UPDATE entregas SET estado = ?, tentativas = ?, erro = ? WHERE event_id = ? AND destino = ?')
      .run(estado, vezes, status < 300 ? null : `HTTP ${status}`, event_id, destino)
  }
}

vender('P-1001', 20_000, ['meta', 'google', 'tiktok'])
for (const rodada of [1, 2]) {
  await entregar()
  console.log(`rodada ${rodada}`)
  for (const l of banco.prepare('SELECT destino, estado, tentativas, erro FROM entregas').all() as any[]) {
    console.log(' ', l.destino.padEnd(7), l.estado.padEnd(9), l.tentativas, l.erro ?? '')
  }
}
```

```bash
node outbox.ts
```

```text
rodada 1
  meta    pendente  1 HTTP 503
  google  entregue  1 
  tiktok  parado    1 HTTP 400
rodada 2
  meta    entregue  2 
  google  entregue  1 
  tiktok  parado    1 HTTP 400
```

## Lendo o resultado

- **Google** aceitou de primeira.
- **Meta** respondeu 503, “estou ocupada”. Na rodada seguinte, aceitou.
- **TikTok** respondeu 400, “isto está errado”. Repetir não conserta um formato errado, então a entrega **parou** e espera alguém.

| Resposta | Significa | Faça |
| --- | --- | --- |
| 2xx | Aceito | Marque como entregue |
| 429, 5xx, sem resposta | Passageiro | Espere e tente de novo, cada vez mais devagar |
| 400, 422 | Evento errado | Pare e avise |
| 401, 403 | Acesso vencido | Pare **todos** daquele destino e avise |

## No mundo real, acrescente

- **Espera crescente** entre tentativas, com um pouco de sorteio, para mil avisos não voltarem juntos.
- **Prazo.** A Meta recusa eventos com mais de sete dias. Alerte no primeiro dia, e não no oitavo.
- **Trava** para dois trabalhadores não pegarem a mesma linha.
- **Permissão no envio.** Se a pessoa retirou o consentimento, a linha pendente não sai.

## Quando usar

> [!sim] Venda que alimenta lances
>
> Cada aviso perdido ensina errado.

> [!nao] Eventos baratos e numerosos
>
> Rolagem de página não merece transação. Se perder 1%, nada acontece.

## O erro mais comum

Gravar um **código novo a cada tentativa**. A plataforma pode ter recebido a primeira e perdido só a resposta. Com o mesmo `event_id`, a segunda é [descartada](/conceitos/deduplicacao-de-conversoes). Com outro, vira venda nova.

> [!atencao] O estado “parado” precisa de dono
>
> Uma lista de falhas que ninguém olha é um lixo organizado. Ponha um número no painel, um alerta acima de zero e o nome de quem resolve.
