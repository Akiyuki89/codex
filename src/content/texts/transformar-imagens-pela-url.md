> [!definicao]
>
> A **transformação pela URL** é um jeito de pedir a foto já ajustada **escrevendo o ajuste no endereço**. Trocou `width=400` por `width=800`, veio uma cópia maior. Não há programa para escrever: o endereço na página já é o pedido.

> [!analogia] O pedido na lanchonete
>
> "Pão francês, **sem cebola, bem passado**, para o hambúrguer da casa." O lanche é o mesmo do cardápio; as observações mudam o jeito como ele chega. No endereço da foto, `width=400,format=auto` são as observações do pedido.

```animacao
observacoes-do-pedido-cloudflare
```

## Como o endereço é montado

```text as três partes
https://loja.exemplo.com.br/cdn-cgi/image/width=400,format=auto/fotos/praia.jpg
└──────── seu site ───────┘└── fixo ────┘└───── ajustes ──────┘└─ a foto ────┘
```

Os ajustes são separados por vírgula, sem espaço. Os mais usados:

| Ajuste | O que faz |
| --- | --- |
| `width=400` | largura em pixels |
| `height=300` | altura em pixels |
| `fit=cover` | preenche a caixa e corta a sobra |
| `fit=scale-down` | só diminui, nunca estica |
| `format=auto` | manda AVIF ou WebP a quem entende |
| `quality=75` | menos bytes, um pouco menos de detalhe |
| `onerror=redirect` | se der erro, manda a foto original |

## Ligar

No painel: **Images**, **Transformations**, escolha o domínio e ligue. Para um Worker, vai na configuração:

```json wrangler.jsonc
{
  "name": "fotos-pela-url",
  "compatibility_date": "2026-12-15",
  "assets": { "directory": "public" },
  "images": { "url_transformations": { "enabled": true } }
}
```

## Ver funcionando

O `wrangler dev` tem uma **versão simplificada** das transformações, boa para conferir os endereços. A mesma foto, pedida de quatro jeitos:

```text simulação local: tamanhos
200  image/png  3876466 bytes  /praia.png
200  image/png  244340 bytes  /cdn-cgi/image/width=400/praia.png
200  image/webp  2058 bytes  /cdn-cgi/image/width=400,format=webp/praia.png
200  image/avif  1483 bytes  /cdn-cgi/image/width=400,format=avif/praia.png
```

Só diminuir já ajudou. Trocar o formato ajudou mais ainda. Agora o `format=auto`, com três navegadores diferentes:

```text simulação local: cada um recebe o que entende
aceita image/avif,image/webp -> veio image/avif
aceita image/webp -> veio image/webp
aceita image/png -> veio image/png
```

## Quando dá errado

```text simulação local: três pedidos com problema
400  width=abc/praia.png
404  width=400/sumiu.png
403  width=400/https://outro.exemplo.com/x.png
```

- **400**: o ajuste está mal escrito.
- **404**: a foto original não existe.
- **403**: a foto é de **outro site**. De fábrica, só valem fotos do mesmo domínio. Outras origens entram numa lista de permitidas.

> [!nao] Não libere qualquer origem
>
> Se a lista aceitar tudo, estranhos usam o seu endereço para transformar as fotos deles, e as transformações saem da **sua** conta. Libere só os endereços que você usa.

## A foto certa para cada tela

O HTML deixa o navegador escolher. Você oferece os tamanhos:

```html trecho da página
<img
  src="/cdn-cgi/image/width=800,format=auto/fotos/praia.jpg"
  srcset="/cdn-cgi/image/width=400,format=auto/fotos/praia.jpg 400w,
          /cdn-cgi/image/width=800,format=auto/fotos/praia.jpg 800w,
          /cdn-cgi/image/width=1600,format=auto/fotos/praia.jpg 1600w"
  sizes="(max-width: 600px) 100vw, 50vw"
  width="800" height="500" alt="Praia ao entardecer">
```

## Poucos tamanhos, de propósito

Cada par "foto e ajuste" conta como **uma transformação diferente** no mês. Três tamanhos para mil fotos dão 3 mil. Se a largura vier da tela de cada um (`width=413`, `width=414`...), a conta explode e o cache quase nunca acerta.

Em dezembro de 2026, `format` e `quality` **não** contavam como ajuste diferente na cobrança. O plano grátis dava 5 mil por mês; depois disso, as novas falhavam com o erro 9422.

> [!atencao] Regra de bolso
>
> Escolha três ou quatro larguras, use `format=auto` sempre e ponha `onerror=redirect` para a foto original salvar o dia.
