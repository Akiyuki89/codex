> [!definicao]
>
> Evitar bloqueio é **deixar claro quem você é, o que vende e que o anúncio diz a verdade**. Não há truque: é organização **antes** da primeira campanha.

> [!analogia] O novato na academia
>
> No primeiro dia, ele quer levantar cem quilos, para impressionar. O professor manda começar com a barra vazia, corrigir a postura e voltar na quarta-feira. Não é castigo. O corpo precisa de **histórico**. Quem pula essa parte não fica forte mais cedo. Fica **em casa, com gelo no ombro**.

```animacao
novato-na-academia-trafego
```

## Antes de criar a conta

- [ ] Domínio da empresa, com e-mail nele.
- [ ] Rodapé com razão social, CNPJ, endereço e contato que responde.
- [ ] Páginas de privacidade, troca, entrega e termos.
- [ ] Preço e frete visíveis antes do pagamento.
- [ ] O **mesmo nome** no site, na página social, no cartão e no cadastro.
- [ ] Duas etapas ligadas em tudo.

O nome diferente é o que mais trava. O site diz “Grão Cedo”, a cobrança é “JRS Comércio” e o cartão é de uma pessoa física. Tudo pode ser legítimo, e ninguém de fora consegue saber. Escreva a relação no rodapé: “Grão Cedo é uma marca de JRS Comércio Ltda.”.

## Verificação do anunciante

As plataformas pedem documentos para confirmar **quem paga e quem se beneficia**. Finanças, saúde, política e outras áreas têm verificações próprias. No Brasil, por exemplo, o Google exige comprovação para anunciar serviços financeiros.

Faça **antes** de precisar. Durante um bloqueio, a verificação vira mais uma etapa entre você e o recurso.

## As primeiras semanas

| Semana | Faça | Por quê |
| --- | --- | --- |
| 1 | Uma campanha, produto comum, verba baixa | Os sistemas conhecem a empresa |
| 2 | Corrija o que foi reprovado, sem reenviar igual | Mostra que você lê |
| 3 e 4 | Aumente por etapas | Evita saltos que parecem fraude |
| Depois | Categorias restritas, com licença na mão | Já há histórico bom |

Isso é o sentido honesto de **aquecer a conta**. Comprar curtidas e simular movimento é atividade falsa, e também é infração.

## Confira as páginas todo dia

Anúncio aprovado cai quando a **página muda**. Um programa pequeno compara o que foi anunciado com o que está publicado:

```js paginas.mjs
import { createServer } from 'node:http'

const paginas = {
  '/coador': '<h1>Coador de pano</h1><p>R$ 39,90</p><a href="/privacidade">Privacidade</a><footer>CNPJ 00.000.000/0001-00</footer>',
  '/kit': '<h1>Kit coador e café</h1><p>R$ 119,90</p><footer>CNPJ 00.000.000/0001-00</footer>',
}
const servidor = createServer((req, res) => {
  const corpo = paginas[req.url]
  res.writeHead(corpo ? 200 : 404, { 'content-type': 'text/html; charset=utf-8' }).end(corpo ?? 'não achei')
})

const anuncios = [
  { nome: 'coador', url: '/coador', preco: 'R$ 39,90' },
  { nome: 'kit', url: '/kit', preco: 'R$ 99,90' },
  { nome: 'natal', url: '/natal', preco: 'R$ 59,90' },
]

servidor.listen(0, '127.0.0.1', async () => {
  const base = `http://127.0.0.1:${servidor.address().port}`
  for (const { nome, url, preco } of anuncios) {
    const resposta = await fetch(base + url)
    const html = await resposta.text()
    const faltas = resposta.ok
      ? [!html.includes(preco) && 'preço diferente', !html.includes('/privacidade') && 'sem privacidade', !html.includes('CNPJ') && 'sem CNPJ'].filter(Boolean)
      : [`página com erro ${resposta.status}`]
    console.log(nome.padEnd(7), faltas.join(', ') || 'certo')
  }
  servidor.close()
})
```

```bash
node paginas.mjs
```

```text
coador  certo
kit     preço diferente, sem privacidade
natal   página com erro 404
```

O kit subiu de preço e ninguém mudou o anúncio. A página do Natal saiu do ar. Os dois problemas são inocentes, e os dois **reprovam**.

## Hábitos que protegem

> [!sim] Mudou o site, revise os anúncios no mesmo dia
>
> Preço, estoque, link e promessa.

> [!sim] Pague em dia, com um cartão reserva da empresa
>
> Cobrança recusada é um dos motivos de pausa.

> [!nao] Muitas mudanças bruscas de uma vez
>
> Cartão novo, administrador novo e verba dez vezes maior, na mesma tarde, parecem invasão.

> [!nao] Conta “pronta” comprada de alguém
>
> O histórico é de outra pessoa, e a punição será sua.

## O erro mais comum

Criar **outra conta** no primeiro problema. Uma reprovação se corrige em uma hora. Uma segunda conta para fugir dela é [infração grave](/conceitos/contingencia-castle).

> [!atencao] Atenda bem
>
> Contestação no cartão, reclamação e denúncia contam contra a conta. Prazo claro, resposta rápida e devolução sem briga protegem mais do que qualquer configuração.
