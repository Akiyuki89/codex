> [!definicao]
>
> O **Observatory** é a área do painel que **mede a velocidade** do site. Ele junta dois olhares: um **teste de laboratório**, feito por um navegador automático, e os números das **visitas reais**.

> [!analogia] O teste do carro
>
> Na oficina, o carro anda **em cima de rolos**, sempre igual, e o mecânico compara antes e depois. Na rua, há chuva, subida e buraco. O número da oficina ajuda a **consertar**; o da rua diz se o motorista **ficou satisfeito**.

```animacao
carro-nos-rolos-cloudflare
```

## Os dois olhares

| | Teste sintético | Visitas reais (RUM) |
| --- | --- | --- |
| Quem mede | Um robô com o Google Lighthouse | Um script leve no navegador das pessoas |
| Condições | Sempre as mesmas | Todo tipo de aparelho e rede |
| Serve para | Comparar antes e depois | Saber como está de verdade |
| Precisa de visitas | Não | Sim |
| Mede cliques | Não | Sim |

**RUM** é a sigla de *Real User Monitoring*, medição de usuários reais. Ele não usa cookies. O artigo sobre [Web Analytics](/conceitos/web-analytics-da-cloudflare) mostra os mesmos dados por página e por país.

## As notas

| Sigla | Pergunta que responde | Bom | Ruim |
| --- | --- | --- | --- |
| **LCP** | Quando o conteúdo principal apareceu? | Até 2,5 s | Acima de 4 s |
| **INP** | A página responde quando eu clico? | Até 200 ms | Acima de 500 ms |
| **CLS** | As coisas pulam de lugar? | Até 0,1 | Acima de 0,25 |
| **TTFB** | Quanto demorou o primeiro byte? | Até 0,8 s | Acima de 1,8 s |

As três primeiras são as **Core Web Vitals**, definidas pelo Google. O TTFB não faz parte do trio, mas é onde a Cloudflare mais ajuda.

## Por que não usar a média

Imagine vinte visitas. Quinze foram ótimas e cinco sofreram:

```js notas.mjs
const lcp = [1.1, 1.2, 1.2, 1.3, 1.3, 1.4, 1.4, 1.5, 1.5, 1.6, 1.6, 1.7, 1.8, 1.9, 2.0, 4.6, 5.2, 6.1, 7.4, 9.0];

const media = lcp.reduce((a, b) => a + b) / lcp.length;
const parte = (p) => [...lcp].sort((a, b) => a - b)[Math.ceil(lcp.length * p) - 1];

console.log("média:            ", media.toFixed(2), "s");
console.log("metade espera até:", parte(0.5).toFixed(1), "s");
console.log("75% esperam até:  ", parte(0.75).toFixed(1), "s");
console.log("90% esperam até:  ", parte(0.9).toFixed(1), "s");
```

O resultado:

```text saída
média:             2.74 s
metade espera até: 1.6 s
75% esperam até:   2.0 s
90% esperam até:   6.1 s
```

A média não descreve ninguém: nenhuma visita levou esse tempo. O valor de 75%, chamado **p75**, é o que se usa para dar a nota. Quando ele está bom, vá olhar o de 90%, que mostra quem ficou para trás.

## Rodando um teste

Segundo a documentação, o Observatory está em **beta** em dezembro de 2026. No painel do domínio, abra **Synthetic Monitoring**, digite o endereço da página, escolha **Browser** ou **Network**, a região e a frequência. Há uma região em **São Paulo**; use a que está perto do seu público.

- **Browser test**: abre a página de verdade e dá as notas do Lighthouse.
- **Network test**: mede só a rede e o servidor, sem desenhar nada.

Os planos pagos têm uma cota por mês:

| Plano | Testes avulsos | Testes repetidos |
| --- | --- | --- |
| Pro | 50 | 5, por dia |
| Business | 100 | 10, por dia |
| Enterprise | 150 | 15, por dia |

A tabela oficial não traz números para o Free. Nele, o RUM já vem ligado, sem contar visitantes da União Europeia, do Reino Unido e da Suíça, e pode ser desligado.

Depois do teste aparece a aba **Recommendations**, com sugestões de recursos da própria Cloudflare. Trate como lista de ideias: ligue **uma por vez** e meça.

## Do sintoma ao remédio

```ramos
O que está ruim?
Comece pela nota pior
TTFB alto -> guardar o HTML, camadas de cache ou servidor lento
LCP alto com TTFB bom -> imagem principal pesada ou descoberta tarde
INP alto -> JavaScript demais na página
CLS alto -> imagem sem tamanho definido, anúncio ou fonte que troca
```

**O ciclo de uma melhoria**

```fluxo
Meça e anote três vezes
Mude uma coisa
Meça outra vez, no mesmo teste
Publique
Confira as visitas reais uma semana depois
```

> [!nao] Medir só a página inicial
>
> Ela é a mais cuidada e a menos típica. Teste a página de produto, a de busca e a de pagamento. São elas que as pessoas usam.

> [!atencao] Três medidas, não uma
>
> Dois testes seguidos da mesma página dão números diferentes. Rode três, fique com o do meio e só acredite em mudanças maiores que essa variação.
