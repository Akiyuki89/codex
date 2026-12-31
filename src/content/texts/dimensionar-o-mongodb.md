> [!definicao]
>
> **Dimensionar** é escolher memória, disco e processador a partir do que o sistema **faz**, e não de um palpite.

> [!analogia] Mesa para a festa
>
> Você não compra a mesa pelo tamanho da casa. Conta os **convidados**, soma os que podem aparecer e olha se passa na porta. Mesa para cinquenta em jantar de seis é dinheiro parado.

```animacao
mesa-para-a-festa-mongodb
```

## A conta, com uma amostra

Ponha na coleção uma amostra **parecida com a real** e deixe o banco medir:

```js mongosh
const cidades = ["Recife", "Natal", "Belém", "Curitiba", "Santos"];
db.pedidos.insertMany(Array.from({ length: 40000 }, (_, i) => ({
  cliente: (i * 7919) % 9000, em: new Date(1.7e12 + i * 6e4), cidade: cidades[(i * 13) % 5],
  itens: Array.from({ length: 1 + (i % 4) }, (_, k) => ({ sku: "p" + ((i * 31 + k) % 900), qtd: 1 + (k % 3), preco: 10 + (i * 17) % 90 })),
}))).acknowledged;
db.pedidos.createIndex({ cliente: 1, em: -1 });
db.adminCommand({ fsync: 1 }).ok
```

```js mongosh
const s = db.pedidos.stats(), amostra = 40000;
const conta = (pedidosPorDia, dias, diasQuentes) => {
  const total = pedidosPorDia * dias, gb = (n) => (n / 1e9).toFixed(1) + " GB";
  return {
    discoFichas: gb(total * s.storageSize / amostra),
    discoIndices: gb(total * s.totalIndexSize / amostra),
    memoriaQuente: gb(pedidosPorDia * diasQuentes * s.avgObjSize + total * s.totalIndexSize / amostra),
  };
};
conta(50000, 730, 30)
```

O resultado:

```text resposta
{
  discoFichas: '2.9 GB',
  discoIndices: '1.5 GB',
  memoriaQuente: '1.8 GB'
}
```

Cinquenta mil pedidos por dia, guardados por dois anos, com os últimos 30 dias em uso.

## Da conta à máquina

**Memória**

```fluxo
Quente + índices -> × 2, porque o cache é metade da máquina -> Arredonde para o tamanho à venda
```

- **Disco**: fichas + índices + 5% a 10% para o oplog, e que isso ocupe **no máximo 60%**. Sobra espaço para criar índice, para o `compact` e para o susto.
- **Processador**: comece com 2 a 4 núcleos e ajuste pelo [teste de carga](/conceitos/teste-de-carga-no-mongodb). No pico, fique abaixo de 70%.
- **Operações do disco**: olhe o `iostat`. Perto do limite contratado, a espera dispara.

A soma dos índices exagera para o lado seguro: raramente o índice **todo** está em uso.

## Três iguais

Em uma réplica, os três membros guardam **tudo**. Os três precisam da mesma máquina: qualquer um pode virar o primário. Réplica não divide o tamanho. Quem divide é a [fragmentação](/conceitos/sharding-no-mongodb).

```ramos
Está apertado. O que aumentar?
Muita leitura de disco -> Memória
Processador alto, com índices certos -> Processador
Disco enchendo -> Primeiro, arquive o antigo. Depois, disco
Passou de 2 a 4 TB por réplica -> Comece a pensar em fragmentar
```

> [!nao] Copiar a máquina de outra empresa
>
> Eles têm outras fichas, outros índices e outro pico. O número de **clientes** diz pouco. O que conta é o que cada tela pergunta ao banco.

> [!atencao] Escreva quando revisar
>
> "Com 10 mil pedidos por dia, aguenta até outubro." Uma frase no documento do time, com a data, evita a compra na véspera da Black Friday.
