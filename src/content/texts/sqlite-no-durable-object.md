> [!definicao]
>
> Todo Durable Object novo tem um **banco SQLite só dele**, de até 10 GB. Você escreve SQL em `this.ctx.storage.sql`. Como o banco está **na mesma máquina** que o código, a resposta vem sem `await`: não há viagem pela rede.

> [!analogia] O bloco no bolso do avental
>
> O garçom que anota no bloco lê o pedido num olhar. O que precisa ir ao caixa perguntar gasta a noite andando. O bloco do avental é **rápido porque está com ele**. O preço disso: para saber o total da casa, é preciso juntar os blocos de todos os garçons.

```animacao
bloco-no-avental-cloudflare
```

## Uma conta por cliente

```js index.js
import { DurableObject } from "cloudflare:workers";

export class Conta extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS extrato (id INTEGER PRIMARY KEY, texto TEXT NOT NULL, centavos INTEGER NOT NULL)`);
  }

  saldo() {
    return this.sql.exec("SELECT COALESCE(SUM(centavos), 0) AS total FROM extrato").one().total;
  }

  mover(texto, centavos) {
    this.sql.exec("INSERT INTO extrato (texto, centavos) VALUES (?, ?)", texto, centavos);
    if (this.saldo() < 0) throw new Error("saldo insuficiente");      // o INSERT acima é desfeito?
    return this.saldo();
  }

  moverSeguro(texto, centavos) {
    return this.ctx.storage.transactionSync(() => this.mover(texto, centavos));
  }

  extrato() {
    return this.sql.exec("SELECT texto, centavos FROM extrato ORDER BY id").toArray();
  }
}

export default {
  async fetch(request, env) {
    const u = new URL(request.url), conta = env.CONTAS.getByName(u.pathname);
    const metodo = u.searchParams.get("como") ?? "extrato";
    try {
      return Response.json(await conta[metodo === "seguro" ? "moverSeguro" : metodo === "solto" ? "mover" : "extrato"](
        u.searchParams.get("texto"), Number(u.searchParams.get("valor"))));
    } catch (e) {
      return Response.json({ erro: e.message }, { status: 409 });
    }
  },
};
```

```json wrangler.jsonc
{
  "name": "contas",
  "main": "index.js",
  "compatibility_date": "2026-12-01",
  "durable_objects": { "bindings": [{ "name": "CONTAS", "class_name": "Conta" }] },
  "exports": { "Conta": { "type": "durable-object", "storage": "sqlite" } }
}
```

```text a mesma compra cara, com e sem transação
ana, com transactionSync:
1000
{"erro":"saldo insuficiente"}
[{"texto":"deposito","centavos":1000}]

bia, sem:
1000
{"erro":"saldo insuficiente"}
[{"texto":"deposito","centavos":1000},{"texto":"tv","centavos":-90000}]
```

A Ana ficou certa. Na conta da Bia, o erro saiu na tela e a compra da TV **ficou gravada**. Lançar um erro, sozinho, não desfaz o que já foi escrito. O `transactionSync` desfaz.

## As três formas de ler

| Você quer | Escreva |
| --- | --- |
| Exatamente uma linha | `.one()`, que reclama se vier zero ou duas |
| Todas numa lista | `.toArray()` |
| Uma por vez | `for (const linha of cursor)` |

Use `?` para cada valor, e nunca cole texto no SQL. A regra é a mesma de [qualquer banco](/conceitos/sql-injection).

## Pares de chave e valor também

O mesmo objeto aceita `await this.ctx.storage.get("x")` e `put`. Por baixo, eles usam uma tabela escondida. Para um ou dois valores, bastam. Para procurar, ordenar ou somar, use SQL.

## D1 ou SQLite no objeto?

| | [D1](/conceitos/d1-sql-na-borda) | SQLite no objeto |
| --- | --- | --- |
| Onde está | Num serviço, a uma viagem | Dentro do objeto |
| Quem consulta | Qualquer Worker | Só o próprio objeto |
| Perguntar sobre todos os clientes | Uma consulta | Não dá: são bancos separados |
| Criar tabela | [Migrações](/conceitos/migracoes-no-d1) | No `constructor`, em cada objeto |
| Preço por linha | Igual | Igual, mais o tempo acordado |

Muitos sistemas usam os dois: o objeto decide e o D1 guarda uma cópia para relatórios.

## Mudar a tabela depois

São milhares de bancinhos, e cada um muda **quando acordar**. Guarde o número da versão:

```js trecho do constructor
ctx.blockConcurrencyWhile(async () => {                       // ninguém entra antes de terminar
  const versao = (await ctx.storage.get("versao")) ?? 0;
  if (versao < 1) this.sql.exec("CREATE TABLE extrato (id INTEGER PRIMARY KEY, texto TEXT, centavos INTEGER)");
  if (versao < 2) this.sql.exec("ALTER TABLE extrato ADD COLUMN quando INTEGER");
  await ctx.storage.put("versao", 2);
});
```

```ramos
O banco do objeto cresceu demais?
Veja o que ocupa
Histórico antigo -> mande para o R2 e apague daqui
Um objeto guarda coisas de muitos donos -> divida: um objeto por dono
Está perto de 10 GB -> o desenho precisa mudar
```

> [!nao] Também há volta no tempo
>
> Pela documentação de dezembro de 2026, um objeto com SQLite pode voltar a qualquer ponto dos **últimos 30 dias**. Isso é feito por código, com um marcador de tempo, e vale para aquele objeto só. No computador, o recurso não existe.

> [!atencao] Não consulte dentro de um laço por hábito
>
> Como não há rede, uma consulta por item não dói como num banco distante. Mas **cada linha lida é cobrada**, e enquanto o laço roda ninguém mais é atendido. Um índice e uma consulta só continuam valendo.
