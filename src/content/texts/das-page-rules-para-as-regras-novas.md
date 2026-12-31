> [!definicao]
>
> As **Page Rules** eram o jeito único de criar exceções na Cloudflare: um endereço com asteriscos e uma lista de ações. Hoje cada ação tem o **seu tipo de regra**, com mais controle e em maior quantidade.

> [!analogia] O canivete e a caixa de ferramentas
>
> O **canivete** abre lata, corta e aperta parafuso, tudo mais ou menos. Quem trabalha com isso todo dia acaba comprando a **chave certa** para cada coisa. O canivete não quebrou. Ele só ficou na gaveta.

```animacao
canivete-e-ferramentas-cloudflare
```

## Preciso correr?

Não. A documentação de dezembro de 2026 diz que as Page Rules existentes **continuam funcionando** e que nada é exigido de você. Ela recomenda as regras novas para tudo o que for criado agora. Os motivos:

| | Page Rules | Regras novas |
| --- | --- | --- |
| Quantas no Free | 3 | 10 de cada tipo |
| Escolhe por | Endereço | Endereço, país, cookie, método e mais |
| Quantas agem em um pedido | Uma | Todas as que combinarem |
| Com Workers no caminho | São ignoradas | Continuam valendo |

## O que vira o quê

| Ação na Page Rule | Regra nova |
| --- | --- |
| Forwarding URL | [Redirect Rules](/conceitos/redirecionamentos-na-cloudflare) |
| Always Use HTTPS | O [botão do domínio](/conceitos/sempre-https-e-hsts) ou uma Redirect Rule |
| Cache Level, Edge TTL, Browser TTL | [Cache Rules](/conceitos/cache-rules) |
| Bypass Cache on Cookie | Cache Rules |
| SSL, Rocket Loader, Polish | [Configuration Rules](/conceitos/configuration-rules) |
| Security Level | Configuration Rules |
| Host Header, Resolve Override | [Origin Rules](/conceitos/origin-rules) |
| IP Geolocation, True Client IP | [Managed Transforms](/conceitos/mudar-cabecalhos-na-cloudflare) |
| Disable Security, Disable Performance | Não existem mais em uma ação só |

## Traduzindo o endereço

As Page Rules têm duas manias que as expressões não têm: ignoram o `http://` e ignoram o que vem depois do "?". Para manter o comportamento, o molde novo ganha `http*://` no começo e `*` no fim. Este programa faz a tradução e confere:

```js traduzir.mjs
const traduzir = (antiga) => {
  const comEsquema = /^http/.test(antiga) ? antiga : "http*://" + antiga;
  return comEsquema.endsWith("*") ? comEsquema : comEsquema + "*";
};
const combina = (texto, molde) =>
  new RegExp("^" + molde.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replaceAll("*", ".*") + "$", "i").test(texto);

for (const antiga of ["exemplo.com.br/blog/*", "exemplo.com.br/*/baixar/*.pdf"]) {
  const nova = traduzir(antiga);
  console.log(antiga, "\n  vira", `http.request.full_uri wildcard "${nova}"`);
}

const molde = traduzir("exemplo.com.br/*/baixar/*.pdf");
for (const u of ["https://exemplo.com.br/a/baixar/x.pdf", "https://exemplo.com.br/a/baixar/x.pdf?v=2", "https://exemplo.com.br/baixar/x.pdf"])
  console.log(combina(u, molde) ? "sim" : "não", u);
```

O resultado:

```text saída
exemplo.com.br/blog/* 
  vira http.request.full_uri wildcard "http*://exemplo.com.br/blog/*"
exemplo.com.br/*/baixar/*.pdf 
  vira http.request.full_uri wildcard "http*://exemplo.com.br/*/baixar/*.pdf*"
sim https://exemplo.com.br/a/baixar/x.pdf
sim https://exemplo.com.br/a/baixar/x.pdf?v=2
não https://exemplo.com.br/baixar/x.pdf
```

## A ordem se inverteu

Esta é a parte que mais causa erro. Nas Page Rules, a **primeira** que combina vence e as outras são ignoradas. Por isso a mais específica ficava em cima.

- Em **Redirect Rules**, continua igual: específica em cima.
- Em **Cache Rules**, **Configuration Rules** e parecidas, todas se somam, e a **última** vence. A mais específica vai para **baixo**.

Copiar a lista na mesma ordem faz a regra geral atropelar a exceção.

## Trocando uma por uma

**Migração sem susto**

```fluxo
Anote o que cada Page Rule faz, ação por ação
Crie as regras novas como rascunho
Confira os filtros no Rules simulator
Publique as novas
Desligue a Page Rule, sem apagar
Teste os endereços com curl
Apague a antiga depois de alguns dias
```

Enquanto as duas estão ligadas, a **nova ganha**. Isso ajuda: dá para publicar a nova, ver funcionando e só então desligar a velha.

## Um detalhe do cache

Nas Page Rules, dava para mudar o tempo de borda sem mexer no que é guardado. Nas Cache Rules, escolher **Eligible for cache** já equivale ao antigo **Cache Everything**: o HTML entra junto. Se a sua Page Rule só mudava o tempo das imagens, filtre a regra nova por extensão.

> [!nao] Migrar "Cache Everything" com cookie esquecido
>
> Muitas Page Rules antigas vinham em par: uma guardava tudo, outra pulava o painel. Migrar só a primeira expõe páginas de quem fez login. Leia [não guardar página de quem fez login](/conceitos/nao-guardar-pagina-com-login) antes.

> [!atencao] Aproveite para limpar
>
> Metade das Page Rules antigas costuma existir por um motivo que já passou. Se ninguém sabe para que serve, desligue por duas semanas. Se nada quebrar, não migre: apague.
