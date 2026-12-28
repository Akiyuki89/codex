> [!definicao]
>
> O Google Ads aprende com as **conversões que você devolve a ele**. A venda pode ser medida na página, **reforçada** com dados do cliente ou **contada depois**, quando acontece longe do site.

> [!analogia] O ex-aluno e o cursinho
>
> O cursinho sabe quem se matriculou. Mas quem **passou no vestibular**? Só descobre se o aluno voltar para contar. Com essa notícia, ele sabe quais aulas funcionam. Sem ela, continua enchendo salas e se orgulhando de matrículas.

```animacao
ex-aluno-do-cursinho-trafego
```

## Os três caminhos

| Caminho | Onde a venda acontece | O que você envia |
| --- | --- | --- |
| **Tag do Google** | No site, na hora | Valor, moeda, `transaction_id` |
| **Conversões otimizadas** (*enhanced conversions*) | No site, com reforço | O mesmo, mais e-mail ou telefone com hash |
| **Conversões offline** | Telefone, loja, contrato | `gclid` ou dados do contato, hora e valor |

As conversões otimizadas também existem **para leads**: o formulário guarda o e-mail com hash, e a venda, semanas depois, volta com o mesmo e-mail. O Google recomenda esse caminho a quem está começando agora com vendas fora do site.

## O caminho da venda por telefone

**Do formulário ao contrato**

```fluxo
A pessoa clica no anúncio e chega com um gclid.
Ela preenche o formulário, e o gclid é gravado no cadastro.
O vendedor liga, negocia e fecha 12 dias depois.
O sistema envia ao Google: aquele clique virou uma venda de R$ 3.000.
O lance passa a buscar pessoas parecidas com quem fechou.
```

## Preparar o envio

O código escolhe o que pode ser enviado: tem origem, está dentro do prazo e tem permissão.

```ts offline.ts
type Venda = {
  pedido: string; gclid?: string; cliqueEm: string; fechadaEm: string
  centavos: number; permitiuAnuncios: boolean
}
const JANELA_EM_DIAS = 90

function preparar(v: Venda) {
  const dias = (Date.parse(v.fechadaEm) - Date.parse(v.cliqueEm)) / 86_400_000
  if (!v.permitiuAnuncios) return { pedido: v.pedido, motivo: 'sem permissão' }
  if (!v.gclid) return { pedido: v.pedido, motivo: 'sem click ID' }
  if (dias > JANELA_EM_DIAS) return { pedido: v.pedido, motivo: `fora da janela: ${dias} dias` }
  return { pedido: v.pedido, enviar: { gclid: v.gclid, hora: v.fechadaEm, valor: v.centavos / 100, moeda: 'BRL' } }
}

const base = { cliqueEm: '2026-12-01T12:00:00Z', fechadaEm: '2026-12-13T12:00:00Z', centavos: 300_000, permitiuAnuncios: true }
const vendas: Venda[] = [
  { ...base, pedido: 'C-1', gclid: 'Cj0-a' },
  { ...base, pedido: 'C-2' },
  { ...base, pedido: 'C-3', gclid: 'Cj0-c', cliqueEm: '2026-08-01T12:00:00Z' },
  { ...base, pedido: 'C-4', gclid: 'Cj0-d', permitiuAnuncios: false },
]
for (const venda of vendas) console.log(preparar(venda))
```

```bash
node offline.ts
```

```text
{
  pedido: 'C-1',
  enviar: {
    gclid: 'Cj0-a',
    hora: '2026-12-13T12:00:00Z',
    valor: 3000,
    moeda: 'BRL'
  }
}
{ pedido: 'C-2', motivo: 'sem click ID' }
{ pedido: 'C-3', motivo: 'fora da janela: 134 dias' }
{ pedido: 'C-4', motivo: 'sem permissão' }
```

Guarde os recusados **com o motivo**. Se “sem click ID” passa a ser metade da lista, algo quebrou no formulário.

## A janela de conversão

É por quanto tempo, depois do clique, a venda ainda conta. No Google Ads, o padrão é **30 dias**, e dá para ajustar de 1 a 90 na Pesquisa e na Rede de Display. Quem vende algo que demora 60 dias para fechar e deixa o padrão perde a maioria das vendas do relatório.

## Qual API usar

Desde **15 de junho de 2026**, a Google Ads API não aceita novos usuários para importar conversões offline. O caminho novo é a **Data Manager API**, com o endereço `events:ingest`. Ela recebe até 2.000 eventos por pedido e tem um campo `validateOnly`, que confere o formato sem gravar nada. Quem não quer programar pode ligar uma planilha ou um CRM pelo próprio painel.

## Quando usar

> [!sim] Contato que vira venda depois
>
> Serviços, imóveis, cursos, vendas para empresas. É onde a devolução mais muda o resultado.

> [!nao] Reenviar compras que a tag já contou
>
> Só faça isso na **mesma ação de conversão** e com o mesmo `transaction_id`. Em ações diferentes, o Google não percebe a repetição.

## O erro mais comum

Enviar a data do **envio** no lugar da data da venda. Um lote mandado na sexta faz parecer que tudo aconteceu na sexta. Vai a hora em que o contrato fechou, com o fuso.

> [!atencao] Devolva também a qualidade
>
> Dá para enviar etapas com valores diferentes: “qualificado” vale pouco, “cliente” vale muito. O sistema de lances passa a distinguir curioso de comprador, que era o problema original.
