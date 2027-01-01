> [!definicao]
>
> O painel **Network** lista **cada pedido** que a página fez: o endereço, o status, o que foi e o que voltou, e quanto demorou.

> [!analogia] O livro da portaria
>
> O porteiro anota **quem entrou, a que horas, com que pacote** e quanto tempo esperou. Se a entrega sumiu, o livro responde: nem chegou? Chegou e foi recusada? Chegou vazia?

```animacao
livro-da-portaria-js
```

## Perguntas que ele responde

| Dúvida | Onde olhar |
| --- | --- |
| O pedido saiu? | Está na lista? Se não, o defeito é **antes** do `fetch` |
| O que eu mandei? | *Payload* e *Headers* |
| O que voltou? | *Response* e *Preview* |
| Quem disparou? | Coluna *Initiator*: clique e vá à linha |
| Por que demorou? | *Timing*: esperando o servidor ou baixando? |
| Veio do cache? | Coluna *Size* |

## Ler as barras

A coluna *Waterfall* desenha o tempo. Uma **escadinha**, em que cada barra começa quando a anterior termina, mostra pedidos em sequência que talvez pudessem ir juntos.

O próprio JavaScript vê esses dados:

```html tempos.html
<script type="module">
  await (await fetch('/api/rapido')).text()
  await (await fetch('/api/lento')).text()

  for (const e of performance.getEntriesByType('resource')) {
    const espera = e.responseStart - e.requestStart
    console.log(new URL(e.name).pathname, e.responseStatus, espera > 80 ? 'o servidor demorou' : 'rápido')
  }
</script>
```

```text saída
/api/rapido 200 rápido
/api/lento 200 o servidor demorou
```

## Botões que valem ouro

| Opção | Efeito |
| --- | --- |
| *Preserve log* | Não apaga a lista ao trocar de página |
| *Disable cache* | Como a primeira visita de alguém |
| *Throttling* → *3G* | A rede de quem está no ônibus |
| *Offline* | Sem internet nenhuma |
| Botão direito → *Copy as cURL* | O mesmo pedido, pronto para o terminal |
| Botão direito → *Block request URL* | E se aquele script não carregar? |

> [!atencao] O cURL copiado leva os seus cookies
>
> Ele tem a sua sessão dentro. Colar em um chat ou em um chamado é **entregar a sua conta**. Apague os cabeçalhos `cookie` e `authorization` antes. O mesmo vale para o arquivo HAR exportado.
