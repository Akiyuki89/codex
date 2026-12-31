> [!definicao]
>
> **Reconciliar** é comparar o que dois sistemas dizem sobre a mesma coisa e tratar as diferenças. É a última rede: pega o que passou por todas as outras proteções.

> [!analogia] Fechar o caixa
>
> No fim do dia, a padaria conta o dinheiro da gaveta e compara com as notas. Quase sempre bate. Quando faltam R$ 10, é melhor descobrir **hoje**, com o dia fresco na memória, do que em dezembro, com a gaveta de um ano.

```animacao
fechar-o-caixa-arq
```

## O comparador

A loja anotou os pedidos pagos. A empresa do cartão manda a lista dela. Batem?

```js concilia.mjs
const loja   = new Map([["p1", 32], ["p2", 28], ["p3", 45], ["p5", 30]]);
const cartao = new Map([["p1", 32], ["p2", 82], ["p4", 19], ["p5", 30]]);

const diferencas = [];
for (const [id, valor] of loja) {
  if (!cartao.has(id)) diferencas.push([id, "pago na loja, e o cartão não conhece"]);
  else if (cartao.get(id) !== valor) diferencas.push([id, `loja diz ${valor}, cartão diz ${cartao.get(id)}`]);
}
for (const id of cartao.keys()) if (!loja.has(id)) diferencas.push([id, "cobrado no cartão, e a loja não sabe"]);

console.log(`${loja.size} na loja, ${cartao.size} no cartão, ${diferencas.length} diferenças`);
for (const d of diferencas) console.log(" ", ...d);
```

O resultado:

```text saída
4 na loja, 4 no cartão, 3 diferenças
  p2 loja diz 28, cartão diz 82
  p3 pago na loja, e o cartão não conhece
  p4 cobrado no cartão, e a loja não sabe
```

São sempre esses **três** tipos: falta de um lado, falta do outro, ou os dois têm e discordam. Note que o total de linhas era **igual**, quatro e quatro. Contar não basta.

## O que fazer com cada uma

```ramos
Posso corrigir sozinho?
Um lado é o dono do dado, e o outro é cópia -> Sim: copie do dono
Falta um recado que se pode reenviar -> Sim: reenvie, quem recebe ignora repetida
Envolve dinheiro de alguém -> Uma pessoa olha antes
A mesma diferença volta todo dia -> Pare de corrigir e ache a causa
```

## Quase sempre é só atraso

Um pedido de dois segundos atrás ainda está viajando. Se o comparador olhar agora, ele grita à toa.

**Um comparador que não grita à toa**

```fluxo
Compare só o que tem mais de 10 minutos
Achou diferença? Anote, sem avisar
Confira de novo na próxima rodada
Continua diferente: agora é de verdade, avise
```

## De quanto em quanto tempo?

| Dado | Ritmo comum |
| --- | --- |
| Pagamento | A cada hora, e o fechamento do dia |
| Estoque | A cada noite |
| Cadastro copiado | A cada noite, ou por amostra |
| Busca | Por amostra, e tudo uma vez por semana |

Para tabelas enormes, compare **resumos** por faixa, e abra só a faixa que não bate. O artigo [Conferir os dados migrados](/conceitos/conferir-os-dados-migrados) mostra como.

> [!sim] Meça a taxa
>
> "3 diferenças em 100 mil por dia" é um número de saúde. Se ele dobrar depois de um deploy, você achou um defeito que ninguém reclamou ainda.

> [!nao] Correção automática com freio nenhum
>
> Um comparador com defeito pode "corrigir" a tabela inteira. Ponha um teto: acima de 100 correções por rodada, ele para e chama alguém.

> [!atencao] Não é remendo
>
> Bancos e bolsas fecham o caixa todos os dias, com sistemas excelentes. Conferir faz parte do projeto.
