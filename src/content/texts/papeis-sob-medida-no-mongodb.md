> [!definicao]
>
> Com **`createRole`** você monta um papel próprio: uma lista de **ações** permitidas em cada **coleção**.

> [!analogia] Caixa de sugestões
>
> Todo mundo pode pôr um papel na caixa. Ninguém consegue **ler** os dos outros, nem tirar o que pôs. É uma permissão estranha e muito útil: **só colocar**.

```animacao
caixa-de-sugestoes-mongodb
```

## Só colocar

Um registro de acessos em que o programa grava, mas não lê, não muda e não apaga:

```js papeis.js
const admin = db.getSiblingDB("admin");
admin.createRole({
  role: "soRegistra",
  privileges: [{ resource: { db: "loja", collection: "acessos" }, actions: ["insert"] }],
  roles: [],
});
admin.createUser({ user: "registrador", pwd: "senha-reg", roles: ["soRegistra"] });

const loja = db.getSiblingDB("loja");
loja.clientes.insertOne({ _id: 1, nome: "Ana", cidade: "Recife", cpf: "000.000.000-00" });
loja.createView("clientesParaMarketing", "clientes", [{ $project: { nome: 1, cidade: 1 } }]);
admin.createRole({
  role: "marketing",
  privileges: [{ resource: { db: "loja", collection: "clientesParaMarketing" }, actions: ["find"] }],
  roles: [],
});
admin.createUser({ user: "mkt", pwd: "senha-mkt", roles: ["marketing"] });
print("pronto");
```

```bash
tentar() { mongosh "mongodb://$1@localhost/loja?authSource=admin" --eval "try { print('ok:', EJSON.stringify($2)) } catch (e) { print('não:', e.codeName) }"; }

tentar registrador:senha-reg 'db.acessos.insertOne({ quem: "ana" }).acknowledged'
tentar registrador:senha-reg 'db.acessos.findOne()'
tentar registrador:senha-reg 'db.acessos.deleteMany({}).deletedCount'
```

```text saída
ok: true
não: Unauthorized
não: Unauthorized
```

Se esse programa for invadido, quem entrar não consegue **apagar os rastros**.

## Só alguns campos

O MongoDB não tem permissão por campo. O caminho é uma [view](/conceitos/views-no-mongodb) que mostra o que pode, e um papel que só enxerga a view:

```bash
tentar mkt:senha-mkt 'db.clientesParaMarketing.findOne()'
tentar mkt:senha-mkt 'db.clientes.findOne()'
```

```text saída
ok: {"_id":1,"nome":"Ana","cidade":"Recife"}
não: Unauthorized
```

O CPF não aparece, e a coleção original está fechada.

## Ações mais usadas

| Ação | Deixa |
| --- | --- |
| `find` | Ler |
| `insert`, `update`, `remove` | Gravar, mudar, apagar |
| `createIndex`, `collMod` | Migrações |
| `changeStream` | Ouvir mudanças (junto com `find`) |
| `dropCollection` | Apagar a coleção inteira |

`collection: ""` quer dizer todas as coleções do banco.

```ramos
Papel pronto ou sob medida?
A aplicação principal -> readWrite costuma bastar
Um programa que toca em uma coleção -> Sob medida
Uma empresa de fora que precisa de dados -> Sob medida, sobre uma view
Auditoria e registros -> Sob medida, só insert
```

> [!nao] Dar papel a pessoa por pessoa
>
> Em um ano, ninguém sabe quem pode o quê. Crie papéis com o nome da **função** (`marketing`, `suporte`) e mude o papel, e não vinte usuários.

> [!atencao] Confira o que um usuário pode
>
> `db.getUser("mkt", { showPrivileges: true })` lista tudo, já somando os papéis herdados. Rode a cada seis meses e corte o que ninguém usa.
