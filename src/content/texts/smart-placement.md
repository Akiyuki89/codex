> [!definicao]
>
> Por padrão, o Worker roda **perto de quem pediu**. Se ele conversa muitas vezes com um banco distante, cada conversa atravessa o mapa. O **Smart Placement** muda o Worker de lugar: ele passa a rodar **perto do banco**, quando isso deixa o total mais rápido.

> [!analogia] O pedreiro e o depósito
>
> A obra é longe do depósito. Se o pedreiro mora na obra e busca **um tijolo por viagem**, o muro leva um mês. Melhor ele ficar no depósito, montar a carga e fazer **uma viagem só** até a obra.

```animacao
um-tijolo-por-viagem-cloudflare
```

## A conta das viagens

Uma pessoa em Lisboa, um banco em São Paulo. A viagem de ida e volta entre as duas cidades leva cerca de 190 ms. Dentro da mesma cidade, 2 ms:

```js viagens.mjs
const LONGE = 190, PERTO = 2;
const naPessoa = (consultas) => PERTO + consultas * LONGE;   // o Worker em Lisboa
const noBanco  = (consultas) => LONGE + consultas * PERTO;   // o Worker em São Paulo
console.log("consultas  perto da pessoa  perto do banco");
for (const n of [0, 1, 2, 5, 12])
  console.log(String(n).padStart(9), `${naPessoa(n)} ms`.padStart(16), `${noBanco(n)} ms`.padStart(15), naPessoa(n) < noBanco(n) ? " <- fique na pessoa" : n === 1 ? " <- empate" : " <- vá para o banco");
```

```text o total que a pessoa espera
consultas  perto da pessoa  perto do banco
        0             2 ms          190 ms  <- fique na pessoa
        1           192 ms          192 ms  <- empate
        2           382 ms          194 ms  <- vá para o banco
        5           952 ms          200 ms  <- vá para o banco
       12          2282 ms          214 ms  <- vá para o banco
```

Os números são de exemplo, e a forma da conta é a que vale. Com **uma** consulta tanto faz. Com doze, o lugar errado custa mais de dois segundos.

## Ligar

Pela documentação de dezembro de 2026, há quatro opções, e você escolhe **uma**:

```json trecho do wrangler.jsonc
{
  "placement": { "mode": "smart" }
}
```

| Opção | Use quando |
| --- | --- |
| `"mode": "smart"` | Há vários destinos, ou você não sabe onde estão |
| `"region": "aws:sa-east-1"` | O banco está numa região conhecida da AWS, Google ou Azure |
| `"host": "banco.exemplo.com.br:5432"` | Um banco próprio, que a Cloudflare mede pela rede |
| `"hostname": "api.exemplo.com.br"` | Uma API própria |

Está disponível em **todos** os planos.

## Como o modo smart decide

**Do primeiro dia à decisão**

```fluxo
Você liga e publica
O Worker continua rodando perto das pessoas
A Cloudflare mede a duração em vários lugares, por alguns minutos
Se outro lugar for bem mais rápido, os pedidos passam a ir para lá
Ela continua medindo e pode mudar de ideia
```

Ele só considera lugares onde o Worker **já rodou**. Um projeto com pouco movimento, todo vindo da mesma cidade, dá pouco material para comparar. Nesse caso, diga a região você mesmo.

## Antes de mudar o Worker de lugar

```ramos
O meu Worker está lento. E agora?
Conte as consultas de cada pedido
Uma consulta depois da outra, sem depender -> junte com Promise.all
A mesma consulta toda hora -> guarde no cache
Dez consultas que podiam ser uma -> escreva um JOIN
Ainda são várias, e dependem uma da outra -> Smart Placement
O banco é o D1 -> veja também as réplicas de leitura
```

As três primeiras linhas melhoram o Worker **em qualquer lugar**.

## O que continua perto da pessoa

- Os [arquivos estáticos](/conceitos/site-estatico-em-workers) saem da borda mais próxima.
- O cache também.
- Só a função `fetch` muda de lugar.

Um desenho comum divide em dois: um Worker na borda responde o que está pronto e confere o login, e um segundo, ligado por [service binding](/conceitos/service-bindings), fica ao lado do banco.

> [!nao] Não vale para tarefas com horário
>
> A documentação diz que o posicionamento não se aplica direto ao [`scheduled`](/conceitos/cron-em-workers). Se a tarefa conversa muito com um banco, faça o cron chamar outro Worker, com região definida, por service binding.

> [!atencao] Meça com gente de verdade
>
> No seu computador, o Worker e o banco local estão a zero milímetro um do outro, e tudo parece rápido. A distância só aparece no ar. Compare o tempo **antes e depois** de ligar, de mais de uma cidade.
