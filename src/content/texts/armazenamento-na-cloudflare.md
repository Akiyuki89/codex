> [!definicao]
>
> Um [Worker](/conceitos/o-que-e-um-worker) **não guarda nada** entre um pedido e outro. O que precisa durar vai para um produto de armazenamento. A Cloudflare tem vários, porque uma foto, um cadastro e a contagem de um estoque são problemas diferentes.

> [!analogia] Os armários da escola
>
> A bola fica no depósito, a ficha do aluno fica na secretaria, e o cardápio do dia fica **no mural de cada corredor**. Ninguém procura a bola no mural. E a chave única da quadra fica com **uma pessoa só**, para dois times não entrarem juntos.

```animacao
armarios-da-escola-cloudflare
```

## Três perguntas

```ramos
O que você vai guardar?
Pare na primeira resposta "sim"
É um arquivo: foto, PDF, vídeo, backup -> R2
Duas pessoas podem disputar a mesma coisa no mesmo segundo -> Durable Object
São dados com relação entre si, para buscar e filtrar -> D1
É um valor pequeno, lido muito e mudado pouco -> KV
Já tenho um Postgres ou MySQL -> Hyperdrive
Quero contar e medir eventos -> Analytics Engine
```

## O quadro completo

| | Guarda | Leitura | Depois de gravar, todos veem | Exemplo |
| --- | --- | --- | --- | --- |
| [KV](/conceitos/workers-kv) | Chave e valor, até 25 MiB | Muito rápida no mundo todo | Em até 60 segundos, ou mais | Configuração, sessão, lista de bloqueio |
| [D1](/conceitos/d1-sql-na-borda) | Tabelas SQL, até 10 GB por banco | Rápida perto do banco | Na hora | Clientes, pedidos, artigos |
| [R2](/conceitos/r2-da-cloudflare) | Arquivos, até 5 TiB cada um | Boa, e ótima com cache | Na hora | Fotos, notas fiscais, backup |
| [Durable Objects](/conceitos/durable-objects) | O estado de **uma** coisa | Rápida perto do objeto | Na hora, em ordem | Sala de chat, assento, contador |
| [Hyperdrive](/conceitos/hyperdrive) | Nada: acelera o seu banco | Depende do banco | Na hora, fora do cache | Sistema que já existe |
| [Analytics Engine](/conceitos/analytics-engine) | Medidas | Por consulta SQL | Em pouco tempo | Uso por cliente |

## A mesma loja, quatro lugares

| Informação | Onde | Por quê |
| --- | --- | --- |
| Foto do produto | R2 | É arquivo, e baixar não tem taxa de saída |
| Nome, preço e categoria | D1 | Precisa buscar, ordenar e juntar com pedidos |
| "A loja está em manutenção?" | KV | Todo pedido lê, e quase nunca muda |
| O último ingresso do lote | Durable Object | Duas pessoas clicam ao mesmo tempo |

É comum usar dois ou três juntos. O D1 guarda o **endereço** da foto, e o R2 guarda a foto.

## Quanto custa o básico

Valores de **dezembro de 2026**, tirados das páginas de preço.

| | Plano grátis | No pago, incluído | Depois |
| --- | --- | --- | --- |
| KV, leituras | 100 mil por dia | 10 milhões por mês | US$ 0,50 por milhão |
| KV, gravações | 1.000 por dia | 1 milhão por mês | US$ 5,00 por milhão |
| D1, linhas lidas | 5 milhões por dia | 25 bilhões por mês | US$ 0,001 por milhão |
| D1, linhas gravadas | 100 mil por dia | 50 milhões por mês | US$ 1,00 por milhão |
| R2, espaço | 10 GB | 10 GB | US$ 0,0185 por GB |

Repare no KV: gravar custa **dez vezes** mais que ler. O preço conta para que ele foi feito.

## Fazendo a conta antes

Um site com 2 milhões de visitas por mês guarda a visita de cada pessoa. A diferença entre os lugares, com os preços da tabela:

```js conta.mjs
const visitas = 2_000_000;
const alem = (uso, incluido, precoPorMilhao) => (Math.max(0, uso - incluido) / 1e6) * precoPorMilhao;

console.log("KV, 1 gravação por visita:", "US$", alem(visitas, 1e6, 5).toFixed(2));
console.log("D1, 1 linha por visita:   ", "US$", alem(visitas, 50e6, 1).toFixed(2));
```

```text o custo por mês, além dos US$ 5 do plano
KV, 1 gravação por visita: US$ 5.00
D1, 1 linha por visita:    US$ 0.00
```

> [!nao] Os limites do plano grátis param o serviço
>
> No plano grátis, passou da cota do dia, a operação **dá erro** até a meia-noite em UTC, que são 21h em Brasília. Trate esse erro no código, com uma mensagem clara.

> [!atencao] Não guarde tudo no primeiro que aprendeu
>
> O KV é o mais curto de aprender, e por isso muita gente põe pedidos e estoque nele. Aí dois clientes compram o último item, porque o KV não avisa que outra pessoa já gravou. Volte às três perguntas a cada dado novo.
