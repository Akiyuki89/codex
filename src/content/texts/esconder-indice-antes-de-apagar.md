> [!definicao]
>
> **Esconder** um índice (*hidden index*) faz o banco agir como se ele **não existisse** nas consultas, mas sem apagá-lo.

> [!analogia] Cadeira na garagem
>
> Ninguém usa aquela cadeira? Leve para a **garagem** por um mês. Se alguém reclamar, ela volta em um minuto. Quem joga fora no primeiro dia, e erra, compra outra.

```animacao
cadeira-na-garagem-mongodb
```

## Esconder e voltar

```js mongosh
db.pedidos.insertMany(Array.from({ length: 5000 }, (_, i) => ({ cliente: i % 500 }))).acknowledged
db.pedidos.createIndex({ cliente: 1 })
const etapa = () => {
  const p = db.pedidos.find({ cliente: 7 }).explain().queryPlanner.winningPlan
  return p.inputStage?.stage ?? p.stage
}
etapa()
db.pedidos.hideIndex("cliente_1").ok
etapa()
db.pedidos.unhideIndex("cliente_1").ok
etapa()
```

O resultado:

```text resposta
IXSCAN
1
COLLSCAN
1
IXSCAN
```

Escondido, a consulta caiu para a leitura completa: esse índice **fazia falta**. De volta, tudo normal, e sem reconstruir nada.

Recriar um índice apagado em uma coleção grande pode levar horas. Mostrar um escondido leva um instante.

## O roteiro

**Aposentar um índice**

```fluxo
Veja no $indexStats que ele quase não é usado
Esconda
Observe as consultas lentas por uma ou duas semanas
Alguém reclamou? Mostre de novo
Ninguém reclamou? Apague
```

Espere passar o **fim do mês**. É quando rodam os relatórios que ninguém lembrou de citar.

## O que continua valendo escondido

| Efeito | Escondido |
| --- | --- |
| Atualizado a cada gravação | Sim |
| Ocupa disco e memória | Sim |
| Regra de único | Continua valendo |
| TTL | Continua apagando |
| `hint` com ele | Dá erro |

Ou seja: esconder **não alivia** a escrita. O ganho só vem quando você apaga.

## Testar um índice novo

Também serve ao contrário. Crie já escondido, com `{ hidden: true }`, e mostre na hora calma. Assim a mudança de plano não acontece no meio do dia.

> [!nao] O índice do `_id`
>
> Não dá para esconder nem apagar.

> [!atencao] Anote quem e por quê
>
> Um índice escondido e esquecido custa o mesmo que um inútil. Ponha na agenda a data de decidir.
