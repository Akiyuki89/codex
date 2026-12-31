> [!definicao]
>
> O **Speed Brain** pede ao navegador que **busque a próxima página** quando percebe que a pessoa vai clicar. Quando o clique termina, parte do caminho já foi andada.

> [!analogia] O balconista atento
>
> Você olha para o sorvete de limão e estica o braço. Antes de você falar, o balconista **já está com a colher no pote**. Se você mudar de ideia, ele larga a colher, e ninguém perdeu nada.

```animacao
colher-no-pote-cloudflare
```

## O que ele acrescenta

Com o recurso ligado, as páginas saem com um cabeçalho a mais, o **Speculation-Rules**. Ele aponta para um arquivo de instruções. O site da documentação da Cloudflare traz esse cabeçalho:

```bash
curl -sI https://developers.cloudflare.com/ | grep -i speculation-rules
```

O conteúdo das instruções, segundo a documentação, é este:

```json regras-de-especulacao.json
{
  "prefetch": [
    {
      "source": "document",
      "where": { "and": [{ "href_matches": "/*", "relative_to": "document" }] },
      "eagerness": "conservative"
    }
  ]
}
```

Em português: olhe os links **deste documento** que apontam para **este site** e busque com antecedência, de modo **conservador**. Conservador quer dizer: só quando a pessoa **aperta** o link, e não quando passa o mouse por cima.

## Que diferença faz o aperto

Entre o dedo descer e subir passa um tempinho. O navegador só abre a página quando ele sobe. Este programa faz a conta para alguns tempos de resposta:

```js ganho.mjs
const aperto = 90; // ms entre descer e soltar o dedo, um valor de exemplo

for (const [caso, demora] of [["página na borda", 60], ["página perto", 150], ["página lenta", 900]]) {
  const espera = Math.max(0, demora - aperto);
  console.log(caso.padEnd(16), `sem: ${String(demora).padStart(3)} ms   com: ${String(espera).padStart(3)} ms`);
}
```

O resultado:

```text saída
página na borda  sem:  60 ms   com:   0 ms
página perto     sem: 150 ms   com:  60 ms
página lenta     sem: 900 ms   com: 810 ms
```

Para uma página que já está perto, a espera **some**. Para uma lenta, quase nada muda. O Speed Brain completa um site rápido; ele não conserta um lento.

## As condições

Pela documentação de dezembro de 2026, tudo isto precisa valer:

- o recurso está ligado no domínio;
- o visitante usa um navegador Chromium, versão 121 ou mais nova, como Chrome e Edge;
- a página pedida **pode ir para o cache**;
- a página pedida não passa por um [Worker](/conceitos/o-que-e-um-worker).

A terceira é a que mais pesa. HTML não é candidato sozinho, como mostra [o que a Cloudflare guarda](/conceitos/o-que-a-cloudflare-guarda). Sem uma regra que o torne candidato, o navegador tenta adiantar e recebe **503**, que quer dizer "desta vez não". O clique de verdade funciona normalmente.

É uma trava de segurança: assim, uma busca adiantada não chega ao servidor e não dispara nada por engano, como um link de "sair" ou de "apagar".

## Ligar ou desligar

| Plano | Como vem |
| --- | --- |
| Free | Ligado |
| Pro, Business, Enterprise | Disponível; você liga |

A chave fica na área **Speed** do painel. Para ver funcionando, abra a aba Rede do Chrome, **aperte e segure** um link do site: um pedido aparece antes de você soltar, com o cabeçalho `sec-purpose: prefetch`.

## Os 503 nos seus gráficos

Quem olha os registros sem saber disso leva um susto: de repente há muitos `503`. Antes de abrir um chamado, veja se eles trazem `sec-purpose: prefetch`. Se trouxerem, são buscas adiantadas recusadas, e nenhum visitante viu erro.

```ramos
Um 503 apareceu
Que tipo de pedido é?
Tem sec-purpose prefetch -> normal, é o Speed Brain
Não tem, e a página abriu -> veja se um robô o recebeu
Não tem, e a pessoa viu o erro -> problema na origem, investigue
```

## Prefetch URLs é outra coisa

O nome parecido confunde. O **Prefetch URLs** é um recurso do Enterprise em que a **borda** enche o próprio cache com uma lista de endereços. O Speed Brain é o **navegador** do visitante quem busca.

> [!nao] Escrever as próprias regras e deixar o Speed Brain ligado
>
> Se o seu site já manda `Speculation-Rules` ou usa um script de prefetch, os dois podem buscar a mesma página. Escolha um.

> [!atencao] Quer ir além do conservador?
>
> A técnica é um padrão do navegador, e você pode escrever as suas regras no HTML, com busca ao passar o mouse. Aí a responsabilidade é sua: deixe de fora links que mudam dados, como sair e comprar.
