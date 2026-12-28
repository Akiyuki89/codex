> [!definicao]
>
> No mercado black, **contingência** é manter **contas de reserva** para continuar anunciando depois de um bloqueio. O **Castle** (castelo) é um arranjo dessas contas em papéis. Este artigo explica a ideia para você **reconhecê-la numa proposta** e entender por que ela falha.

> [!analogia] Três torres na mesma mesa
>
> Alguém monta três castelos de cartas e se sente seguro: se um cair, restam dois. Os três estão **na mesma mesa**. Quando a porta bate, a mesa treme e **os três caem juntos**. Ter três não ajudou. O que faltava era uma segunda mesa, ou uma casa de tijolo.

```animacao
tres-torres-trafego
```

## O vocabulário

Você vai ouvir estes nomes, quase sempre sobre a Meta:

| Termo | O que querem dizer com ele |
| --- | --- |
| **BM** | O portfólio empresarial da Meta, antigo *Business Manager* |
| **King** (rei) | O portfólio que guarda o que é valioso e não anuncia |
| **Queen** (rainha) | O que administra e faz a ligação |
| **Jester** (bobo) | O que anuncia e pode ser **sacrificado** |

A intenção é clara: se o “bobo” for bloqueado, põe-se outro no lugar. Repare no pressuposto: **a operação já espera ser punida**.

## Por que as torres caem juntas

A promessa é de independência. Uma conta de risco, com três portfólios que gastam R$ 1.000 por dia cada um:

```js castelo.mjs
const contas = [
  { nome: 'conta 1', pagina: 'A', dominio: 'loja', pagamento: 'cartão 1', dono: 'mesma pessoa' },
  { nome: 'conta 2', pagina: 'B', dominio: 'loja', pagamento: 'cartão 1', dono: 'mesma pessoa' },
  { nome: 'conta 3', pagina: 'C', dominio: 'loja', pagamento: 'cartão 2', dono: 'mesma pessoa' },
]
const total = contas.length

for (const campo of ['pagina', 'dominio', 'pagamento', 'dono']) {
  const grupos = Object.values(Object.groupBy(contas, (c) => c[campo]))
  const pior = Math.max(...grupos.map((g) => g.length))
  console.log(`se cair por ${campo.padEnd(9)} param até ${pior} de ${total} contas`)
}
```

```bash
node castelo.mjs
```

```text
se cair por pagina    param até 1 de 3 contas
se cair por dominio   param até 3 de 3 contas
se cair por pagamento param até 2 de 3 contas
se cair por dono      param até 3 de 3 contas
```

Três contas, e **dois pontos** que derrubam tudo de uma vez. A plataforma não precisa adivinhar: ela **vê** domínio, pagamento e quem administra.

## O que as regras dizem

- **Google**: depois de uma suspensão, novas contas para seguir com os mesmos anúncios são proibidas.
- **Meta**: pode restringir **contas, páginas, pessoas e portfólios** que considere tentar escapar da fiscalização. Em 2026, ela notificou consultores que vendiam “desbloqueio” e aluguel de contas confiáveis.

Contas **alugadas ou compradas** somam outro risco. Você põe a verba e os dados dos clientes numa conta que **pertence a um desconhecido**.

## Várias contas podem ser legítimas

| Situação real | Por que é aceita |
| --- | --- |
| Uma conta por **país**, com moeda diferente | Motivo de negócio, dono declarado |
| Uma conta por **marca** do grupo | Cada marca é de verdade |
| Agência com contas de vários clientes | Cada cliente é dono da sua |
| Conta de **teste** da equipe técnica | Declarada, sem anúncio no ar |

A diferença está numa pergunta: **a plataforma pode saber que são todas suas?** Se pode, é organização.

## O equivalente que se sustenta

| O castelo promete | A empresa séria faz |
| --- | --- |
| Conta reserva | **Outro canal** já funcionando |
| Perfil sacrificável | Administradores reais, dois ou mais |
| Pagamento em nome de terceiros | Meio de pagamento reserva da **própria empresa** |
| Página descartável | Marca com histórico e backup |
| Aquecer conta para esconder | Começar pequeno, com anúncio dentro da regra |

O passo a passo dessa coluna está em [plano de contingência](/conceitos/plano-de-contingencia-de-trafego).

## Como responder a uma proposta

> [!sim] Pergunte em nome de quem ficam as contas
>
> E o que acontece com os dados dos clientes no fim do contrato.

> [!nao] Aceitar “estrutura pronta, já aquecida”
>
> Você está comprando o histórico de outra pessoa, com os problemas dela.

## O erro mais comum

Investir em **quantidade de contas** o que faltou investir em **oferta e página**. A conta cai por um motivo. Sem mexer nele, a próxima cai mais depressa, porque agora há histórico.

> [!atencao] Se o negócio depende de arrumar outra conta
>
> Ele não tem contingência. Tem **dependência com improviso**. Um plano de verdade continua de pé mesmo que a plataforma leia cada linha dele. Políticas conferidas em 27/12/2026.
