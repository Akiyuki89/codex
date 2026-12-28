> [!definicao]
>
> **Deduplicar** é reconhecer que **dois avisos falam da mesma venda** e contar uma só. O que permite isso é um **código igual** nos dois.

> [!analogia] Dois telefonemas, um incêndio
>
> O bombeiro recebe duas ligações em um minuto: “fogo na **rua das Flores, 20**!”. O endereço é o mesmo, então sai **um** caminhão. Se o segundo vizinho dissesse “fogo aqui perto”, sairiam dois. Quem evita a confusão é o endereço completo.

```animacao
dois-telefonemas-trafego
```

## De onde vêm as repetições

- O pixel e o servidor avisam da mesma compra, **de propósito**.
- A pessoa recarrega a página de obrigado.
- O servidor não recebeu resposta e **tentou de novo**.
- O processador de pagamento avisou duas vezes. Quase todos avisam.
- A mesma ferramenta foi instalada em dois lugares, por engano.

As quatro primeiras são normais. O sistema precisa **aguentar** repetição, em vez de torcer para ela não vir.

## Quatro códigos que se confundem

| Código | Identifica | Serve para deduplicar? |
| --- | --- | --- |
| UTM | A campanha | Não: mil visitas iguais |
| Click ID | O clique | Não: um clique pode dar duas compras |
| `event_id` | **O aviso** de um fato | Sim, entre pixel e servidor |
| `transaction_id` | **O pedido** | Sim, para compras |

## Como cada plataforma faz

Situação em 27/12/2026:

| Plataforma | Compara | Prazo |
| --- | --- | --- |
| Meta | `event_name` + `event_id`, no mesmo pixel | 48 horas |
| TikTok | `event` + `event_id`, no mesmo pixel | 48 horas entre envios pelo servidor |
| Google Ads | `transaction_id`, na **mesma ação de conversão** | Sem prazo curto informado na ajuda |

Detalhe que derruba muita gente: na Meta, `Purchase` no pixel e `purchase` no servidor são **dois nomes**. O código igual não salva.

## Crie o código a partir do pedido

```js codigo.mjs
import { randomUUID } from 'node:crypto'

const contar = (avisos) => new Set(avisos.map((a) => `${a.nome}|${a.id}`)).size

const sorteado = [
  { lado: 'pixel', nome: 'Purchase', id: randomUUID() },
  { lado: 'servidor', nome: 'Purchase', id: randomUUID() },
]
const derivado = ['pixel', 'servidor', 'servidor, nova tentativa']
  .map((lado) => ({ lado, nome: 'Purchase', id: 'purchase:P-1001' }))
const nomeErrado = [
  { lado: 'pixel', nome: 'Purchase', id: 'purchase:P-1001' },
  { lado: 'servidor', nome: 'purchase', id: 'purchase:P-1001' },
]

console.log('código sorteado em cada lado:', contar(sorteado), 'vendas')
console.log('código feito do pedido:', contar(derivado), 'venda')
console.log('nome com letra diferente:', contar(nomeErrado), 'vendas')
```

```bash
node codigo.mjs
```

```text
código sorteado em cada lado: 2 vendas
código feito do pedido: 1 venda
nome com letra diferente: 2 vendas
```

O padrão `purchase:<pedido>` tem uma vantagem: qualquer parte do sistema chega ao **mesmo código sem combinar nada**. Para eventos sem número, como “viu produto”, sorteie um código **uma vez** na página e passe para os dois lados.

## Faça também do seu lado

A plataforma deduplica o que recebe. O seu banco precisa da própria proteção, com uma regra que ele mesmo garante:

```sql unico.sql
CREATE TABLE eventos (
  event_id TEXT PRIMARY KEY,
  pedido   TEXT NOT NULL
);
INSERT INTO eventos VALUES ('purchase:P-1001', 'P-1001')
  ON CONFLICT (event_id) DO NOTHING;
INSERT INTO eventos VALUES ('purchase:P-1001', 'P-1001')
  ON CONFLICT (event_id) DO NOTHING;
```

```js testar.mjs
import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'

const banco = new DatabaseSync(':memory:')
banco.exec(readFileSync('unico.sql', 'utf8'))
console.log(banco.prepare('SELECT count(*) AS linhas FROM eventos').get().linhas)
```

```bash
node testar.mjs
```

```text
1
```

Essa ideia, a de repetir sem mudar o resultado, tem nome: [idempotência](/conceitos/idempotencia).

## Quando desconfiar

> [!sim] Vendas do painel perto do dobro
>
> Compare com o banco. Uma razão quase exata de 2 é repetição, e não sucesso.

> [!nao] Deduplicar por e-mail e valor
>
> A mesma pessoa pode comprar dois cafés iguais no mesmo dia. São duas vendas.

## O erro mais comum

Usar o código da **tentativa** no lugar do código do **fato**. A cada nova tentativa nasce outro código, e a proteção não pega nada.

> [!atencao] Reembolso não é repetição
>
> Compra e reembolso do mesmo pedido são fatos diferentes, com nomes diferentes: `purchase:P-1001` e `refund:P-1001`. Se os dois tiverem o mesmo código, o segundo some.
