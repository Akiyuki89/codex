> [!definicao]
>
> O **Hyperdrive** fica entre o Worker e um banco **que você já tem**, Postgres ou MySQL. Ele mantém **conexões abertas** com o banco, prontas para uso, e guarda por pouco tempo a resposta de leituras repetidas. O código continua usando a biblioteca de sempre.

> [!analogia] O ponto de táxi
>
> Sem ponto, cada pessoa liga, explica o endereço e espera o carro vir da garagem. No ponto, **os carros já estão ligados**: você entra, e ele sai. Dez carros atendem cem pessoas por hora, porque voltam. E se todos fazem a mesma pergunta, "quanto é até o centro?", o fiscal responde sem carro nenhum.

```animacao
ponto-de-taxi-cloudflare
```

## Por que a primeira conexão dói

Abrir uma conversa com o banco pede várias idas e voltas: a conexão, a criptografia, a senha. Longe do banco, cada ida é cara:

```js viagens.mjs
const idaEVolta = 120;            // ms entre o Worker e o banco, em outro continente
const abrir = 1 + 2 + 4;          // TCP, TLS e a conversa de entrada do Postgres (aproximado)
const consultas = 1;
console.log("sem Hyperdrive:", (abrir + consultas) * idaEVolta, "ms");
console.log("com Hyperdrive:", consultas * idaEVolta, "ms, com a conexão já aberta");
console.log("com a resposta no cache: poucos ms");
```

```text uma conta aproximada, e não uma medição
sem Hyperdrive: 960 ms
com Hyperdrive: 120 ms, com a conexão já aberta
com a resposta no cache: poucos ms
```

Um servidor comum abre a conexão uma vez e a reaproveita o dia todo. O Worker nasce e morre a cada instante, em muitos lugares. Sem ajuda, ele **paga a abertura toda vez**, e o banco reclama: *too many connections*.

## O que muda no código

```js trecho
import { Client } from "pg";

const cliente = new Client({ connectionString: env.BANCO.connectionString });    // só isto muda
await cliente.connect();
const { rows } = await cliente.query("SELECT nome FROM produtos WHERE id = $1", [id]);
```

O endereço, o usuário e a senha do banco **não ficam no Worker**. Ficam no Hyperdrive, que entrega ao código um endereço interno.

```bash
npx wrangler hyperdrive create banco-da-loja --connection-string="postgres://usuario:SENHA@banco.exemplo.com.br:5432/loja"
```

```json trecho do wrangler.jsonc
{
  "hyperdrive": [{ "binding": "BANCO", "id": "ID-DO-HYPERDRIVE" }]
}
```

O passo a passo, com um Postgres rodando de verdade no computador, está em [Postgres com Workers](/conceitos/postgres-com-workers).

## O cache de leituras

Vem **ligado**. Ele guarda a resposta de um `SELECT` por 60 segundos, no padrão. Gravações nunca são guardadas.

| Consulta | Vai para o cache? |
| --- | --- |
| `SELECT * FROM artigos WHERE dia = $1` | Sim |
| `SELECT * FROM artigos WHERE dia > now()` | Não: `now()` muda sempre |
| `INSERT`, `UPDATE`, `DELETE` | Nunca |

O cache **não sabe** que você acabou de gravar. A pessoa muda o nome, recarrega e vê o antigo por até um minuto. A saída é ter duas ligações com o mesmo banco: uma com cache, para o catálogo, e outra sem, para a conta de quem está logado:

```bash
npx wrangler hyperdrive create banco-sem-cache --caching-disabled --connection-string="..."
```

## Quando usar

```ramos
Preciso do Hyperdrive?
Comece pelo banco
Ainda não tenho banco, e o projeto é pequeno -> D1
Tenho Postgres ou MySQL e quero Workers -> sim
O banco está numa rede fechada -> sim, com Tunnel ou Workers VPC
Uso MongoDB -> não: ele atende Postgres e MySQL
```

## Preço e limites

De **dezembro de 2026**:

| | Grátis | Pago |
| --- | --- | --- |
| Consultas | 100 mil por dia | Sem limite |
| Bancos configurados | 10 | 100 |
| Conexões com o seu banco, por configuração | Cerca de 20 | Até 1.500 |
| Duração máxima de uma consulta | 60 segundos | 60 segundos |

Não há cobrança separada pelo pool nem pelo cache. O banco em si você paga a quem o hospeda.

> [!nao] Transação longa prende o carro
>
> Uma conexão fica com você **até a transação acabar**. Abrir a transação, chamar uma API de pagamento e só então fechar segura um carro parado por segundos. Com vinte assim, o ponto esvazia. Faça a chamada de fora antes ou depois.

> [!atencao] Ele não encurta a distância
>
> O Hyperdrive tira as viagens da abertura. Cada consulta **ainda viaja** até o banco. Se a página faz dez consultas em fila, junte-as ou ponha o Worker perto do banco com o [Smart Placement](/conceitos/smart-placement).
