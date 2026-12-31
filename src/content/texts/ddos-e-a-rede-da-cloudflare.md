> [!definicao]
>
> Um **DDoS** (*negação de serviço distribuída*) é uma enxurrada de pedidos falsos, vindos de **muitas máquinas ao mesmo tempo**, para que o site não consiga atender ninguém. A Cloudflare absorve essa enxurrada na borda, em **todos os planos**, sem cobrar pelo volume (dezembro de 2026).

> [!analogia] O trote na pizzaria
>
> Mil pessoas ligam **ao mesmo tempo** para uma pizzaria com um telefone só. Ninguém pede nada, mas quem quer pizza não consegue linha. Agora imagine **centenas de telefonistas** pelo país, treinadas para desligar o trote no primeiro segundo. Só o pedido verdadeiro chega à cozinha.

```animacao
trote-na-pizzaria-cloudflare
```

## Três jeitos de afogar um site

| Tipo | O que enche | Camada |
| --- | --- | --- |
| Volume | O **cano** da internet | 3 e 4 (rede) |
| Conexões | A **memória** do servidor, com conversas que nunca terminam | 4 (transporte) |
| Pedidos HTTP | O **programa** e o banco de dados | 7 (aplicação) |

O último é traiçoeiro: poucos pedidos bem escolhidos, como uma busca pesada, já derrubam um servidor pequeno.

O artigo [DoS e DDoS](/conceitos/dos-e-ddos) explica o assunto por fora da Cloudflare, e [botnets](/conceitos/botnets) mostra de onde vêm tantas máquinas.

## Por que a rede aguenta

**Primeiro: divisão.** O mesmo IP é anunciado em centenas de cidades (é o *anycast*). Cada máquina atacante cai na cidade mais próxima dela. O ataque chega **picado**.

```js dividir.mjs
const ataque = 900_000;          // pedidos por segundo
const servidor = 500;            // o que uma máquina pequena aguenta
const cidades = 300;

console.log("sozinho:  ", (ataque / servidor).toFixed(0), "vezes acima do que aguenta");
console.log("dividido: ", ataque / cidades, "pedidos por segundo em cada cidade");

const barrado = 0.9995;
console.log("chega à origem:", Math.round(ataque * (1 - barrado)), "por segundo");
```

O resultado:

```text saída
sozinho:   1800 vezes acima do que aguenta
dividido:  3000 pedidos por segundo em cada cidade
chega à origem: 450 por segundo
```

Os números são de exemplo. A conta mostra a ideia: o que é impossível para um vira rotina para trezentos.

**Segundo: descarte cedo.** Sistemas automáticos comparam o tráfego com padrões de ataque conhecidos. Quando reconhecem um, criam uma regra **temporária** na hora e jogam fora o que combina, antes de gastar com ele.

**Terceiro: cache.** Página guardada na borda é respondida ali mesmo. O seu servidor nem sabe que pediram.

## O que é automático e o que é com você

```ramos
Quem cuida de quê?
Separe por camada
Volume e conexões -> automático, sempre ligado
Pedidos HTTP com padrão conhecido -> automático, sempre ligado
Pedidos HTTP parecidos com gente -> limite de pedidos, desafio e cache, escolhidos por você
Tráfego direto no IP do servidor -> ninguém cuida; esconda o IP
```

A última linha derruba muita gente. Se o atacante sabe o IP da sua máquina, ele **nem passa** pela Cloudflare. Leia [esconder o IP da origem](/conceitos/esconder-o-ip-da-origem).

## Preparando antes

- Registros do site com **nuvem laranja**.
- IP da origem trocado depois da mudança para a Cloudflare e fechado para o resto do mundo.
- [HTML em cache](/conceitos/guardar-html-no-cache) nas páginas públicas.
- [Limite de pedidos](/conceitos/limite-de-pedidos-na-cloudflare) nas rotas caras: busca, login, relatório.
- Alguém da equipe sabendo onde fica o [modo sob ataque](/conceitos/modo-sob-ataque).

> [!nao] Ataque ou sucesso?
>
> Uma promoção que viralizou também parece DDoS. A diferença aparece nas páginas pedidas: gente de verdade carrega imagens, navega e compra. Se for sucesso, a [sala de espera](/conceitos/sala-de-espera) resolve melhor que bloqueio.

> [!atencao] Nem tudo na sua máquina é site
>
> A proteção gratuita vale para o tráfego web que passa pelo proxy. Servidor de jogo, e-mail e SSH expostos em outra porta não estão cobertos. Para eles existem o [Tunnel](/conceitos/cloudflare-tunnel) e o [Spectrum](/conceitos/spectrum-da-cloudflare).
