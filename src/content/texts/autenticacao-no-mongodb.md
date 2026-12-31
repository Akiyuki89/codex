> [!definicao]
>
> **Autenticação** é o banco perguntar **quem é você** antes de responder. No MongoDB instalado à mão, ela vem **desligada**: você precisa ligar.

> [!analogia] Chave da casa nova
>
> A casa vem com a porta destrancada, para você poder entrar. Primeiro você manda fazer **a sua chave**, e só depois tranca. Na ordem inversa, você fica do lado de fora.

```animacao
chave-da-casa-nova-mongodb
```

## Nesta ordem

**1.** Com a trava desligada, crie o administrador:

```js exemplo
db.getSiblingDB("admin").createUser({
  user: "chefe",
  pwd: passwordPrompt(),
  roles: ["userAdminAnyDatabase", "readWriteAnyDatabase", "clusterAdmin"],
})
```

O `passwordPrompt()` pergunta a senha sem deixá-la no histórico do terminal.

**2.** Ligue a trava no arquivo de configuração e reinicie:

```yaml mongod.conf
security:
  authorization: enabled
```

**3.** Entre com o usuário:

```bash trecho
mongosh "mongodb://chefe@localhost:27017/?authSource=admin"
```

## Com Docker, em um passo

A imagem oficial cria o administrador na **primeira** partida e já liga a trava:

```bash trecho
docker run -d --name cofre -p 127.0.0.1:27017:27017 \
  -e MONGO_INITDB_ROOT_USERNAME=chefe \
  -e MONGO_INITDB_ROOT_PASSWORD=senha-do-chefe \
  mongo:8
```

Sem senha, com a senha errada e com a certa:

```bash
mongosh loja --eval 'try { db.x.findOne() } catch (e) { e.message }'
mongosh "mongodb://chefe:chute@localhost/loja?authSource=admin" --eval '1' 2>&1 | head -1
mongosh "mongodb://chefe:senha-do-chefe@localhost/loja?authSource=admin" --eval 'db.x.insertOne({ _id: 1 }).acknowledged'
```

```text saída
Command find requires authentication
MongoServerError: Authentication failed.
true
```

Repare na primeira linha: dá para **conectar** sem senha. O banco só recusa os comandos. Por isso, "consegui conectar" não prova nada.

## O `authSource`

Um usuário **mora** em um banco, em geral o `admin`, mesmo que use outros. O `authSource` diz onde procurá-lo. Sem ele, o MongoDB procura no banco do endereço, não acha e responde "Authentication failed", mesmo com a senha certa.

```ramos
"Authentication failed"
A senha tem @ ou / ou : -> Escreva com encodeURIComponent
Falta o authSource -> Acrescente ?authSource=admin
As variáveis do Docker mudaram -> Só valem com o volume vazio, na primeira partida
Senha errada mesmo -> Troque com changeUserPassword
```

## Entre os servidores também

Em um replica set, os servidores se identificam uns aos outros com um **arquivo de chave** (`keyFile`), igual em todos. Ligar o `keyFile` já liga a autenticação de todo mundo.

> [!nao] Porta aberta e sem senha
>
> Existem programas que varrem a internet atrás disso. Eles apagam tudo e deixam um bilhete pedindo dinheiro. Leva **horas**, e não meses, para um banco aberto ser encontrado.

> [!atencao] A brecha do começo
>
> Se você ligar a trava sem criar ninguém, ainda dá para criar **o primeiro** usuário, desde que conectado da própria máquina. Chama-se *localhost exception*, e some depois dele.
