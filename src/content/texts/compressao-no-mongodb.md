> [!definicao]
>
> **Compressão** é guardar a mesma informação em **menos espaço**, trocando pedaços repetidos por marcas curtas. O WiredTiger faz isso em cada bloco que grava.

> [!analogia] Mala a vácuo
>
> O casaco é o mesmo. Sem o ar, ocupa um terço. Dá um pouco de trabalho para fechar e para abrir, mas a mala leva **três vezes mais**. E o casaco não muda.

```animacao
mala-a-vacuo-mongodb
```

## Medir

As mesmas 60 mil fichas, com três ajustes:

```js mongosh
const fichas = Array.from({ length: 60000 }, (_, i) => ({
  _id: i, cliente: i % 700, estado: ["pago", "aberto", "enviado"][i % 3], total: (i * 37) % 900,
  obs: "entregar na portaria, falar com o porteiro " + (i % 90),
}));
["none", "snappy", "zstd"].forEach((tipo) => {
  db.createCollection(tipo, { storageEngine: { wiredTiger: { configString: "block_compressor=" + tipo } } });
  db[tipo].insertMany(fichas);
});
db.adminCommand({ fsync: 1 }).ok
```

```js mongosh
["none", "snappy", "zstd"].map((tipo) => {
  const s = db[tipo].stats();
  return { tipo, fichas: (s.size / 1e6).toFixed(1) + " MB", noDisco: (s.storageSize / 1e6).toFixed(1) + " MB" };
})
```

O resultado:

```text resposta
[
  { tipo: 'none', fichas: '6.7 MB', noDisco: '7.9 MB' },
  { tipo: 'snappy', fichas: '6.7 MB', noDisco: '1.9 MB' },
  { tipo: 'zstd', fichas: '6.7 MB', noDisco: '0.6 MB' }
]
```

São fichas de exemplo, muito parecidas entre si. Com as suas, o ganho será **menor**. Meça com uma cópia dos seus dados.

## Qual usar

| | snappy (padrão) | zstd |
| --- | --- | --- |
| Aperta | Bem | Mais |
| Processador | Quase nada | Um pouco mais |
| Bom para | Quase tudo | Históricos, logs, muito dado parado |

Coleções de [séries temporais](/conceitos/series-temporais-no-mongodb) já usam zstd.

## Trocar

O ajuste vale para coleções **novas**. Para o servidor todo:

```yaml mongod.conf
storage:
  wiredTiger:
    collectionConfig:
      blockCompressor: zstd
```

Para uma que já existe, crie outra com zstd, copie com `$out` ou `$merge` e troque os nomes.

## Apaguei metade, e o disco não diminuiu

O espaço fica **reservado** para as próximas fichas da mesma coleção. Para devolvê-lo ao Linux:

```js exemplo
db.runCommand({ compact: "pedidos" })
```

Rode em um secundário de cada vez, fora do pico.

```ramos
Quero gastar menos disco
Históricos enormes -> zstd
Nomes de campo muito longos -> Ajuda pouco no disco. Na memória e na rede, conta
Fichas que ninguém abre -> Arquivo morto. Nenhuma compressão ganha de não ter
```

> [!nao] Comparar o número errado
>
> `size` é o tamanho **aberto**. `storageSize` é o do disco. `totalSize` soma os índices. Quem olha `size` acha que o banco é três vezes maior do que a conta do provedor.

> [!atencao] Na rede também
>
> O driver comprime a conversa com o servidor: `compressors=zstd,snappy` no endereço. Entre nuvens ou cidades, em que o tráfego é cobrado, faz diferença na fatura.
