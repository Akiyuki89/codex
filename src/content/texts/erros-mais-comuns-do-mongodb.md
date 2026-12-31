> [!definicao]
>
> Uma lista dos **tropeços** que quase todo mundo tem com o MongoDB, com a causa mais provável e o conserto.

> [!analogia] Farmacinha
>
> Dor de cabeça, corte no dedo, azia. São **sempre os mesmos**, e o remédio está na primeira gaveta. O raro é que pede médico.

## Não conecta

| Mensagem | Causa mais comum | Conserto |
| --- | --- | --- |
| `ECONNREFUSED 127.0.0.1:27017` | O banco está desligado | `sudo systemctl start mongod`, ou suba o contêiner |
| `ECONNREFUSED ::1:27017` | `localhost` virou IPv6 | Use `127.0.0.1` |
| `MongoServerSelectionError` no Atlas | O seu IP não está liberado | *Network Access* |
| `querySrv ENOTFOUND` | Endereço com erro, ou DNS da rede | Copie de novo. Tente outra rede |
| `bad auth` | Senha errada, ou com símbolo sem codificar | `encodeURIComponent(senha)` |
| `Authentication failed` | Usuário criado em outro banco | `?authSource=admin` |
| `getaddrinfo ENOTFOUND mongo` | Nome de contêiner usado fora do Docker | `127.0.0.1` fora, `mongo` dentro |

## Não acha, e não reclama

```js mongosh
db.p.insertOne({ _id: ObjectId("665f1c2e8b3a4d0012345678"), idade: 30, cidade: "Recife" }).acknowledged
```

```js mongosh
({
  idComoTexto: db.p.countDocuments({ _id: "665f1c2e8b3a4d0012345678" }),
  idCerto: db.p.countDocuments({ _id: ObjectId("665f1c2e8b3a4d0012345678") }),
  numeroComoTexto: db.p.countDocuments({ idade: "30" }),
  minuscula: db.p.countDocuments({ cidade: "recife" }),
  colecaoErrada: db.pessoa.countDocuments({}),
})
```

O resultado:

```text resposta
{
  idComoTexto: 0,
  idCerto: 1,
  numeroComoTexto: 0,
  minuscula: 0,
  colecaoErrada: 0
}
```

Quatro zeros, **nenhum erro**. São os quatro motivos mais comuns: texto no lugar de `ObjectId`, texto no lugar de número, maiúscula, e nome errado da coleção ou do banco.

## Não grava

| Mensagem | O que é | Conserto |
| --- | --- | --- |
| `E11000 duplicate key` | O valor já existe em um índice único | Leia o campo em `keyValue` |
| `Document failed validation` | Não passou na regra da coleção | `e.errInfo.details` diz qual |
| `Update document requires atomic operators` | Faltou o `$set` | `{ $set: { ... } }` |
| `Performing an update on the path '_id'` | O `_id` não muda | Crie outra ficha e apague a velha |
| `Cannot create field 'x' in element` | O pai não é um objeto: é `null` ou texto | Conserte o pai antes |
| `Transaction numbers are only allowed on a replica set` | Transação em servidor sozinho | `--replSet`, mesmo com um nó |

## No código

| Sintoma | Causa | Conserto |
| --- | --- | --- |
| `Promise { <pending> }` | Faltou o `await` | `await` |
| O `find` devolve um objeto estranho | É um cursor | `.toArray()` ou `for await` |
| `Client must be connected` | O `close()` veio antes da hora | Um cliente só, aberto a vida toda |
| O programa não termina | A conexão continua aberta | `await cliente.close()` em **scripts** |
| `buffering timed out after 10000ms` | O Mongoose não conectou | Confira o `connect()` e o endereço |
| Datas três horas adiantadas | O banco guarda em UTC | Converta só na hora de mostrar |

## Está lento

```ramos
Desde quando?
Desde sempre, e piora com o tempo -> Falta um índice
Desde a última versão -> Consulta nova. Olhe o log
Só de manhã -> Relatório, backup, ou memória fria
Só na primeira vez -> Normal: dados vindo do disco
```

> [!nao] Apagar tudo e instalar de novo
>
> Raramente é a instalação. Leia a mensagem **até o fim**: o nome do campo, do índice ou do endereço errado costuma estar escrito nela.

> [!atencao] Como pedir ajuda
>
> A mensagem inteira, a consulta, **uma ficha de exemplo** sem dados pessoais, a versão do banco e do driver. Metade das vezes, juntando isso, você acha sozinho.
