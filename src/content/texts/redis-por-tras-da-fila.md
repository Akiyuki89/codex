> [!definicao]
>
> Bull e BullMQ não têm servidor próprio. Tudo fica em **chaves do Redis**, e a biblioteca move os jobs entre elas.

> [!analogia] O painel de comandas
>
> O Redis é o painel na parede, com um gancho para cada situação. A biblioteca é a regra da casa: comanda só muda de gancho por inteiro, nunca pela metade.

## O que aparece no Redis

Uma fila `emails` com o prefixo `loja` e um job agendado cria estas chaves:

```text
loja:emails:id        contador que gera os ids
loja:emails:1         os dados do job 1
loja:emails:delayed   jobs marcados para depois
loja:emails:events    o registro de eventos
loja:emails:meta      configurações da fila
loja:emails:marker    avisa os workers que há trabalho
```

Quem espera fica em uma **lista**. Quem tem data ou prioridade fica em um **sorted set**. Os eventos ficam em uma **stream**.

## Por que ninguém pega o mesmo job

O Redis executa um **script Lua** por vez, do começo ao fim. O script tira o job da espera, marca como ativo e cria a trava, tudo em um passo só. Dois workers que pedem juntos recebem jobs diferentes.

## Prefixo

```ts
const fila = new Queue("emails", {
  connection: { host: "localhost", port: 6379 },
  prefix: "loja-homolog",
});
```

> [!atencao] O prefixo vale para os dois lados
>
> Se a fila usa um prefixo e o worker usa outro, o worker fica parado, **sem erro nenhum**. Eles estão olhando para painéis diferentes.
