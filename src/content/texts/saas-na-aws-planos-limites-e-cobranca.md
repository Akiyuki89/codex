> [!definicao]
>
> Dividir o sistema traz um problema de vizinhança: uma empresa roda um robô mal feito, faz mil chamadas por segundo, e as outras 199 ficam lentas. O nome disso é **vizinho barulhento**. Os limites por plano cuidam dele, e a medição do uso vira a fatura.

> [!analogia] A conta de água do prédio
>
> Sem hidrômetro, quem gasta pouco paga por quem lava a calçada todo dia. Com um **hidrômetro por sala**, cada um paga o seu. E com um **registro** em cada andar, um cano estourado no terceiro não deixa o prédio inteiro sem água.

```animacao
registro-por-andar-aws
```

## O balde de fichas

Cada empresa tem um balde. Cada chamada tira **uma ficha**. O balde se enche sozinho, no ritmo do plano, até a borda:

```js os planos
export const PLANOS = {
  basico: { porSegundo: 5, folga: 20, pedidosPorMes: 1_000 },
  profissional: { porSegundo: 50, folga: 200, pedidosPorMes: 50_000 },
};
```

O plano básico aguenta uma rajada de 20 chamadas e depois segue a 5 por segundo. A `folga` existe porque abrir uma tela dispara várias chamadas juntas, e isso é uso normal.

## Por que dentro do Valkey

A API tem várias cópias. Se cada uma contasse sozinha, com quatro cópias o limite seria quatro vezes maior. O balde fica em **um lugar só**, e a conta inteira acontece lá dentro, sem intervalo entre ler e gravar:

```js limites.js
const BALDE = `
local t = redis.call('TIME'); local agora = t[1] + t[2] / 1e6
local b = redis.call('HMGET', KEYS[1], 'fichas', 'em')
local ritmo, folga = tonumber(ARGV[1]), tonumber(ARGV[2])
local fichas = math.min(folga, (tonumber(b[1]) or folga) + (agora - (tonumber(b[2]) or agora)) * ritmo)
local passa = fichas >= 1
if passa then fichas = fichas - 1 end
redis.call('HSET', KEYS[1], 'fichas', fichas, 'em', agora)
redis.call('EXPIRE', KEYS[1], math.ceil(folga / ritmo) + 1)
return { passa and 1 or 0, passa and 0 or math.ceil((1 - fichas) / ritmo) }`;

export async function podeChamar(empresa, plano) {
  const { porSegundo, folga } = PLANOS[plano];
  const [passa, espere] = await cache.eval(BALDE, { keys: [`balde:${empresa}`], arguments: [`${porSegundo}`, `${folga}`] });
  return passa ? { passa: true } : { passa: false, espere };
}
```

O relógio usado é o do Valkey (`TIME`), porque os relógios das cópias da API podem discordar. O `EXPIRE` joga fora o balde de quem parou de usar.

```text resultado, em um Valkey de verdade
mercado A, básico, 200 chamadas juntas:        20 passaram, as outras ouvem "espere 1 s"
mercado B, profissional, 150 no mesmo instante: 150 passaram
mercado A, dois segundos depois:                10 passaram
```

A empresa barulhenta foi contida, e a vizinha nem percebeu. Depois de dois segundos, dez fichas novas: cinco por segundo, como manda o plano.

Quem foi barrado recebe o código **429** com o cabeçalho `Retry-After`. Um programa educado espera esse tempo. Sem o aviso, ele tentaria de novo na hora e pioraria a fila.

## Se o Valkey cair

```ramos
O que fazer com a chamada?
Deixar passar -> o sistema continua, sem limite por alguns minutos; é a escolha deste projeto
Barrar tudo -> protege o banco, e derruba todos os clientes junto
```

Deixar passar pede uma segunda linha de defesa mais larga, como o limite por IP do [WAF](/conceitos/aws-waf).

## Outros recursos que o vizinho esgota

| Recurso | Limite por empresa |
|---|---|
| Consulta pesada | `statement_timeout` no papel da API |
| Fila de tarefas | uma fila justa, com a empresa no grupo da mensagem |
| Arquivos | soma de bytes por empresa, conferida antes de assinar o envio |
| Exportações | uma por vez para cada empresa |

## Medir o uso

```sql cada uso entra uma vez
CREATE TABLE usos (
  empresa_id uuid NOT NULL REFERENCES empresas,
  chave      text NOT NULL,
  medida     text NOT NULL,
  quantidade bigint NOT NULL CHECK (quantidade > 0),
  quando     timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (empresa_id, chave)
);
```

A `chave` é o número do pedido criado. A fila pode entregar a mesma mensagem duas vezes, e a chave primária faz a segunda não contar.

## Fechar o mês

```sql fechar_mes
CREATE FUNCTION fechar_mes(alvo date) RETURNS bigint LANGUAGE sql AS $$
  WITH planos(nome, mensal, inclusos, extra) AS (VALUES ('basico', 99.00, 1000, 0.10), ('profissional', 499.00, 50000, 0.03)),
  soma AS (
    SELECT empresa_id, sum(quantidade) AS n FROM usos
    WHERE medida = 'pedido' AND quando >= alvo AND quando < alvo + interval '1 month' GROUP BY 1
  ),
  novas AS (
    INSERT INTO faturas
    SELECT e.id, alvo, coalesce(n, 0), greatest(coalesce(n, 0) - inclusos, 0), mensal + greatest(coalesce(n, 0) - inclusos, 0) * extra
    FROM empresas e JOIN planos p ON p.nome = e.plano LEFT JOIN soma s ON s.empresa_id = e.id
    ON CONFLICT DO NOTHING RETURNING 1
  )
  SELECT count(*) FROM novas
$$;
```

Três cuidados moram aí:

- o `LEFT JOIN` cobra a mensalidade de quem não usou nada no mês;
- `greatest(…, 0)` impede que sobra de pedidos vire crédito negativo;
- `ON CONFLICT DO NOTHING` faz a segunda execução não criar nada.

```text dezembro, fechado duas vezes
mesmo uso enviado outra vez: 0 linhas novas
fechar dezembro:             2 faturas
fechar dezembro de novo:     0 faturas

   nome    |    plano     | pedidos | extras | total  
-----------+--------------+---------+--------+--------
 Mercado A | basico       |    1240 |    240 | 123.00
 Mercado B | profissional |   20000 |      0 | 499.00
```

O mercado A fez 1.240 pedidos: 240 acima dos mil incluídos, a dez centavos cada, mais os 99 da mensalidade.

## Cobrar de verdade

O fechamento gera a fatura; quem cobra é o provedor de pagamento, com uma chave como `fatura-A-2026-12`. Um agendamento do [EventBridge Scheduler](/conceitos/scheduler-tarefas-com-hora-marcada-no-eventbridge) chama o fechamento no dia 1º, com folga de algumas horas para os usos atrasados da fila.

Preço de plano muda. Guarde na fatura os valores usados, e não só o nome do plano: em um ano, alguém vai perguntar por que dezembro custou 123.

## O que foi testado

O balde, a medição repetida e o fechamento duplo rodaram em Valkey e PostgreSQL. A cobrança no provedor não faz parte do teste.

O próximo projeto sai dos pedidos e vai para os relatórios: [o data lake de vendas](/conceitos/vendas-na-aws-o-caso).

> [!atencao] Mostre o uso antes da fatura
>
> Avise a empresa em 80% e em 100% do incluído, e deixe a tela de uso aberta para ela. Uma cobrança surpresa de robô esquecido custa mais em suporte e em cancelamento do que o valor cobrado.
