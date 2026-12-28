> [!definicao]
>
> O **pixel** é um **código que roda na página** e avisa a plataforma de anúncios. No **envio pelo servidor** (*server-side*), quem avisa é **o seu sistema**, depois de confirmar o fato.

> [!analogia] O vizinho e o cartório
>
> “Acho que venderam a casa ao lado”, conta o vizinho: ele viu a placa sair e o caminhão chegar. O **cartório** não viu caminhão nenhum, mas tem a escritura assinada. O vizinho é rápido e cheio de detalhe, e às vezes está viajando. O cartório é lento e **não erra a venda**.

```animacao
vizinho-e-cartorio-trafego
```

## O que cada um enxerga

| | Navegador | Servidor |
| --- | --- | --- |
| Viu produto, rolou a página | Sim | Só se você contar |
| Pagamento aprovado depois de horas | Não | Sim |
| Reembolso | Não | Sim |
| *Cookies* e click ID | Lê na hora | Precisa receber e guardar |
| Bloqueador de anúncio | Pode impedir | Não atinge a chamada do servidor |
| Aba fechada cedo | Perde o evento | Não afeta |
| Esforço | Colar um código | Programar, monitorar, manter |

## Quando cada um basta

```ramos
Preciso do servidor?
Onde a venda é confirmada?
Na própria página, na hora: comece pelo navegador
Depois, por Pix, boleto ou análise: use o servidor
Fora do site, por telefone ou contrato: use o servidor
Volume alto, com lances automáticos: use os dois
```

Um blog que quer saber quais textos são lidos não precisa de servidor. Uma loja com muito boleto perde metade da verdade sem ele.

## Os dois juntos

A combinação mais usada envia a mesma compra **duas vezes de propósito**: o navegador traz o contexto, e o servidor garante a entrega. Para não contar duas vendas, os dois mandam **o mesmo código de evento**:

```js dois-lados.mjs
const pedido = { numero: 'P-1001', valor: 200 }
const codigo = `purchase:${pedido.numero}`

const doNavegador = { origem: 'pixel', event_name: 'Purchase', event_id: codigo, value: pedido.valor }
const doServidor = { origem: 'servidor', event_name: 'Purchase', event_id: codigo, value: pedido.valor }

const contados = new Map()
for (const evento of [doNavegador, doServidor]) {
  const chave = `${evento.event_name}|${evento.event_id}`
  if (contados.has(chave)) console.log(`${evento.origem}: já contado`)
  else {
    contados.set(chave, evento)
    console.log(`${evento.origem}: nova venda`)
  }
}
console.log('vendas:', contados.size)
```

```bash
node dois-lados.mjs
```

```text
pixel: nova venda
servidor: já contado
vendas: 1
```

A regra completa, com prazos, está em [deduplicação](/conceitos/deduplicacao-de-conversoes).

## O que o servidor não resolve

**Permissão.** O servidor consegue enviar o dado de quem recusou. Isso não o torna permitido. A escolha da pessoa precisa **viajar junto** do evento e ser respeitada na saída.

**Origem perdida.** Se a UTM e o click ID não foram guardados na chegada, o servidor confirma uma venda **de lugar nenhum**.

**Bagunça.** Evento mal formado chega mal formado, só que com mais garantia.

## Duas formas de montar

> [!sim] Direto do seu back-end
>
> Você controla o formato, a fila e o registro. Pede código e manutenção.

> [!sim] Contêiner de servidor
>
> O GTM de servidor recebe do navegador e distribui. Pede uma máquina ligada e alguém que cuide dela.

## O erro mais comum

Ligar os dois lados sem código em comum. No dia seguinte, as vendas do painel dobram, o custo por venda cai pela metade, e alguém aumenta a verba. O banco de dados continua com os mesmos pedidos.

> [!atencao] Comece pelo pedido
>
> Antes de falar em servidor, responda: o número do pedido, a origem e a permissão estão **gravados juntos** no banco? Se estão, o envio é uma tarefa de dias. Se não estão, nenhuma ferramenta resolve.
