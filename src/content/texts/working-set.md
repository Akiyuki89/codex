> [!definicao]
>
> O **working set** é o conjunto de **fichas e índices** que o seu sistema usa com frequência. Enquanto ele couber na memória, quase nada precisa ir ao disco.

> [!analogia] Mesa de estudos
>
> Você tem 200 livros na estante, e **cinco** abertos na mesa. Se os cinco cabem, estudar flui. Se a mesa só comporta três, você passa a tarde **levantando** para trocar de livro. Comprar mais estante não resolve.

```animacao
mesa-de-estudos-mongodb
```

## O tamanho da diferença

| Onde está | Tempo típico para pegar |
| --- | --- |
| Memória | 0,0001 ms |
| SSD | 0,1 ms |
| Disco de rede na nuvem | 1 ms ou mais |

São mil vezes, ou mais, entre a primeira linha e a segunda. São valores aproximados: o seu disco pode variar.

## Como estimar

**A conta**

```fluxo
Fichas que se usam no dia × tamanho médio -> + todos os índices usados -> + folga de 30% -> Compare com o cache
```

O tamanho médio e o dos índices, o banco informa:

```js mongosh
db.pedidos.insertMany(Array.from({ length: 50000 }, (_, i) => ({ _id: i, cliente: i % 5000, obs: "x".repeat(300) }))).acknowledged;
db.pedidos.createIndex({ cliente: 1 });
const s = db.pedidos.stats();
({ fichaMedia: s.avgObjSize + " bytes", indices: Math.round(s.totalIndexSize / 1024) + " KB", usoDiario: "2000 fichas = " + Math.round(2000 * s.avgObjSize / 1024) + " KB" })
```

O resultado:

```text resposta
  fichaMedia: '337 bytes',
  indices: '1136 KB',
  usoDiario: '2000 fichas = 658 KB'
}
```

## Como saber se não cabe

Estes dois números só crescem. Meça duas vezes, com um minuto de intervalo, e olhe a **diferença**:

```js exemplo
const c = db.serverStatus().wiredTiger.cache;
c["pages read into cache"]          // idas ao disco
c["pages requested from the cache"] // pedidos no total
```

- Menos de 1% dos pedidos vira ida ao disco: ótimo.
- Mais de 5%, o tempo todo: provavelmente não cabe.

Logo depois de reiniciar, a memória está vazia, e a taxa é ruim mesmo. Espere aquecer.

## Fazer caber

```ramos
Não cabe. E agora?
Uma consulta varre a coleção inteira -> Crie o índice. Ela expulsa todo o resto da memória
Fichas enormes, e a tela usa três campos -> Padrão subconjunto: separe o que é grande
Índices que ninguém usa -> Apague. Eles também ocupam lugar
Já fiz tudo isso -> Aí sim, mais memória
Nem a maior máquina resolve -> Fragmentação
```

> [!nao] Índice em valor sorteado
>
> Um UUID v4 cai em um lugar **aleatório** do índice a cada gravação. O índice inteiro precisa estar na memória. Com `ObjectId` ou UUID v7, que crescem com o tempo, só a **ponta** é usada.

> [!atencao] O relatório que estraga a manhã
>
> Uma varredura no banco às 9h enche a memória de fichas de 2019 e expulsa as de hoje. Rode relatórios em um [secundário escolhido para isso](/conceitos/ler-dos-secundarios).
