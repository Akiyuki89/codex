> [!definicao]
>
> O **WiredTiger** é o **motor de armazenamento** do MongoDB: a peça que lê e grava no disco e decide o que fica na memória.

> [!analogia] Cozinheiro e bancada
>
> A despensa é grande e longe: é o **disco**. A bancada é pequena e perto: é a **memória**. O bom cozinheiro deixa na bancada o que usa toda hora. Só anda até a despensa quando falta algo.

```animacao
bancada-do-cozinheiro-mongodb
```

## O caminho de uma leitura

**Uma leitura**

```fluxo
find -> O MongoDB escolhe o índice -> O WiredTiger procura na memória -> Não está? Busca no disco -> A ficha fica na memória para a próxima
```

## Quanta memória ele pega

A conta padrão é o **maior** destes dois valores:

- metade de (memória da máquina − 1 GB);
- 256 MB.

| Máquina | Cache do WiredTiger |
| --- | --- |
| 2 GB | 0,5 GB |
| 8 GB | 3,5 GB |
| 32 GB | 15,5 GB |

O resto não fica à toa. O Linux o usa para guardar arquivos lidos há pouco, e o MongoDB precisa dele para ordenar, agrupar e atender conexões.

## Ver agora

```js mongosh
db.fotos.insertMany(Array.from({ length: 20000 }, (_, i) => ({ _id: i, texto: "x".repeat(500) }))).acknowledged;
const c = db.serverStatus().wiredTiger.cache;
const mb = (n) => Math.round(Number(n) / 1024 / 1024) + " MB";
({ limite: mb(c["maximum bytes configured"]), usado: mb(c["bytes currently in the cache"]) })
```

O resultado:

```text resposta
{ limite: '409 MB', usado: '29 MB' }
```

O limite aqui é pequeno porque eu o escolhi, na subida: `--wiredTigerCacheSizeGB 0.4`.

## Várias pessoas ao mesmo tempo

- A trava é por **ficha**. Duas pessoas mudando pedidos diferentes não se atrapalham.
- Duas mudando **a mesma** ficha: uma vai primeiro, e o MongoDB repete a outra sozinho.
- Quem lê não espera quem grava. Lê a versão de antes, inteira.

```ramos
O MongoDB está usando 60% da memória
As consultas estão rápidas -> Está certo. É para isso que a memória serve
Consultas lentas e muito disco -> O que você usa não cabe. Veja working set
O Linux matou o mongod (OOM) -> Há outro programa disputando. Separe, ou diminua o cache
```

> [!nao] Em contêiner, cuidado com a conta
>
> O MongoDB atual enxerga o limite do contêiner. Mas dois bancos na **mesma máquina**, sem limite, calculam cada um a sua metade, e não sobra nada. Nesse caso, defina `--wiredTigerCacheSizeGB` nos dois.

> [!atencao] Não aumente sem motivo
>
> A documentação recomenda deixar o padrão. Cache maior tira memória das ordenações e do Linux, e o banco pode ficar **mais** lento.
