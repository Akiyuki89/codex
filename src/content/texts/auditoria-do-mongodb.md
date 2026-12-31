> [!definicao]
>
> **Auditoria** é guardar um registro de **quem** fez **o quê** e **quando**, de um jeito que a própria pessoa não consiga apagar.

> [!analogia] Livro de visitas da portaria
>
> Quem entra assina, com a hora. O livro fica **com o porteiro**, e não com o visitante. Quando some um objeto, ninguém discute de memória: **abre-se o livro**.

```animacao
livro-de-visitas-mongodb
```

## O que o log comum já conta

O Community não tem o módulo de auditoria, mas registra cada entrada e cada tentativa que falhou:

```bash ler.sh
docker logs banco 2>&1 | jq -rR 'fromjson? | select(.c == "ACCESS") | select(.msg | test("Successfully|Failed")) | [.attr.user, .attr.mechanism, .msg] | @tsv' | sort | uniq -c
```

```bash
mongosh "mongodb://chefe:errada@localhost/admin" --eval 1 > /dev/null 2>&1
mongosh "mongodb://invasor:123@localhost/admin" --eval 1 > /dev/null 2>&1
bash ler.sh
```

```text saída
 chefe SCRAM-SHA-256 Failed to authenticate
 chefe SCRAM-SHA-256 Successfully authenticated
 invasor SCRAM-SHA-256 Failed to authenticate
```

Um usuário que **não existe**, ou muitas falhas seguidas, é um sinal para investigar. Crie um [alerta](/conceitos/alertas-do-mongodb) para isso.

## A auditoria de verdade

No Atlas (clusters dedicados) e no Enterprise, ela registra também criação de usuários, mudança de papéis, `drop` e, se você pedir, leituras e gravações:

```yaml mongod.conf
auditLog:
  destination: file
  format: JSON
  path: /var/log/mongodb/auditoria.json
  filter: '{ atype: { $in: ["authenticate", "createUser", "dropCollection", "dropDatabase"] } }'
```

Registrar **tudo** pesa no banco e enche o disco. Comece pelo filtro acima.

## Quem, dentro da aplicação

Para o banco, quem apagou o pedido foi sempre o usuário `api-loja`. Ele **não sabe** que foi a Maria. Isso é tarefa da aplicação, na mesma transação da mudança:

```js trecho
await sessao.withTransaction(async () => {
  await pedidos.updateOne({ _id }, { $set: { estado: "cancelado" } }, { session: sessao });
  await historico.insertOne({
    quem: usuario.id, fez: "cancelou", pedido: _id, antes: "pago", depois: "cancelado", em: new Date(), ip,
  }, { session: sessao });
});
```

E o usuário do programa só pode **inserir** no histórico, com um [papel sob medida](/conceitos/papeis-sob-medida-no-mongodb).

```ramos
O que registrar?
Entradas e falhas -> Sempre
Mudanças em dinheiro, permissões e dados pessoais -> Sempre
Quem LEU dados de saúde ou salários -> Sim, com o motivo
Cada busca de produto -> Não
```

> [!nao] O registro no mesmo servidor
>
> Quem invade como administrador apaga o arquivo. Envie os registros, na hora, para outro lugar: um serviço de logs, ou um balde que não aceita apagar.

> [!atencao] Não registre o segredo
>
> O histórico não deve guardar senhas, tokens nem o CPF inteiro. Ele será lido por mais gente do que a tabela original.
