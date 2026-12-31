> [!definicao]
>
> **Erros de modelagem** não dão mensagem. O sistema funciona, só que cada mês um pouco mais devagar.

> [!analogia] Casa com 300 gavetas
>
> Uma gaveta para cada meia parece organização. Na prática, você abre dez gavetas para se vestir e **ninguém lembra** onde está nada. Gaveta demais atrapalha tanto quanto gaveta de menos.

```animacao
casa-com-300-gavetas-mongodb
```

## Os seis enganos

| Engano | Sinal | Saída |
| --- | --- | --- |
| Coleções demais | `pedidos_2026_08`, `cliente_812` | Um campo `mes` ou `clienteId` |
| Uma coleção por tabela | `$lookup` em toda tela | [Juntar o que é lido junto](/conceitos/do-sql-para-documentos) |
| Lista sem fim | Uma ficha mil vezes maior que as outras | [Subconjunto ou outra coleção](/conceitos/arrays-sem-limite) |
| Índices demais | Escrita lenta, índices sem uso | [Apagar os parados](/conceitos/indices-sem-uso-no-mongodb) |
| Ficha gorda | A lista lê 200 KB para mostrar o nome | [Projeção](/conceitos/projecao-no-mongodb) e subconjunto |
| Número e data como texto | Ordem e faixa erradas | [Converter e validar](/conceitos/exists-e-type) |

## Coleções demais, de perto

Cada coleção e cada índice é **um arquivo**. Com 5 mil clientes, uma coleção para cada um e 4 índices em cada: 25 mil arquivos abertos, memória gasta e um reinício que demora minutos.

```js mongosh
db.pedidos.insertMany([
  { clienteId: 812, mes: "2026-08", total: 65 },
  { clienteId: 812, mes: "2026-09", total: 30 },
  { clienteId: 9, mes: "2026-08", total: 90 }
]).acknowledged
db.pedidos.createIndex({ clienteId: 1, mes: 1 })
db.pedidos.find({ clienteId: 812, mes: "2026-08" }, { _id: 0 })
```

O resultado:

```text resposta
[ { clienteId: 812, mes: '2026-08', total: 65 } ]
```

Uma coleção, um índice. O banco acha os pedidos do 812 em agosto sem olhar os outros.

E "quanto vendemos no ano?" vira **uma** consulta, e não a soma de doze.

## Como descobrir os seus

```js mongosh
db.getCollectionNames().length
const s = db.pedidos.stats()
print(`fichas: ${s.count}, índices: ${s.nindexes}, tamanho médio: ${Math.round(s.avgObjSize)} bytes`)
```

O resultado:

```text resposta
1
fichas: 3, índices: 2, tamanho médio: 65 bytes
```

No [Atlas](/conceitos/performance-advisor), o painel aponta alguns desses enganos sozinho.

## Tem conserto

```ramos
Por onde começar?
Uma tela está lenta -> explain nela, e siga o que ele mostrar
Tudo está lento -> Tamanho das fichas e índices sem uso
Os números não batem -> Tipos misturados e cópias desatualizadas
Ninguém entende o banco -> Escreva a folha de telas e consultas
```

> [!nao] Recomeçar do zero
>
> A vontade é grande, e quase nunca é preciso. Escolha **a tela mais lenta**, conserte o desenho que ela usa e meça. Depois, a próxima.

> [!atencao] Uma coleção por cliente às vezes é certo
>
> Quando o contrato exige separar os dados, ou quando são poucos clientes enormes. Veja [vários clientes no mesmo sistema](/conceitos/modelar-multi-tenant-no-mongodb).
