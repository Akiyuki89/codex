> [!definicao]
>
> O **criativo** é o anúncio que a pessoa **vê**: imagem ou vídeo, texto e botão. Em público amplo, ele é a sua **maior alavanca**, porque é ele que chama as pessoas certas.

> [!analogia] O cartaz do gato perdido
>
> O bom tem uma **foto grande** do gato, “PERDIDO”, o nome da rua e um telefone com letra enorme. Você entende andando, sem parar. O ruim conta a história do bicho em doze linhas, com foto escura e o telefone no rodapé. **Amor não falta.** Falta alguém passar de ônibus e conseguir ler.

```animacao
cartaz-do-gato-trafego
```

## As quatro partes

| Parte | Trabalho | Exemplo |
| --- | --- | --- |
| **Gancho** (*hook*) | Fazer parar | “Seu café amarga? Talvez seja a moagem.” |
| **Promessa** | Dizer o ganho | “Moa na hora, em 30 segundos.” |
| **Prova** | Dar motivo para crer | O vídeo do moedor funcionando |
| **Pedido** (*CTA*) | Dizer o próximo passo | “Ver o moedor” |

O pedido precisa bater com a etapa. “Compre agora” para quem nunca ouviu falar de você é [pedido de casamento no primeiro café](/conceitos/segmentacao-por-comportamento-e-jornada).

## Escrever com a boca do cliente

As melhores frases já existem: nas avaliações, nas dúvidas do atendimento, nos comentários. A loja escreveu “moagem de precisão micrométrica”. A cliente escreveu “**parei de fazer café aguado**”. Use a segunda, se o produto entregar.

## Teste ideias, e não cores

Três anúncios com fundo azul, verde e bege são **um** anúncio. Três ideias diferentes ensinam alguma coisa:

- **Dor:** “café amargo toda manhã?”
- **Economia:** “um mês de cafeteria paga o moedor”, com a conta à vista.
- **Ritual:** o som do grão, sem uma palavra.

Quando uma ideia vence, aí sim varie os detalhes dela. Como comparar sem se enganar está em [teste A/B](/conceitos/teste-a-b-de-anuncios).

## Anúncio responsivo na busca

No Google, você entrega **até 15 títulos de 30 letras e 4 descrições de 90**, e o sistema combina. Qualquer título pode cair ao lado de qualquer outro. Um programa confere antes:

```js titulos.mjs
const titulos = [
  'Moedor manual de café',
  'Moa na hora, em 30 segundos',
  'Moedor manual para café',
  'Troca grátis em até 30 dias corridos',
  'Entrega em todo o Brasil',
]
const palavras = (t) => new Set(t.toLowerCase().match(/[\p{L}\d]{3,}/gu))
const parecidos = (a, b) => palavras(a).intersection(palavras(b)).size / palavras(a).union(palavras(b)).size

titulos.forEach((t, i) => {
  const avisos = []
  if ([...t].length > 30) avisos.push(`${[...t].length} letras, máximo 30`)
  const igual = titulos.slice(0, i).find((outro) => parecidos(t, outro) >= 0.6)
  if (igual) avisos.push(`quase igual a "${igual}"`)
  console.log(avisos.length ? 'mudar' : 'certo', '|', t, avisos.length ? `| ${avisos.join('; ')}` : '')
})
```

```bash
node titulos.mjs
```

```text
certo | Moedor manual de café 
certo | Moa na hora, em 30 segundos 
mudar | Moedor manual para café | quase igual a "Moedor manual de café"
mudar | Troca grátis em até 30 dias corridos | 36 letras, máximo 30
certo | Entrega em todo o Brasil
```

Fixar um título numa posição é possível e reduz as combinações. Guarde para quando for **obrigatório**, como um aviso legal. A nota de “qualidade do anúncio” mede variedade, e não lucro.

## Quando o criativo cansa

O [cansaço](/conceitos/social-ads) chega em semanas: a frequência sobe e o CTR cai, sem nada ter mudado na página.

Mantenha uma **fila**: um no ar, um em teste, um em produção. E guarde os que cansaram. Muitos voltam a funcionar meses depois.

## Feito com inteligência artificial

Serve para rascunhos, cortes e versões de tamanho. Confira tudo: mãos, rótulos e, principalmente, **o que o produto faz**. Se a imagem mostra espuma que o moedor não produz, é [propaganda enganosa](/conceitos/compliance-publicitario), feita por pessoa ou por máquina. Várias plataformas pedem que conteúdo realista gerado seja identificado.

## O erro mais comum

Julgar pelo **CTR** sozinho. Uma imagem chocante ganha todos os cliques e nenhum pedido. O criativo bom atrai quem compra e **afasta** quem não vai comprar.

> [!atencao] O teste do ônibus
>
> Mostre o anúncio a alguém por dois segundos e esconda. Pergunte: o que vendem, e para quem? Se a pessoa errar, corte metade do texto e repita.
