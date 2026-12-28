> [!definicao]
>
> **Anúncio de busca** (*search ads*) aparece quando alguém **digita uma pesquisa**. Você escolhe os assuntos, e o buscador mostra o anúncio a quem está **procurando agora**.

> [!analogia] O chaveiro às onze da noite
>
> Você ficou trancado do lado de fora. Não quer ver um vídeo bonito sobre chaves: quer um **telefone, agora, perto daqui**. O chaveiro que atende na primeira busca ganha o serviço, mesmo sendo o mais caro. E ele não convence ninguém que está dentro de casa a trocar a fechadura.

```animacao
chaveiro-de-plantao-trafego
```

## Ler a intenção

A mesma pessoa busca coisas diferentes conforme o momento:

| Busca | Intenção | Resposta boa |
| --- | --- | --- |
| “como coar café” | Aprender | Um guia, quase nunca anúncio |
| “melhor coador de café” | Comparar | Página com comparação honesta |
| “comprar café em grãos 1 kg” | **Comprar** | O produto, com preço e frete |
| “cafeteria perto de mim” | Ir até lá | Endereço, mapa, horário |
| “grão cedo” | Achar **você** | Sua página inicial |

Comece pelas de comprar. Elas são poucas, disputadas e vendem.

## Marca e genérico: nunca juntos

Quem digita **o nome da sua loja** já decidiu. Essa campanha tem custo baixo e retorno enorme, e quase nenhum mérito. Misturada às outras, ela **esconde** as que dão prejuízo:

```js marca.mjs
const marca = { verba: 500, receita: 10_000 }
const generico = { verba: 4_500, receita: 6_750 }
const roas = ({ verba, receita }) => (receita / verba).toFixed(2)

const junto = { verba: marca.verba + generico.verba, receita: marca.receita + generico.receita }
console.log('tudo junto', roas(junto))
console.log('só marca  ', roas(marca))
console.log('só genérico', roas(generico))
```

```bash
node marca.mjs
```

```text
tudo junto 3.35
só marca   20.00
só genérico 1.50
```

Com margem de 60%, o ROAS para empatar é 1,67. O total de 3,35 parece ótimo. A parte que traz **gente nova** está no prejuízo, e ninguém veria.

## Uma estrutura para começar

| Campanha | Para quê |
| --- | --- |
| Marca | Proteger o seu nome, com verba pequena |
| Genérico, pronto para comprar | Onde vai a maior parte da verba |
| Genérico, comparando | Depois que a anterior estiver lucrando |
| Concorrentes | Só se a sua página comparar com honestidade |

Usar o nome do concorrente no texto do anúncio pode violar regra e marca registrada.

## O que medir

- **Custo por venda** e margem, separados por campanha.
- **Parcela de impressões** (*impression share*): de todas as vezes em que você podia aparecer, em quantas apareceu.
- O **motivo** da parcela perdida: faltou **orçamento** ou faltou **classificação**. O primeiro se resolve com verba. O segundo, com anúncio e página melhores.
- As **buscas reais** que ativaram o anúncio, em [palavras-chave e negativas](/conceitos/palavras-chave-e-negativas).

## Quando usar

> [!sim] Produto que as pessoas já conhecem e procuram
>
> Conserto, curso, remédio para a dor de hoje, peça de reposição.

> [!nao] Invenção que ninguém sabe que existe
>
> Não há busca para capturar. Apresente primeiro nas [redes sociais](/conceitos/social-ads) ou em [vídeo](/conceitos/anuncios-em-video).

## O erro mais comum

Mandar toda busca para a **página inicial**. Quem procurou “coador de pano” e caiu numa vitrine genérica vai voltar e clicar no próximo. O clique já foi pago.

> [!atencao] A busca tem teto
>
> Só existe um tanto de gente procurando por mês. Quando a parcela de impressões passa de uns 80% e o custo começa a subir, mais verba compra **o mesmo público mais caro**. É hora de criar demanda em outro canal.
