> [!definicao]
>
> **Configuration Rules** mudam um **ajuste da Cloudflare só para alguns pedidos**. O painel guarda o valor do domínio inteiro, e a regra abre a exceção.

> [!analogia] O ar-condicionado do escritório
>
> O prédio inteiro fica em 23 graus. A sala dos servidores fica em 18, e o berçário, em 25. Ninguém muda o prédio por causa de uma sala: cada uma tem o seu **termostato**.

```animacao
termostato-da-sala-cloudflare
```

## O que dá para ajustar

Os mais úteis, em dezembro de 2026:

| Ajuste | Exceção típica |
| --- | --- |
| **SSL** | Um subdomínio velho que ainda não aceita Full (strict) |
| **I'm Under Attack** | Ligar só em `/login` durante um ataque |
| **Rocket Loader** | Desligar no pagamento, onde ele quebra um script |
| **Polish** | Desligar na galeria de um fotógrafo |
| **Email Obfuscation** | Desligar na API, onde ela estraga o texto |
| **Browser Integrity Check** | Desligar para um sistema parceiro |
| **Hotlink Protection** | Liberar a pasta de logos para a imprensa |
| **Fonts** | Testar em uma página antes |
| **Disable Zaraz** e **Disable RUM** | Tirar medições de uma área |
| **Markdown for Agents** | Entregar Markdown a robôs de IA que pedirem |

Cabem 10 regras no Free, 25 no Pro, 50 no Business e 300 no Enterprise. O recurso em si precisa existir no seu plano: a regra não libera o Polish no Free, por exemplo.

## Padrão e exceção

Este programa mostra como o valor final é montado. Ele imita a lógica da documentação:

```js ajustes.mjs
const painel = { ssl: "strict", rocket_loader: true, polish: "lossless" };

const regras = [
  { nome: "Loja inteira", se: (u) => u.host === "loja.exemplo.com.br", poe: { polish: "lossy" } },
  { nome: "Pagamento",    se: (u) => u.pathname.startsWith("/pagar"),  poe: { rocket_loader: false } },
  { nome: "Sistema velho", se: (u) => u.host === "velho.exemplo.com.br", poe: { ssl: "full" } },
];

for (const endereco of ["https://www.exemplo.com.br/", "https://loja.exemplo.com.br/pagar", "https://velho.exemplo.com.br/"]) {
  const u = new URL(endereco);
  const usadas = regras.filter((r) => r.se(u));
  const final = Object.assign({}, painel, ...usadas.map((r) => r.poe));
  console.log(u.host + u.pathname, "\n  regras:", usadas.map((r) => r.nome).join(", ") || "nenhuma", "\n ", JSON.stringify(final));
}
```

O resultado:

```text saída
www.exemplo.com.br/ 
  regras: nenhuma 
  {"ssl":"strict","rocket_loader":true,"polish":"lossless"}
loja.exemplo.com.br/pagar 
  regras: Loja inteira, Pagamento 
  {"ssl":"strict","rocket_loader":false,"polish":"lossy"}
velho.exemplo.com.br/ 
  regras: Sistema velho 
  {"ssl":"full","rocket_loader":true,"polish":"lossless"}
```

O segundo endereço recebeu **duas** exceções somadas. O que nenhuma regra citou ficou com o valor do painel.

## Criando

Em **Rules > Overview > Create rule > Configuration Rule**: nome, filtro e, embaixo, só os ajustes que mudam. Deixe os outros intocados, para que sigam o painel.

Pela API, na fase `http_config_settings`, no formato da documentação:

```json regras.json
{
  "rules": [
    {
      "description": "Pagamento sem Rocket Loader",
      "expression": "starts_with(http.request.uri.path, \"/pagar\")",
      "action": "set_config",
      "action_parameters": { "rocket_loader": false }
    },
    {
      "description": "Sistema velho, até trocar o certificado em julho",
      "expression": "http.host eq \"velho.exemplo.com.br\"",
      "action": "set_config",
      "action_parameters": { "ssl": "full" }
    }
  ]
}
```

## Três usos que valem conhecer

**Subir o SSL aos poucos.** O domínio todo vai para [Full (strict)](/conceitos/modos-de-ssl-da-cloudflare), e os nomes atrasados ganham uma exceção com prazo. É melhor que segurar todos no modo fraco por causa de um.

**Experimentar um recurso.** Ligue o [Rocket Loader](/conceitos/rocket-loader) só em `/blog/`, meça por uma semana e decida.

**Proteger um ponto.** Durante um ataque ao login, ligue o [modo sob ataque](/conceitos/modo-sob-ataque) só nele. O resto do site segue sem a tela de verificação.

## Ordem

Ela roda depois das reescritas de endereço e antes do WAF e do cache, como mostra o [motor de regras](/conceitos/motor-de-regras-da-cloudflare). Para mudar cache, a regra é outra: [Cache Rules](/conceitos/cache-rules).

> [!nao] A exceção que virou eterna
>
> "Só por uma semana" costuma durar anos, e ninguém lembra que o SSL daquele nome está fraco. Escreva na descrição o motivo e a data, como no exemplo, e revise a lista a cada três meses.

> [!atencao] Quando a exceção vira regra
>
> Se metade dos endereços tem exceção, o padrão do painel está errado. Inverta: mude o painel e crie a exceção para a outra metade.
