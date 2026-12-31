> [!definicao]
>
> O **R2** guarda **arquivos**: fotos, PDFs, vídeos, backups. Eles ficam num **bucket** (balde), cada um com o seu nome. O que o torna conhecido é a conta: mandar o arquivo para quem pediu, o chamado **egress**, **não é cobrado**.

> [!analogia] O galpão sem pedágio na saída
>
> Você aluga um espaço e guarda caixas. No galpão comum, a cancela da saída cobra por quilo. Quanto mais clientes buscam, maior a conta. Neste galpão **a cancela fica aberta**: paga-se o espaço e o trabalho de quem põe e tira a caixa da prateleira.

```animacao
galpao-sem-pedagio-cloudflare
```

## O que é um objeto

| Parte | Exemplo |
| --- | --- |
| Chave, que é o nome | `fotos/2026/praia.jpg` |
| Conteúdo | Os bytes da imagem |
| Tipo | `image/jpeg` |
| Etiquetas suas | `enviado-por: ana` |

Não existem pastas de verdade. `fotos/2026/` é **parte do nome**, e o painel desenha como pasta para facilitar a vista.

## Três portas de entrada

| Porta | Quem usa |
| --- | --- |
| Binding no [Worker](/conceitos/enviar-e-baixar-no-r2) | O seu código |
| API compatível com o S3 | Programas que já falam com a [Amazon S3](/conceitos/amazon-s3) |
| Painel e Wrangler | Você, à mão |

A segunda explica por que tanta ferramenta funciona sem mudança: trocam-se o endereço e as chaves de acesso.

## Criar e mandar um arquivo

```bash
npx wrangler r2 bucket create fotos-da-loja
npx wrangler r2 object put fotos-da-loja/logo.png --file=logo.png --content-type=image/png --remote
```

Sem `--remote`, o segundo comando grava no **R2 do seu computador**. Dá para ver isso acontecer:

```text enviar e buscar de volta, no R2 local
Upload complete.
arquivo de teste
```

## Preço

De **dezembro de 2026**. O espaço está mudando de valor: era US$ 0,015 por GB e passa a **US$ 0,0185** em 1º de janeiro de 2027 para assinaturas novas, e em 15 de março de 2027 para as antigas.

| | Grátis por mês | Depois |
| --- | --- | --- |
| Espaço | 10 GB | US$ 0,0185 por GB |
| Operações que escrevem ou listam (classe A) | 1 milhão | US$ 4,50 por milhão |
| Operações que leem (classe B) | 10 milhões | US$ 0,36 por milhão |
| Saída para a internet | **Sem limite** | US$ 0 |

Um site com 100 GB de fotos e 2 TB baixados por mês, em 5 milhões de pedidos:

```js conta.mjs
const gb = 100, leituras = 5e6, escritas = 20e3, saidaGB = 2000;
const passa = (uso, livre) => Math.max(0, uso - livre);
const espaco = passa(gb, 10) * 0.0185;
const operacoes = Math.ceil(passa(leituras, 10e6) / 1e6) * 0.36 + Math.ceil(passa(escritas, 1e6) / 1e6) * 4.5;
console.log("espaço:    US$", espaco.toFixed(2));
console.log("operações: US$", operacoes.toFixed(2));
console.log("saída de", saidaGB, "GB: US$ 0.00");
```

```text a conta do mês
espaço:    US$ 1.66
operações: US$ 0.00
saída de 2000 GB: US$ 0.00
```

## Garantias e limites

- Depois de gravar, **todos veem na hora**, em qualquer lugar.
- Um arquivo pode ter até 5 TiB. Num envio só, até 5 GiB; acima disso, [em partes](/conceitos/envio-em-partes-no-r2).
- Não há limite de espaço nem de quantidade de arquivos por balde.
- No mesmo nome, uma gravação por segundo.

```ramos
R2 é o lugar?
Pense no que você vai fazer com o dado
Vou entregar o arquivo inteiro -> sim
Vou procurar dentro dele, com filtros -> não: D1
Vou mudar um campinho dele a toda hora -> não: KV ou D1
```

> [!nao] Sem taxa não quer dizer sem conta
>
> A saída é livre, e **cada pedido conta** como operação. Uma página com 200 miniaturas faz 200 leituras. Com um [domínio próprio e cache](/conceitos/arquivos-publicos-no-r2) na frente, a maioria delas nem chega ao R2.

> [!atencao] Escolha a região com calma
>
> O balde mora numa região do mundo, escolhida na criação por uma dica de local. Mudar depois significa **criar outro e copiar tudo**. Se a lei exige os dados na União Europeia, isso também se decide na criação, com a opção de jurisdição.
