> [!definicao]
>
> O **Rocket Loader** é uma chave que faz a página **aparecer primeiro** e rodar os scripts **depois**. A borda reescreve o HTML para adiar todo o JavaScript.

> [!analogia] As visitas na casa nova
>
> Dá para montar a estante antes de deixar alguém entrar, ou abrir a porta, pôr o sofá e **montar o resto com as visitas já sentadas**. A casa parece pronta mais cedo. O risco é alguém procurar a estante **antes** de ela existir.

```animacao
sofa-primeiro-cloudflare
```

## Por que scripts atrasam a tela

Quando o navegador encontra um `<script>` comum no meio do HTML, ele **para de desenhar**, baixa, executa e só então continua. Dez scripts no topo são dez paradas.

Esta conta simula uma página com três scripts, com e sem adiamento:

```js linha-do-tempo.mjs
const scripts = [["visitas.js", 180], ["chat.js", 320], ["menu.js", 90]];
const desenhar = 120;
const total = scripts.reduce((s, [, ms]) => s + ms, 0);

console.log("comum:   a página aparece em", total + desenhar, "ms e funciona em", total + desenhar, "ms");
console.log("adiado:  a página aparece em", desenhar, "ms e funciona em", total + desenhar, "ms");
```

O resultado:

```text saída, com tempos de exemplo
comum:   a página aparece em 710 ms e funciona em 710 ms
adiado:  a página aparece em 120 ms e funciona em 710 ms
```

O final é igual. O que muda é **quando a pessoa vê algo**. No meio-tempo, porém, o botão do menu está na tela e ainda não responde.

## Ligando

Em **Speed > Settings > Content Optimization**, ligue **Rocket Loader**. Existe em todos os planos e vale para o domínio inteiro. Para escolher páginas, use uma [Configuration Rule](/conceitos/configuration-rules).

Ele trata scripts de arquivo e scripts escritos na página, e preserva a **ordem** entre eles.

## Tirando um script da fila

Alguns não podem esperar: o teste A/B que escolhe a versão da página, o aviso de cookies, o do pagamento. Basta um atributo, **antes** do `src`:

```html pagina.html
<script data-cfasync="false" src="/pagamento.js"></script>
<script src="/ajuda.js" data-cfasync="false"></script>
<script src="/visitas.js"></script>
```

A segunda linha tem um erro. Este programa confere a regra da documentação:

```js conferir.mjs
import { readFileSync } from "node:fs";
for (const [tag] of readFileSync("pagina.html", "utf8").matchAll(/<script[^>]*>/g)) {
  const arquivo = tag.match(/src="([^"]+)"/)[1];
  const marca = tag.indexOf("data-cfasync"), src = tag.indexOf("src=");
  console.log(arquivo.padEnd(14), marca < 0 ? "adiado" : marca < src ? "roda na hora" : "atributo depois do src: será adiado");
}
```

O resultado:

```text saída
/pagamento.js  roda na hora
/ajuda.js      atributo depois do src: será adiado
/visitas.js    adiado
```

Se o script liberado depende de outro, como uma biblioteca, a biblioteca precisa do atributo também.

## Usar ou não?

```ramos
Rocket Loader no meu site?
Como ele foi feito?
WordPress antigo, com muitos plugins no topo -> experimente
Site estático com poucos scripts -> tanto faz
React, Vue, Next.js e parecidos -> não, eles já cuidam da ordem
Loja, na página de pagamento -> não
Scripts já usam defer ou async -> quase nenhum ganho
```

O próprio HTML tem o remédio: `defer` baixa o arquivo sem parar o desenho e executa no final, em ordem. Se você controla o código, `defer` é melhor, porque não depende de ninguém reescrever a página.

## Testando com calma

**Ligar sem susto**

```fluxo
Meça a página três vezes no Observatory
Ligue por regra só em /blog/
Abra o console do navegador e procure erros
Teste menu, busca, formulário e vídeo
Meça outra vez
Estenda ou desligue
```

## Se você tem uma CSP

A política precisa aceitar o script que ele injeta. A documentação pede `ajax.cloudflare.com` em `script-src`. Sem isso, **nenhum** script da página roda.

> [!nao] "Depois que mexi na Cloudflare, o menu parou"
>
> Rocket Loader é o primeiro suspeito. Desligue, limpe o cache da página e teste de novo. Se voltou, descubra qual script precisa do `data-cfasync` ou deixe desligado.

> [!atencao] O problema costuma ser a quantidade
>
> Adiar quinze scripts de medição esconde o peso, mas não tira. Tire os que ninguém usa ou leve-os para a borda, com o [Zaraz](/conceitos/zaraz).
