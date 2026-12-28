> [!definicao]
>
> **Identificadores próprios** são códigos que **o seu sistema cria** para reconhecer o mesmo visitante, a mesma sessão e o mesmo pedido. Eles ligam a visita anônima de hoje ao cliente de amanhã.

> [!analogia] A carteirinha da biblioteca
>
> Na primeira visita, você lê no salão, e ninguém pergunta seu nome. A bibliotecária marca “mesa 7”. Quando você faz a carteirinha, ela escreve: “**a mesa 7 é a leitora 1.208**”. Agora os livros da manhã entram na ficha certa. Ela não perguntou o seu endereço à biblioteca vizinha: usou só o que aconteceu **ali dentro**.

```animacao
carteirinha-da-biblioteca-trafego
```

## Os códigos e quando nascem

| Código | Nasce quando | Dura |
| --- | --- | --- |
| `anonymousId` | A pessoa chega, com permissão | Meses, num *cookie* seu |
| `sessionId` | Uma visita começa | Até ela terminar |
| `leadId` | Deixa o contato | Sempre |
| `userId` | Cria a conta | Sempre |
| `orderId` | Fecha o pedido | Sempre |

A ligação entre eles se chama **resolução de identidade** (*identity resolution*).

## Um exemplo que roda

```ts identidade.ts
type Toque = { quando: string; origem: string }

const toques = new Map<string, Toque[]>()
const dono = new Map<string, string>()

function visitar(anonymousId: string, toque: Toque) {
  toques.set(anonymousId, [...(toques.get(anonymousId) ?? []), toque])
}
function cadastrar(anonymousId: string, userId: string) {
  dono.set(anonymousId, userId)
}
function historia(userId: string) {
  return [...toques]
    .filter(([anonimo]) => dono.get(anonimo) === userId)
    .flatMap(([, lista]) => lista)
    .sort((a, b) => a.quando.localeCompare(b.quando))
}

visitar('cel-1', { quando: '2026-12-01', origem: 'tiktok' })
visitar('cel-1', { quando: '2026-12-05', origem: 'boletim' })
visitar('pc-9', { quando: '2026-12-08', origem: 'google' })
cadastrar('cel-1', 'cliente-42')
cadastrar('pc-9', 'cliente-42')

const caminho = historia('cliente-42')
console.log(caminho.map((t) => t.origem).join(' → '))
console.log('primeiro:', caminho[0].origem, '| último:', caminho.at(-1)?.origem)
```

```bash
node identidade.ts
```

```text
tiktok → boletim → google
primeiro: tiktok | último: google
```

A pessoa usou o celular e o computador. Os dois só se juntaram porque ela **entrou na conta** nos dois. Sem o login, seriam dois visitantes, e tudo bem.

## Não apague o começo

O erro clássico é ter **uma** coluna `origem` no cadastro e gravar por cima a cada visita. A pessoa descobriu a loja no TikTok, voltou pelo e-mail, e o TikTok sumiu da história.

Guarde pelo menos:

- o **primeiro** contato, que nunca muda;
- o **último** contato antes da compra;
- a lista de visitas, com data, se houver motivo e prazo para mantê-la.

Quem recebe o crédito é outra conversa: [modelos de atribuição](/conceitos/modelos-de-atribuicao).

## Grave a origem no pedido

No momento da compra, **copie** a origem para dentro do pedido. Assim o relatório de vendas por canal sai do seu banco, sem ferramenta nenhuma, e continua certo quando o *cookie* expirar.

## Quando usar

> [!sim] Loja, assinatura e qualquer venda com cadastro
>
> O login é a ligação mais segura e a mais honesta.

> [!nao] Adivinhar quem é a pessoa
>
> Juntar aparelhos por endereço de rede, fonte instalada e tamanho de tela é *fingerprinting*. A pessoa não vê, não autoriza e não consegue apagar.

## O erro mais comum

Achar que código aleatório é anônimo. Se ele permite reconhecer a **mesma pessoa** e está ligado ao cadastro, a [LGPD](/conceitos/lgpd-no-trafego-pago) o trata como dado pessoal. Ele entra no aviso de privacidade e no pedido de exclusão.

> [!atencao] No computador compartilhado
>
> Ao sair da conta, gere um `anonymousId` novo. Sem isso, a visita da irmã entra na ficha do irmão, e a recomendação de presente estraga a surpresa.
