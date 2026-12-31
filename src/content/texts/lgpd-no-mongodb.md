> [!definicao]
>
> A **LGPD** (Lei 13.709/2018) é a lei brasileira de proteção de dados pessoais. Para quem cuida do banco, ela vira perguntas práticas: **o que** guardamos, **por quê**, **até quando**, e como **mostrar** e **apagar**.

> [!analogia] Casa de um amigo
>
> Ele deixou umas caixas com você. Você **não abre** sem motivo, não empresta para o vizinho, sabe dizer **quais são** e devolve quando ele pede. A casa é sua. As caixas são **dele**.

```animacao
caixas-do-amigo-mongodb
```

## Guardar menos

O dado que você não tem não vaza. Para cada campo, uma pergunta: para que serve? Se ninguém sabe, apague. Para o que tem prazo, deixe o banco cuidar, com um [índice TTL](/conceitos/indice-ttl):

```js mongosh
db.acessos.createIndex({ em: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 180 })
```

O resultado:

```text resposta
em_1
```

## Saber onde está

O mesmo nome costuma estar em cinco coleções, porque no MongoDB [repetimos dados de propósito](/conceitos/repetir-dados-de-proposito). Mantenha um **mapa** no código:

```js pessoais.mjs
import { MongoClient } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URI);
const db = cliente.db();

const mapa = [
  { colecao: "clientes", filtro: (id) => ({ _id: id }), apagar: "ficha" },
  { colecao: "enderecos", filtro: (id) => ({ cliente: id }), apagar: "ficha" },
  { colecao: "pedidos", filtro: (id) => ({ "cliente._id": id }), apagar: { $set: { "cliente.nome": "Cliente removido" }, $unset: { "cliente.email": "" } } },
];

export async function exportar(id) {
  const tudo = {};
  for (const m of mapa) tudo[m.colecao] = await db.collection(m.colecao).find(m.filtro(id)).toArray();
  return tudo;
}

export async function esquecer(id) {
  await cliente.withSession((session) => session.withTransaction(async () => {
    for (const m of mapa) {
      const c = db.collection(m.colecao);
      if (m.apagar === "ficha") await c.deleteMany(m.filtro(id), { session });
      else await c.updateMany(m.filtro(id), m.apagar, { session });
    }
    await db.collection("exclusoes").insertOne({ cliente: id, em: new Date() }, { session });
  }));
}

await db.collection("clientes").insertOne({ _id: 7, nome: "Ana", email: "ana@exemplo.com" });
await db.collection("enderecos").insertOne({ _id: 1, cliente: 7, rua: "Rua A" });
await db.collection("pedidos").insertOne({ _id: 81, total: 90, cliente: { _id: 7, nome: "Ana", email: "ana@exemplo.com" } });

console.log("exportou de:", Object.entries(await exportar(7)).map(([c, f]) => `${c} (${f.length})`).join(", "));
await esquecer(7);
console.log("clientes:", await db.collection("clientes").countDocuments());
console.log("pedido:", await db.collection("pedidos").findOne());
await cliente.close();
```

```bash
node pessoais.mjs
```

```text saída
exportou de: clientes (1), enderecos (1), pedidos (1)
clientes: 0
pedido: { _id: 81, total: 90, cliente: { _id: 7, nome: 'Cliente removido' } }
```

O pedido continuou, sem o nome e o e-mail. O registro da venda pode ser **exigido por outra lei**, como a fiscal. Quais dados ficam, e por quanto tempo, é uma decisão com o jurídico ou o encarregado de dados da empresa, e não do programador sozinho.

## As cópias esquecidas

| Onde | O que fazer |
| --- | --- |
| Backups | Deixe vencer no prazo. Ao restaurar, **reaplique** a coleção `exclusoes` |
| Logs | Não escreva dados pessoais neles |
| Índice de busca e vetores | Somem com a ficha. Confira |
| Banco de testes | Use [dados falsos](/conceitos/dados-falsos-no-mongodb) |
| Planilha que alguém baixou | É o vazamento mais comum. Limite quem exporta |

## Proteger o que fica

```ramos
Que tipo de dado é?
Nome, e-mail, telefone -> Papéis, TLS e disco criptografado
CPF, cartão -> Também criptografia de campo
Saúde, religião, biometria, opinião política -> Dados sensíveis: regras mais duras. Só com motivo claro
```

> [!nao] "Anonimizei: troquei o nome por um código"
>
> Se existe uma tabela que liga o código ao nome, isso é **pseudônimo**, e a lei continua valendo. Anônimo de verdade é quando **ninguém** consegue voltar, nem juntando a cidade, a idade e a data.

> [!atencao] Ensaie o pedido
>
> Escolha um usuário de teste e cronometre: quanto tempo para juntar tudo o que há sobre ele? E para apagar? Descobrir uma coleção esquecida em um ensaio é bem melhor do que em uma reclamação.
