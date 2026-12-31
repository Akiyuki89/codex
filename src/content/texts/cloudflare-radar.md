> [!definicao]
>
> O **Cloudflare Radar** é um site público, em `radar.cloudflare.com`, com estatísticas da internet inteira: quanto tráfego há em cada país, que navegadores as pessoas usam, onde a rede caiu, que ataques estão em alta. Vem dos dados que passam pela Cloudflare, somados e sem identificar ninguém.

> [!analogia] O mapa do tempo na televisão
>
> O mapa não diz se chove **na sua rua**. Diz que há uma frente fria chegando ao estado. Com isso, você decide levar guarda-chuva. O Radar é a previsão do tempo da internet: ajuda na decisão e não substitui olhar pela janela.

```animacao
mapa-do-tempo-cloudflare
```

## Três usos no dia a dia

**1. "Caiu só para mim?"** Clientes de uma operadora reclamam, e o seu servidor está ótimo. No Radar, procure a operadora e o país. Se o tráfego dela despencou, o problema está lá. A central de quedas (Outage Center) mostra lugar, começo, fim e a causa conhecida.

**2. "Posso usar isto no site?"** Quer saber quanta gente no Brasil usa celular, IPv6 ou um navegador antigo? O Radar tem o corte por país. É melhor que a média mundial.

**3. "Este link é seguro?"** O **URL Scanner** abre a página num navegador da Cloudflare e entrega um relatório: para onde ela redireciona, o que carrega, uma foto da tela.

> [!nao] O relatório é público
>
> De fábrica, a análise do URL Scanner fica **visível para todos**. Nunca envie um endereço com token, convite ou dado de cliente: `?token=...` ficaria exposto numa página pública.

## Como ler sem se enganar

- São **proporções** e variações. "O tráfego subiu 20%" não diz quantas pessoas.
- Os dados saem da rede **da Cloudflare**. É uma amostra enorme, e ainda assim uma amostra.
- Compare um lugar **com ele mesmo** em outra hora. Comparar dois países mistura fusos, feriados e costumes.

Veja por que a hora importa. Dois países de mentira, com o mesmo costume e fusos diferentes:

```js fusos.mjs
// parte do tráfego do dia em cada hora local, de 0h a 23h
const costume = [2, 1, 1, 1, 1, 2, 3, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5, 6, 6, 7, 7, 6, 5, 3];
const local = (utc, fuso) => (utc + fuso + 24) % 24;

for (const utc of [3, 12, 23]) {
  const a = costume[local(utc, -3)], b = costume[local(utc, 1)];
  console.log(`${String(utc).padStart(2, "0")}h UTC | país A ${a}% | país B ${b}%`);
}
```

```text mesmo costume, números diferentes
03h UTC | país A 2% | país B 1%
12h UTC | país A 5% | país B 5%
23h UTC | país A 7% | país B 2%
```

Quem olhasse só as 3h ou as 23h concluiria que um país "usa mais internet". É só madrugada em um deles.

## A API

Os mesmos dados saem por uma API gratuita. Você precisa de um token com permissão de leitura do **Radar**:

```bash
curl "https://api.cloudflare.com/client/v4/radar/http/summary/device_type?dateRange=7d&location=BR" \
  -H "Authorization: Bearer $CF_TOKEN"
```

A resposta tem esta forma, copiada da documentação (os números são do exemplo deles, de 2022):

```json exemplo da documentação
{
  "success": true,
  "result": {
    "summary_0": { "desktop": "58.223483", "mobile": "41.725833", "other": "0.050684" }
  }
}
```

Os números vêm como **texto**. Converta antes de somar.

A licença é **CC BY-NC 4.0**: pode usar citando a fonte, sem fim comercial. Para um produto pago, leia os termos antes.

## Transformar em aviso

Dá para receber um aviso quando houver queda ou mudança estranha num país ou operadora que importa para você. Loja que vende só no Brasil tem motivo para saber que uma operadora grande saiu do ar: explica as vendas do dia.

> [!atencao] Olhe para cima antes de mexer
>
> Servidor bem, clientes mal? Confira o Radar e a [página de status](/conceitos/site-caiu-na-cloudflare) antes de alterar qualquer coisa.
