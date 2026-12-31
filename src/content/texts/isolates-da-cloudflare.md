> [!definicao]
>
> Um **isolate** é um espaço separado, com memória própria, **dentro de um programa que já está rodando**. A Cloudflare põe o seu Worker num deles. Por isso ele começa em milésimos de segundo: não há sistema nem processo para ligar.

> [!analogia] A mesa no restaurante
>
> Abrir um restaurante leva meses. **Pôr mais uma mesa** num restaurante aberto leva um minuto: a cozinha, a luz e o garçom já estão lá. Cada mesa tem a sua conversa e a sua conta, e ninguém come do prato do vizinho.

```animacao
mais-uma-mesa-cloudflare
```

## Contêiner e isolate

| | Contêiner por função | Isolate |
| --- | --- | --- |
| O que precisa nascer | Um processo e o Node inteiro | Só uma caixa de memória |
| Tempo para começar | Décimos de segundo ou mais | Milésimos |
| Quantos cabem numa máquina | Dezenas ou centenas | Milhares |
| Separação entre clientes | Pelo sistema operacional | Pelo motor V8, com camadas extras |

O **V8** é o motor de JavaScript do navegador Chrome. Lá, cada aba também fica separada das outras. O programa da Cloudflare que cuida disso se chama `workerd` e tem o código aberto.

## O isolate continua vivo por um tempo

Ele não morre depois de cada pedido. Uma variável fora da função `fetch` **sobrevive** enquanto o isolate existir:

```js index.js
let vezes = 0;             // fica no isolate
let usuarioAtual = null;   // ERRADO: dado de uma pessoa em lugar compartilhado

const dormir = (ms) => new Promise((ok) => setTimeout(ok, ms));

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === "/contar") return new Response(`pedido ${++vezes} deste isolate\n`);

    const nome = url.searchParams.get("nome");
    usuarioAtual = nome;
    await dormir(nome === "ana" ? 200 : 20);          // a Ana espera mais pelo "banco"
    return new Response(`pediu ${nome}, a página mostrou ${usuarioAtual}\n`);
  },
};
```

```text contando, e depois duas pessoas ao mesmo tempo
pedido 1 deste isolate
pedido 2 deste isolate
pediu rui, a página mostrou rui
pediu ana, a página mostrou rui
```

A Ana viu o nome do **Rui**. Enquanto ela esperava, o pedido dele entrou **no mesmo isolate** e trocou a variável. Com um saldo de banco no lugar do nome, isso seria um vazamento.

A regra que evita o problema:

| Pode ficar fora da função | Só dentro da função |
| --- | --- |
| Uma configuração igual para todos | O usuário, o pedido, a sessão |
| Uma tabela que você só lê | Totais e listas em construção |
| Um cache que pode sumir | Qualquer coisa que não pode sumir |

## Quando ele some

O isolate pode ser descartado a qualquer hora: a máquina precisou de memória, o seu código passou do limite, ou ninguém pediu nada por um tempo. O contador acima volta para 1, e em **outro centro de dados** existe outro isolate, com outro contador.

```ramos
Onde guardar então?
Pense em quem precisa ver o valor
Só este pedido -> variável dentro da função
Qualquer pedido, e pode atrasar um pouco -> KV
Um contador que não pode errar -> Durable Objects
Dados com relações entre si -> D1
```

## Os limites da caixa

Em dezembro de 2026, cada isolate tem **128 MB** de memória, somando todos os pedidos que ele atende naquele momento. O código que fica fora das funções precisa terminar em até **1 segundo** na partida.

> [!nao] E se dois Workers estão na mesma máquina?
>
> Um não enxerga a memória do outro. O V8 separa, e a Cloudflare soma outras barreiras, como processos distintos e relógio travado durante a execução. Por isso `Date.now()` não avança no meio de uma conta dentro de um Worker publicado.

> [!atencao] O erro só aparece com movimento
>
> Testando sozinho, a variável global compartilhada parece funcionar, porque há um pedido por vez. Com duas pessoas ao mesmo tempo, os dados se misturam. Procure por `let` no topo do arquivo antes de publicar.
