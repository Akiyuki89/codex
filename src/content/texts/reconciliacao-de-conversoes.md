> [!definicao]
>
> **Reconciliar** é **comparar duas listas**: o que o banco diz que vendeu e o que a medição diz que vendeu. O resultado mostra se dá para confiar nos relatórios.

> [!analogia] O caderninho do fiado
>
> O dono do bar anota o fiado no caderno, e cada freguês guarda o seu papel. Na sexta, eles conferem **linha por linha**. A soma bater não basta: às vezes falta uma cerveja de um lado e sobra outra do outro. O acerto é feito nas linhas.

```animacao
caderninho-do-fiado-trafego
```

## A consulta

```sql dados.sql
CREATE TABLE pedidos (numero TEXT, dia TEXT, centavos INTEGER, estado TEXT, origem TEXT);
INSERT INTO pedidos VALUES
  ('P-1', '2026-12-20', 20000, 'pago', 'google'),
  ('P-2', '2026-12-20', 12000, 'pago', 'meta'),
  ('P-3', '2026-12-20', 9000, 'pago', NULL),
  ('P-4', '2026-12-20', 15000, 'reembolsado', 'google'),
  ('P-5', '2026-12-20', 11000, 'pago', 'google');

CREATE TABLE entregas (pedido TEXT, centavos INTEGER, atraso_segundos INTEGER);
INSERT INTO entregas VALUES
  ('P-1', 20000, 4), ('P-2', 12000, 6), ('P-2', 12000, 7),
  ('P-3', 900, 5), ('P-4', 15000, 3);
```

```sql conferir.sql
SELECT p.numero,
  CASE
    WHEN p.estado = 'reembolsado' AND count(e.pedido) > 0 THEN 'contado, mas reembolsado'
    WHEN p.estado = 'pago' AND count(e.pedido) = 0 THEN 'pago sem evento'
    WHEN count(e.pedido) > 1 THEN 'evento repetido'
    WHEN max(e.centavos) <> p.centavos THEN 'valor diferente'
    ELSE 'certo'
  END AS situacao,
  coalesce(p.origem, 'sem origem') AS origem
FROM pedidos p
LEFT JOIN entregas e ON e.pedido = p.numero
GROUP BY p.numero
ORDER BY p.numero;
```

```js rodar.mjs
import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'

const banco = new DatabaseSync(':memory:')
banco.exec(readFileSync('dados.sql', 'utf8'))
for (const l of banco.prepare(readFileSync('conferir.sql', 'utf8')).all()) {
  console.log(l.numero, l.situacao.padEnd(26), l.origem)
}

const uma = (sql) => Object.values(banco.prepare(sql).get())[0]
const doBanco = uma("SELECT sum(centavos) FROM pedidos WHERE estado = 'pago'") / 100
const dosEventos = uma('SELECT sum(centavos) FROM entregas') / 100
console.log('banco', doBanco, '| eventos', dosEventos)
```

```bash
node rodar.mjs
```

```text
P-1 certo                      google
P-2 evento repetido            meta
P-3 valor diferente            sem origem
P-4 contado, mas reembolsado   google
P-5 pago sem evento            google
banco 520 | eventos 599
```

Só **um** pedido em cinco está certo. E veja as somas: R$ 520 contra R$ 599. Uma diferença de 15% parece aceitável, e escondia **quatro erros diferentes** que quase se anularam.

## Os números para acompanhar

| Medida | Conta | O que denuncia |
| --- | --- | --- |
| Cobertura | Pedidos com evento ÷ pedidos pagos | Vendas que ninguém viu |
| Repetição | Eventos descartados como repetidos ÷ recebidos | Código diferente em algum lado |
| Recusa | Eventos recusados ÷ enviados | Formato ou acesso errado |
| Atraso | Tempo entre o fato e a entrega, nos 5% piores | Fila parada |
| Origem | Pedidos com origem ÷ pedidos pagos | Etiqueta perdida |
| Permissão | Pedidos com permissão ÷ pedidos pagos | Banner quebrado ou escolha das pessoas |

As plataformas ainda mostram uma nota de **correspondência** (*match*): quantos eventos elas conseguiram ligar a alguém.

## A faixa normal

Cem por cento não existe, porque pessoas recusam a medição. O que interessa é **estar parado**. Se a origem fica perto de 80% há meses e hoje está em 55%, algo mudou ontem. Alerte pela **queda**, e não pelo número absoluto. A lógica é a mesma de um [SLO](/conceitos/sli-slo-sla).

## Quando usar

> [!sim] Todo dia, automático
>
> A consulta roda de manhã e avisa se houver pedido pago sem evento.

> [!sim] Antes de aumentar a verba
>
> Dobrar o gasto com medição errada dobra o erro.

> [!nao] Como fechamento financeiro
>
> Quem fecha o mês é o banco e a contabilidade. Eventos não são nota fiscal.

## O erro mais comum

Ajustar o relatório para “bater”, multiplicando o painel por 1,15. O número concorda por uma semana, e a causa continua quebrada, agora escondida.

> [!atencao] Critério de pronto
>
> Considere a medição pronta quando: uma compra de teste chega certa a cada destino, a repetição não conta, o reembolso aparece, a recusa da pessoa é respeitada e **alguém é avisado** quando qualquer um desses falha.
