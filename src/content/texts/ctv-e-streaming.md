> [!definicao]
>
> **TV conectada** (*connected TV*, ou **CTV**) é a televisão ligada à internet. O anúncio passa **dentro dos aplicativos**: streaming com anúncios, canais gratuitos e o próprio YouTube.

> [!analogia] A visita na sala de jantar
>
> A visita senta à mesa com **a família toda**. A história precisa interessar ao avô e à neta. Ninguém tira um papel do bolso para anotar o telefone dela. Mas, dois dias depois, alguém diz: “como era mesmo o nome daquela moça do café?”. A visita não vendeu nada **no jantar**, e a família não a esqueceu.

```animacao
visita-no-jantar-trafego
```

## As siglas

| Sigla | Quer dizer | Exemplo |
| --- | --- | --- |
| **CTV** | O aparelho | A TV, ou o aparelhinho ligado nela |
| **AVOD** | Vídeo sob demanda **com** anúncio | O plano com anúncios de um streaming |
| **FAST** | Canais gratuitos com anúncio, em grade | Um canal só de novelas antigas |

Um relatório de mercado de 2026, da Comscore, estima **mais de 88 milhões** de brasileiros assistindo a streaming pela TV. A sala voltou a ser disputada.

## O que muda em relação à TV aberta

| | TV aberta | TV conectada |
| --- | --- | --- |
| Compra | Por programa e horário | Por público, região, assunto |
| Todos veem o mesmo | Sim | Cada **casa** vê o seu |
| Entrada | Verba alta | Menor, e ainda não é barata |
| Relatório | Estimativa de audiência | Exibições por aplicativo |

“Por casa” é importante. A TV não sabe se quem está no sofá é o pai ou a filha.

## Como comprar

- Pelo **[Google Ads](/conceitos/youtube-ads)**, escolhendo telas de TV no YouTube. É a porta mais fácil.
- Por uma **[DSP](/conceitos/midia-programatica)**, que alcança vários aplicativos.
- **Direto** com o serviço ou a fabricante da TV, com verba mínima maior.

## Medir sem clique

```js regioes.mjs
const antes = { comAnuncio: 400, semAnuncio: 500 }
const durante = { comAnuncio: 520, semAnuncio: 550 }

const cresceu = (r) => durante[r] / antes[r] - 1
const esperado = antes.comAnuncio * (1 + cresceu('semAnuncio'))
const aMais = durante.comAnuncio - esperado

console.log(`com anúncio: ${(cresceu('comAnuncio') * 100).toFixed(0)}%`)
console.log(`sem anúncio: ${(cresceu('semAnuncio') * 100).toFixed(0)}%`)
console.log(`vendas a mais: ${aMais.toFixed(0)}`)
```

```bash
node regioes.mjs
```

```text
com anúncio: 30%
sem anúncio: 10%
vendas a mais: 80
```

*Números de exemplo.* As cidades com anúncio cresceram 30%. As sem anúncio também cresceram, 10%, porque era dezembro. O efeito do anúncio são as **80 vendas de diferença**, e não as 120. O cuidado de escolher regiões parecidas está em [incrementalidade](/conceitos/incrementalidade).

Ajudam também: um **código QR** grande na tela, um endereço curto falado e as buscas pelo nome da loja.

## A repetição

O mesmo filme quatro vezes no mesmo intervalo irrita qualquer um. Acontece quando você compra em três lugares que **não conversam**. Concentre a compra ou reduza o limite em cada um.

## O vídeo certo

- 15 ou 30 segundos, na horizontal, **com som**.
- Nome da marca falado e escrito.
- Letra que se lê do sofá, a três metros.
- Um convite que se lembra: “procure por Grão Cedo”.

## Quando usar

> [!sim] Marca regional querendo ser conhecida
>
> Uma rede de lojas em duas cidades compra **só aquelas duas**.

> [!nao] Precisa de venda rastreada por clique
>
> O caminho aqui é longo. Comece por busca e redes.

## O erro mais comum

Comprar CTV com o relatório de cliques na mão. Alguém vai apertar o botão do controle sem querer, e a campanha será julgada por **isso**.

> [!atencao] Pergunte o que entrou na conta de “TV”
>
> Alguns pacotes misturam celular e computador e chamam tudo de CTV. Peça o relatório **por aparelho** e por aplicativo antes de assinar.
