> [!definicao]
>
> O **Web Analytics** conta **visitas** e mede a **velocidade** com um script leve, **sem cookies** e sem montar perfil de ninguém. É grátis em todos os planos.

> [!analogia] O contador da porta do museu
>
> Na entrada há uma **catraca** que conta quem passa. Ela sabe quantos entraram, a que horas e por qual porta. Não sabe o nome de ninguém, e **não segue** o visitante pela cidade depois.

```animacao
catraca-do-museu-cloudflare
```

## Visita ou página vista?

São dois números, e a diferença confunde muita gente:

- **Página vista**: uma página aberta.
- **Visita**: uma página aberta por quem veio **de fora**, de outro site ou digitando o endereço.

Quem chega pelo Google e lê quatro páginas é **uma** visita e **quatro** páginas vistas. A Cloudflare descobre isso comparando o endereço de origem com o do site, sem marcar a pessoa. Assim:

```js contar.mjs
const site = "exemplo.com.br";
const abertas = [
  { pagina: "/bolo",     veioDe: "https://www.google.com/" },
  { pagina: "/recheios", veioDe: "https://exemplo.com.br/bolo" },
  { pagina: "/contato",  veioDe: "https://exemplo.com.br/recheios" },
  { pagina: "/bolo",     veioDe: "" },
  { pagina: "/bolo",     veioDe: "https://www.instagram.com/" },
];

const deFora = (a) => !a.veioDe || new URL(a.veioDe).host !== site;
console.log("páginas vistas:", abertas.length);
console.log("visitas:       ", abertas.filter(deFora).length);
```

O resultado:

```text saída
páginas vistas: 5
visitas:        3
```

A mesma pessoa que volta à tarde conta de novo. Sem cookie, não existe "usuário único", e esse é o preço da privacidade.

## O que ele mostra

- Páginas mais abertas, países, navegadores, aparelhos e sites que mandaram gente.
- **Core Web Vitals** das visitas reais: LCP, INP e CLS, com o elemento da página que causou o problema.
- O LCP dividido em quatro partes, da espera pelo servidor ao desenho na tela. Isso aponta **onde** melhorar.

As notas estão explicadas no [Observatory](/conceitos/observatory-da-cloudflare).

## Ligando

**Site na nuvem laranja.** Abra **Web Analytics > Add a site**, escolha o domínio e pronto: a borda põe o script nas páginas. Há a opção de deixar de fora visitantes da União Europeia.

**Site em outro lugar.** Funciona também, em até **10 sites** por conta. Escreva o nome do site, copie o trecho e cole antes do `</body>`:

```html rodape.html
<script defer src="https://static.cloudflareinsights.com/beacon.min.js"
        data-cf-beacon='{"token": "SEU_CODIGO"}'></script>
```

Use o que o painel gerar para você; o de cima é só um modelo.

```ramos
Liguei e não aparece nada
O que conferir?
Faz menos de alguns minutos -> espere
A página manda Cache-Control com no-transform -> a borda não pode pôr o script
Existe uma CSP -> libere os endereços cloudflareinsights
O nome cadastrado é diferente do nome do site -> corrija
Você usa bloqueador de anúncios -> ele barra o script; teste sem ele
```

## Por que o número não bate com o do servidor

| Fonte | Conta | Deixa de fora |
| --- | --- | --- |
| Web Analytics | Navegadores que rodaram o script | Bloqueadores e a maioria dos robôs |
| [Analytics do domínio](/conceitos/analytics-do-site-na-cloudflare) | Todo pedido que passou na borda | Nada, inclusive robôs |
| Google Analytics | Quem aceitou e não bloqueia | Quem recusou |

Os três estão certos sobre coisas diferentes. Escolha **um** para acompanhar ao longo do tempo e não misture.

## Web Analytics ou Google Analytics?

| Preciso saber | Web Analytics | Google Analytics |
| --- | --- | --- |
| Quais páginas são lidas | Sim | Sim |
| Se o site está rápido para as pessoas | Sim | Pouco |
| Se quem viu o anúncio comprou | Não | Sim |
| Caminho da pessoa até a compra | Não | Sim |
| Medir sem cookie | Sim | Não do mesmo jeito |

Para blog, portfólio e site institucional, o primeiro costuma bastar.

> [!nao] "Sem cookies" não dispensa a política de privacidade
>
> A Cloudflare afirma que não coleta dados pessoais dos visitantes com ele. Ainda assim, diga na sua política que você mede visitas e com qual ferramenta. Transparência é obrigação sua, e não dela.

> [!atencao] Olhe por país e aparelho
>
> A média diz que a página abre em 1,8 segundo. Filtrando por celular, pode dar 4. É nesse filtro que mora a próxima melhoria.
