> [!definicao]
>
> **Rastrear conversões** é **guardar o caminho** entre o clique no anúncio e a ação que interessa, como uma compra. É a parte do tráfego pago que **mais depende de programação**.

> [!analogia] O convite carimbado
>
> A quermesse distribuiu convites em três lugares: na escola, na igreja e no mercado. Cada pilha levou um **carimbo** diferente. Na entrada, a moça recolhe o convite e anota. No fim da noite, ela sabe quantas pessoas vieram de cada lugar e quanto cada grupo gastou nas barracas. Sem o carimbo, só saberia que “veio bastante gente”.

```animacao
convite-carimbado-trafego
```

## Quatro peças

| Peça | Pergunta | Onde estudar |
| --- | --- | --- |
| **Origem** | De onde veio? | [UTMs](/conceitos/utms) e [click IDs](/conceitos/click-ids) |
| **Evento** | O que fez? | [Eventos de conversão](/conceitos/eventos-de-conversao) |
| **Identidade** | É a mesma pessoa de antes? | [Identificadores próprios](/conceitos/identificadores-proprios) |
| **Confirmação** | Aconteceu de verdade? | Banco de dados da loja |

A última é a mais esquecida. O navegador **conta** que houve uma compra. O banco de dados **prova**.

## O caminho inteiro

**Do clique ao relatório**

```fluxo
A pessoa clica no anúncio, e o link leva a origem.
A página lê a origem e, com permissão, guarda.
A pessoa cria a conta, põe no carrinho e paga.
O sistema confirma o pagamento e grava o pedido com a origem.
O evento de compra vai para a plataforma de anúncios.
A plataforma liga a compra ao clique e aprende.
```

## Uma versão mínima

Este programa imita as três pontas: o clique, a visita e a compra.

```ts caminho.ts
type Visita = { origem: string; campanha: string }
type Pedido = { numero: string; valor: number; visita: Visita }

function chegar(endereco: string): Visita {
  const parametros = new URL(endereco).searchParams
  return {
    origem: parametros.get('utm_source') ?? 'direto',
    campanha: parametros.get('utm_campaign') ?? 'nenhuma',
  }
}

const ana = chegar('https://loja.example/cafe?utm_source=google&utm_campaign=busca-cafe')
const rui = chegar('https://loja.example/cafe')

const pedidos: Pedido[] = [
  { numero: 'P-1001', valor: 200, visita: ana },
  { numero: 'P-1002', valor: 120, visita: rui },
]

for (const { numero, valor, visita } of pedidos) {
  console.log(numero, valor, visita.origem, visita.campanha)
}
```

```bash
node caminho.ts
```

```text
P-1001 200 google busca-cafe
P-1002 120 direto nenhuma
```

O pedido de Ana sabe de qual campanha veio. O de Rui ficou como **direto**, que quer dizer “não sei”: ele pode ter digitado o endereço, vindo de um aplicativo ou perdido a etiqueta no caminho.

## Por que nunca é 100%

- Parte das pessoas recusa os *cookies*, e a escolha delas vale.
- Bloqueadores e navegadores removem parâmetros e *scripts*.
- Quem vê no celular pode comprar no computador.
- Quem viu o anúncio e procurou a loja depois chega sem etiqueta nenhuma.

O objetivo é uma medida **estável e conhecida**. Se todo mês você enxerga cerca de 80% dos pedidos, dá para comparar meses. O perigo é a parte cega mudar sem ninguém notar.

## Quando usar

> [!sim] Antes da primeira campanha
>
> Dias sem medição não voltam. Faça uma compra de teste e siga o rastro até o relatório.

> [!sim] Em todo link que você controla
>
> E-mail, perfil em rede social e parceiros também ganham com a origem marcada.

> [!nao] Coletar tudo “porque pode ser útil”
>
> Cada dado guardado é responsabilidade. No Brasil, a [LGPD](/conceitos/lgpd-no-trafego-pago) exige motivo e informação clara.

## O erro mais comum

Instalar o código da plataforma, ver números no painel e dar o assunto por encerrado. O painel mostra o que **chegou** até ele. Compare toda semana com os pedidos pagos do banco. A diferença tem nome: [lacuna de reconciliação](/conceitos/reconciliacao-de-conversoes).

> [!atencao] Três frases para guardar
>
> O **sistema da loja confirma** que a venda existe. Os **eventos descrevem** o que aconteceu. As **UTMs e os click IDs conectam** a venda ao anúncio. Quando um número estiver estranho, pergunte qual das três partes falhou.
