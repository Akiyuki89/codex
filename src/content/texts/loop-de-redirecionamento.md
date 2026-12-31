> [!definicao]
>
> Um **loop de redirecionamento** acontece quando a página A manda para B, e B manda de volta para A. O navegador segue umas vinte vezes, cansa e mostra **ERR_TOO_MANY_REDIRECTS**.

> [!analogia] O balcão 1 e o balcão 2
>
> No cartório, o balcão 1 diz: "isso é no 2". O balcão 2 diz: "isso é no 1". Os dois seguem a regra deles à risca, e você passa a tarde andando. Falta alguém fazer **os dois conversarem**.

```animacao
balcao-um-e-dois-cloudflare
```

## Vendo o loop acontecer

A origem é bem-comportada: quem chega por `http`, ela manda para `https`. A etiqueta `x-forwarded-proto` diz como **este pedido** chegou até ela.

```js origem.js
import http from "node:http";

http.createServer((pedido, resposta) => {
  if (pedido.headers["x-forwarded-proto"] !== "https") {
    resposta.writeHead(301, { Location: "https://exemplo.com.br" + pedido.url });
    return resposta.end();
  }
  resposta.end("página\n");
}).listen(4402, "127.0.0.1");
```

E um visitante de mentira, que passa pela "Cloudflare" no modo escolhido:

```js visita.js
const modo = process.argv[2];
let url = "https://exemplo.com.br/";

for (let salto = 1; salto <= 4; salto++) {
  // Flexible: a segunda viagem é sempre http. Full: segue o visitante.
  const viagem2 = modo === "flexible" ? "http" : new URL(url).protocol.slice(0, -1);
  const r = await fetch("http://127.0.0.1:4402/", {
    headers: { "x-forwarded-proto": viagem2 },
    redirect: "manual",
  });
  console.log(`salto ${salto}: visitante em ${url} → origem recebeu ${viagem2} → ${r.status}`);
  if (r.status === 200) break;
  url = r.headers.get("location");
}
```

É uma imitação simplificada, sem certificado de verdade. No modo Flexible:

```bash
node visita.js flexible
```

```text saída
salto 1: visitante em https://exemplo.com.br/ → origem recebeu http → 301
salto 2: visitante em https://exemplo.com.br/ → origem recebeu http → 301
salto 3: visitante em https://exemplo.com.br/ → origem recebeu http → 301
salto 4: visitante em https://exemplo.com.br/ → origem recebeu http → 301
```

O visitante **já está** em `https`. A origem não sabe disso, porque a Cloudflare chegou por `http`. Agora no modo Full:

```bash
node visita.js full
```

```text saída
salto 1: visitante em https://exemplo.com.br/ → origem recebeu https → 200
```

A origem não mudou uma linha. Mudou o modo.

## O conserto

```ramos
Qual é o meu modo em SSL/TLS?
Flexible -> Mude para Full (strict), com certificado na origem
Full ou strict, e o servidor manda https para http -> Tire essa regra do servidor
Full ou strict, e há regra de redirecionamento -> Veja a próxima seção
Off, e o servidor força https -> Saia do Off
```

Apagar o redirecionamento do servidor e continuar no Flexible também para o loop. Só que a senha dos seus clientes segue [viajando aberta](/conceitos/evitar-o-modo-flexible).

## Outras causas

| Causa | Exemplo |
| --- | --- |
| Duas regras brigando | Uma manda `www` para a raiz, e outra manda a raiz para `www` |
| Regra que casa com o próprio destino | "Tudo que começa com `/` vai para `/novo`", e `/novo` começa com `/` |
| O programa e a Cloudflare discordam do nome | O WordPress quer `www`, e a regra tira o `www` |
| Resposta guardada | O 301 antigo ficou no cache ou no navegador |

## Siga os saltos

```bash
curl -sIL --max-redirs 6 https://exemplo.com.br | grep -iE "^(HTTP|location|server)"
```

Cada bloco da resposta é um salto. Leia os `location` em sequência: se eles alternam entre dois endereços, você achou os dois guardas. A etiqueta `server` ajuda a separar uma regra da Cloudflare de uma do servidor.

**O roteiro do conserto**

```fluxo
Rode o curl e anote os endereços que se repetem
Confira o modo em SSL/TLS
Olhe Rules, Redirect Rules e Page Rules antigas
Olhe a regra do servidor e do programa
Mude UMA coisa
Limpe o cache e teste em janela anônima
```

> [!sim] Um dono para cada redirecionamento
>
> Decida: `http` para `https` é da Cloudflare; `www` para a raiz também. O servidor não redireciona nada. Com um dono só, não há briga.

> [!nao] Limpar os cookies e achar que resolveu
>
> A mensagem do navegador sugere isso, e às vezes engana por um minuto. O defeito está na configuração.

> [!atencao] O navegador lembra do 301
>
> Depois do conserto, você pode continuar vendo o erro. O 301 é "para sempre", e o navegador guardou. Teste em janela anônima ou com `curl` antes de concluir que não funcionou.
