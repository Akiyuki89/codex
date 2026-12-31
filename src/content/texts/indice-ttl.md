> [!definicao]
>
> O **índice TTL** (*time to live*, tempo de vida) apaga a ficha sozinho quando uma **data** nela passa de certo prazo.

> [!analogia] Prazo de validade
>
> O iogurte tem a data na tampa. Toda manhã, alguém passa na prateleira e tira os **vencidos**. Ninguém precisa lembrar de cada pote. E um pote pode ficar vencido na prateleira até a próxima passada.

```animacao
prazo-de-validade-mongodb
```

## Prazo igual para todos

```js mongosh
db.sessoes.createIndex({ usadaEm: 1 }, { expireAfterSeconds: 1800 })
db.sessoes.insertMany([
  { _id: "velha", usadaEm: new Date(Date.now() - 2 * 3600 * 1000) },
  { _id: "nova", usadaEm: new Date() }
]).acknowledged
sleep(12000)
db.sessoes.find({}, { _id: 1 })
```

O resultado:

```text resposta
[ { _id: 'nova' } ]
```

A sessão parada há duas horas sumiu. Cada uso atualiza `usadaEm` e adia o fim.

Aqui o laboratório foi ajustado para limpar a cada 5 segundos. O normal é a cada **60**, e, com muita coisa para apagar, pode levar mais.

## Cada ficha com o seu prazo

Guarde a data do **vencimento** e use zero segundos:

```js mongosh
db.convites.createIndex({ venceEm: 1 }, { expireAfterSeconds: 0 })
const daqui = dias => new Date(Date.now() + dias * 86400000)
db.convites.insertMany([
  { codigo: "A1", venceEm: daqui(1) },
  { codigo: "B2", venceEm: daqui(30) },
  { codigo: "C3" }
]).acknowledged
```

`C3` não tem a data, então **nunca** vence.

## O atraso importa

O convite venceu às 10:00 e pode existir até 10:01 ou mais. Se isso é sério, confira também na busca:

```js exemplo
db.convites.findOne({ codigo: "A1", venceEm: { $gt: new Date() } })
```

## Mudar o prazo

```js mongosh
db.runCommand({ collMod: "sessoes", index: { keyPattern: { usadaEm: 1 }, expireAfterSeconds: 3600 } }).ok
db.sessoes.getIndexes()[1].expireAfterSeconds
```

O resultado:

```text resposta
1
3600
```

## Boas e más ideias

```ramos
O que você quer apagar?
Sessões, códigos de confirmação, carrinhos parados -> TTL
Registros de acesso com mais de 90 dias -> TTL ou série temporal
Notas fiscais -> Não, a lei pede guardar
Fichas que têm arquivos em outro lugar -> Não, os arquivos ficam órfãos
```

> [!nao] Data guardada como texto
>
> `usadaEm: "2026-08-10"` nunca vence, e ninguém avisa. A coleção só cresce. Confira com [`$type`](/conceitos/exists-e-type).

> [!atencao] Cuidado ao criar em coleção velha
>
> O índice nasce e, no minuto seguinte, o banco começa a apagar **tudo** o que já venceu. Podem ser milhões de fichas. Conte antes quantas são, e veja se era essa a intenção.
