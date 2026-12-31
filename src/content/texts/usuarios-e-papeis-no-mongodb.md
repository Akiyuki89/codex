> [!definicao]
>
> Um **papel** (*role*) é um conjunto de permissões, como "ler o banco loja". Um **usuário** recebe um ou mais papéis e só faz o que eles deixam.

> [!analogia] Molho de chaves do prédio
>
> O faxineiro tem a chave dos corredores. O encanador, a da casa de máquinas, **por um dia**. O síndico tem todas. Se o faxineiro perde o molho dele, ninguém precisa trocar a fechadura **do cofre**.

```animacao
molho-de-chaves-mongodb
```

```js criar.js
const admin = db.getSiblingDB("admin");
admin.createUser({ user: "api-loja", pwd: "senha-da-api", roles: [{ role: "readWrite", db: "loja" }] });
admin.createUser({ user: "relatorio", pwd: "senha-do-relatorio", roles: [{ role: "read", db: "loja" }] });
db.getSiblingDB("loja").produtos.insertOne({ _id: 1, nome: "Caneca" });
print("criados:", admin.getUsers().users.map((u) => u.user).join(", "));
```

```bash
mongosh "mongodb://chefe:senha-do-chefe@localhost/admin" < criar.js | tail -1
```

```text saída
criados: api-loja, chefe, relatorio
```

## Cada um no seu quadrado

```bash
A="mongodb://api-loja:senha-da-api@localhost/loja?authSource=admin"
R="mongodb://relatorio:senha-do-relatorio@localhost/loja?authSource=admin"
tentar() { mongosh "$1" --eval "try { print('ok:', EJSON.stringify($2)) } catch (e) { print('não:', e.codeName) }"; }

echo "relatório lê:";          tentar "$R" 'db.produtos.findOne()'
echo "relatório grava:";       tentar "$R" 'db.produtos.insertOne({ _id: 2 }).acknowledged'
echo "api grava:";             tentar "$A" 'db.produtos.insertOne({ _id: 2 }).acknowledged'
echo "api lê outro banco:";    tentar "$A" 'db.getSiblingDB("rh").salarios.findOne()'
echo "api cria usuário:";      tentar "$A" 'db.getSiblingDB("admin").createUser({ user: "x", pwd: "y", roles: [] })'
```

```text saída
relatório lê:
ok: {"_id":1,"nome":"Caneca"}
relatório grava:
não: Unauthorized
api grava:
ok: true
api lê outro banco:
não: Unauthorized
api cria usuário:
não: Unauthorized
```

## Os papéis prontos

| Papel | Pode | Para quem |
| --- | --- | --- |
| `read` | Ler um banco | Relatórios, painéis |
| `readWrite` | Ler e gravar um banco | A aplicação |
| `dbAdmin` | Índices e estatísticas, sem ler os dados | Migrações |
| `userAdmin` | Criar usuários | Cuidado: ele pode dar a si mesmo qualquer papel |
| `backup`, `restore` | Copiar e restaurar | O programa de backup |
| `clusterMonitor` | Ver a saúde | O Prometheus |
| `root` | Tudo | Emergências |

## Trocar uma senha sem parar

**Sem derrubar ninguém**

```fluxo
Crie um segundo usuário igual -> Publique a aplicação com ele -> Veja no log que o antigo não entra mais -> Apague o antigo
```

Mudar a senha do usuário em uso derruba as conexões novas até a publicação terminar.

```ramos
Quem usa este usuário?
Um programa -> Um usuário com o nome dele
Uma pessoa -> Um usuário com o nome da pessoa. Nada de "dev"
Dez cópias do mesmo programa -> Pode ser o mesmo
```

> [!nao] `root` na aplicação
>
> Uma falha em uma página qualquer passa a dar acesso a **todos** os bancos e a apagar usuários. Com `readWrite` em um banco, o estrago tem limite.

> [!atencao] Limite de onde ele entra
>
> `authenticationRestrictions: [{ clientSource: ["10.0.1.0/24"] }]` faz a senha só valer vinda da rede da aplicação. Vazou no GitHub? De fora, não serve.
