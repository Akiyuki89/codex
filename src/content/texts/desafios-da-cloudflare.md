> [!definicao]
>
> Um **desafio** (*challenge*) é uma página que aparece **antes** da sua, enquanto a Cloudflare confere se do outro lado há um **navegador de verdade**. Quem passa segue viagem sem perceber muito. Quem não consegue rodar a conferência fica do lado de fora.

> [!analogia] O teste do bafômetro
>
> Na blitz, ninguém é preso por estar na rua. O guarda pede **um sopro**, que leva segundos. Quem está bem recebe um **visto no para-brisa** e não é parado de novo naquela noite. O teste custa pouco para quem está certo.

```animacao
sopro-na-blitz-cloudflare
```

## Os três tipos

| Tipo | O que o visitante vê |
| --- | --- |
| **Managed Challenge** | A Cloudflare escolhe na hora. A maioria passa sem clicar |
| **Non-Interactive** | Uma tela de espera, em geral por menos de 5 segundos |
| **Interactive** | Uma caixa que precisa ser clicada |

A documentação recomenda o **Managed Challenge** para quase tudo. Os outros dois existem para casos de compatibilidade.

## O visto no para-brisa

Quem passa recebe um cookie chamado **`cf_clearance`**. Enquanto ele valer, não há novo desafio do mesmo nível.

- O prazo padrão, em dezembro de 2026, é de **30 minutos**. A Cloudflare sugere algo entre 15 e 45.
- Muda-se em **Security > Settings**, no item **Challenge passage**.
- O cookie é preso ao visitante e ao aparelho. Copiar para outro computador não adianta.
- Um visto de nível alto vale para os níveis de baixo. O contrário, não.
- Ele **não** vale para as regras de limite de pedidos.

## O caso que quebra: chamadas de JavaScript

O desafio é uma **página HTML**. Se a sua tela chama `/api/estoque` com `fetch` e recebe um desafio, o código espera JSON e ganha HTML. A tela trava sem explicação.

Toda resposta de desafio traz o cabeçalho **`cf-mitigated: challenge`**. Dá para reconhecer. O servidor abaixo **imita** essa resposta:

```js servidor.mjs
import http from "node:http";
http.createServer((req, res) => {
  if (req.headers.cookie?.includes("visto=ok")) {
    return res.writeHead(200, { "content-type": "application/json" }).end('{"estoque":7}');
  }
  res.writeHead(403, { "content-type": "text/html", "cf-mitigated": "challenge" });
  res.end("<title>Um momento...</title>");
}).listen(4902, "127.0.0.1");
```

```js cliente.mjs
async function estoque(opcoes) {
  const r = await fetch("http://127.0.0.1:4902/api/estoque", opcoes);
  if (r.headers.get("cf-mitigated") === "challenge") {
    return "desafio: recarregar a página inteira";
  }
  return "estoque: " + (await r.json()).estoque;
}
console.log(await estoque());
console.log(await estoque({ headers: { cookie: "visto=ok" } }));
```

O resultado:

```text saída
desafio: recarregar a página inteira
estoque: 7
```

Recarregar a página mostra o desafio na tela, a pessoa passa e as próximas chamadas já levam o cookie.

Melhor ainda é **evitar** a situação: ponha o [Turnstile](/conceitos/turnstile) na página, com a opção de *pre-clearance*. Ele entrega o mesmo cookie sem interromper ninguém.

## Onde usar e onde não usar

```ramos
Quem está do outro lado?
Pense em quem vai receber o desafio
Pessoa abrindo uma página -> desafio funciona bem
JavaScript da sua tela -> Turnstile com pre-clearance
Aplicativo de celular ou outro servidor -> nunca desafio; use chave, token ou certificado
Robô do Google -> não desafie; deixe os robôs verificados fora da regra
```

> [!nao] Nem todo visitante passa
>
> Extensões que mudam o navegador, aparelhos muito antigos e redes que trocam de IP no meio do teste podem falhar. Por isso o desafio também tem custo. Use onde há **risco**, e não no site todo.

> [!atencao] Desafio dentro de moldura não abre
>
> A página de desafio não funciona dentro de um `iframe` de outro domínio. Se o seu site é exibido dentro do site de um parceiro, uma regra com desafio deixa um quadro vazio lá.
