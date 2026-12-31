> [!definicao]
>
> **Balanceamento de carga** é **dividir os pedidos** entre vários servidores iguais, para que nenhum se afogue. Na Cloudflare, quem divide é a **borda**: o visitante conhece um endereço só, e ela decide para qual máquina cada pedido vai.

> [!analogia] Os caixas do supermercado
>
> Dez caixas abertos e **uma fila única**. A atendente na ponta chama: "caixa quatro, livre". Quem espera não escolhe nem precisa saber quantos caixas existem. Se o caixa quatro fecha, ela para de mandar gente para lá.

```animacao
fila-do-mercado-cloudflare
```

## As três peças

| Peça | O que é | No mercado |
| --- | --- | --- |
| **Endpoint** | Um servidor, por IP ou nome | Um caixa |
| **Pool** | Um grupo de servidores, em geral no mesmo lugar | O setor de caixas |
| **Monitor** | Quem pergunta "você está bem?" | O fiscal que anda pelos caixas |

O **load balancer** é o nome que junta tudo: `www.exemplo.com.br` aponta para ele, e ele aponta para os pools.

```arvore
www.exemplo.com.br (o balanceador)
├── pool-sao-paulo (principal)
│   ├── servidor-a (peso 1)
│   └── servidor-b (peso 0,5)
└── pool-virginia (reserva)
    └── servidor-c (peso 1)
```

## O peso

O peso é um número de 0 a 1. A fatia de cada um é o peso dele dividido pela soma dos pesos. Com 1 e 0,5, o primeiro recebe dois terços.

```js pesos.mjs
const pool = [{ nome: "servidor-a", peso: 1 }, { nome: "servidor-b", peso: 0.5 }];
const soma = pool.reduce((t, s) => t + s.peso, 0);

// sorteio com semente fixa, para o resultado se repetir
let semente = 7;
const sorteio = () => (semente = (semente * 48271) % 2147483647) / 2147483647;

function escolher() {
  let n = sorteio() * soma;
  for (const s of pool) if ((n -= s.peso) < 0) return s.nome;
}
for (const total of [10, 100000]) {
  const conta = { "servidor-a": 0, "servidor-b": 0 };
  for (let i = 0; i < total; i++) conta[escolher()]++;
  const pct = Object.entries(conta).map(([n, c]) => `${n} ${((c / total) * 100).toFixed(1)}%`);
  console.log(`${total} pedidos:`, pct.join(", "));
}
```

O resultado:

```text saída
10 pedidos: servidor-a 70.0%, servidor-b 30.0%
100000 pedidos: servidor-a 66.8%, servidor-b 33.2%
```

Com poucos pedidos a divisão foge do esperado. Ela só fica certa com **muito** tráfego. Peso **0** tira o servidor da roda sem apagá-lo, útil numa manutenção.

## Quem escolhe o servidor dentro do pool

| Política | Como escolhe | Quando |
| --- | --- | --- |
| **Random** | Sorteio com peso | Padrão, serve para quase tudo |
| **Hash** | Pelo IP do visitante | Quando o mesmo IP deve cair no mesmo lugar |
| **Least Outstanding Requests** | Quem tem menos pedidos pendentes | Pedidos de duração muito diferente |

## A pessoa que muda de servidor

O carrinho de compras está na memória do servidor A. No clique seguinte ela cai no B, e o carrinho **sumiu**. A **afinidade de sessão** (*session affinity*) resolve: a borda grava um cookie `__cflb` e manda a pessoa sempre ao mesmo servidor, enquanto ele estiver de pé.

É um remendo. Se o servidor A cair, o carrinho vai junto. Guardar a sessão num banco ou num Redis, **fora** dos servidores, funciona em todos os casos.

## Laranja ou cinza

| | Com proxy (laranja) | Só DNS (cinza) |
| --- | --- | --- |
| Como divide | A cada pedido | Na resposta do DNS |
| Troca de servidor em | Instantes | Minutos, por causa do cache do DNS |
| Esconde os IPs | Sim | Não |
| WAF e cache | Sim | Não |

## Preço e limites

Em dezembro de 2026, o balanceamento é um **adicional pago**, a partir de **5 dólares por mês**, com cobrança também pelo uso. Fora do Enterprise, cabem até **20 balanceadores, 20 pools e 20 servidores**. Fica em **Traffic > Load Balancing**.

> [!nao] Um servidor bom vem antes de dois
>
> Balanceador resolve **queda** e **excesso**. Se o site é lento com uma visita só, dois servidores lentos continuam lentos. Olhe o banco de dados e o [cache](/conceitos/cache-control-na-pratica) primeiro.

> [!atencao] O banco costuma ser o ponto único
>
> Três servidores web que usam **um** banco de dados caem todos juntos quando ele cai. Antes de comprar a segunda máquina, desenhe tudo o que o site precisa para responder e procure o que existe em uma só cópia.
