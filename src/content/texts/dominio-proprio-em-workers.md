> [!definicao]
>
> Um Worker nasce com um endereço de testes, em `workers.dev`. Para usar **`exemplo.com.br`**, você liga um **Custom Domain** (domínio próprio). A Cloudflare cria o registro de DNS, emite o certificado do HTTPS e passa a entregar **o seu Worker** naquele nome.

> [!analogia] A placa na fachada
>
> A padaria abre com um papel colado na porta: "é aqui, bata". Funciona para o pessoal da obra. Para o público, vem a **placa com o nome**, a luz e o número da rua. E, com a placa no lugar, alguém tira o papel, para ninguém achar que são duas padarias.

```animacao
placa-na-fachada-cloudflare
```

## Antes: o domínio está na Cloudflare?

O domínio precisa estar **ativo na sua conta**, com os nameservers trocados. Workers não aceita domínio cujo DNS é cuidado por outra empresa. O caminho está em [adicionar um domínio](/conceitos/adicionar-dominio-na-cloudflare) e [trocar os nameservers](/conceitos/trocar-os-nameservers).

## Ligar pelo arquivo

```json wrangler.jsonc
{
  "name": "padaria",
  "main": "index.js",
  "compatibility_date": "2026-12-01",
  "workers_dev": false,
  "routes": [
    { "pattern": "exemplo.com.br", "custom_domain": true },
    { "pattern": "www.exemplo.com.br", "custom_domain": true }
  ],
  "assets": {
    "directory": "./publico",
    "binding": "ASSETS",
    "run_worker_first": true
  }
}
```

No próximo `npx wrangler deploy`, os dois nomes passam a funcionar. O nome é **exato**: não existe `*.exemplo.com.br` aqui. Cada subdomínio pede a sua linha.

Pelo painel, em dezembro de 2026: **Workers & Pages** → o seu Worker → **Settings** → **Domains & Routes** → **Add** → **Custom Domain**.

## Um endereço principal

Com e sem `www` são **dois sites** para o Google e para os cookies. Escolha um e mande o outro para lá, com o código 301. Dá para fazer dentro do Worker:

```js index.js
export default {
  fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === "www.exemplo.com.br") {
      url.hostname = "exemplo.com.br";
      url.protocol = "https:";
      url.port = "";
      return Response.redirect(url, 301);     // guarda o caminho e o que vem depois do ?
    }
    return env.ASSETS.fetch(request);
  },
};
```

No computador, o cabeçalho `Host` finge o nome do site. É uma simulação local, sem DNS. O `wrangler dev` troca todo nome pelo primeiro da lista `routes`, e por isso o teste usa uma cópia da configuração **sem** essa lista:

```text o mesmo Worker, visitado por dois nomes
www.exemplo.com.br/paes?dia=sexta
HTTP/1.1 301 Moved Permanently
Location: https://exemplo.com.br/paes?dia=sexta

exemplo.com.br/
<h1>Padaria da praça</h1>
```

## O jeito mais barato

Repare no `"run_worker_first": true`. Para conferir o nome, o código precisa rodar **em toda visita**, até nas de imagem, e cada uma vira um pedido cobrado. Num site de arquivos, prefira uma **regra de redirecionamento** no domínio:

| | Dentro do Worker | [Regra de redirecionamento](/conceitos/redirecionamentos-na-cloudflare) |
| --- | --- | --- |
| Gasta pedido do Worker | Sim, em toda visita | Não |
| Fica no seu repositório | Sim | Não, a menos que use [Terraform](/conceitos/projeto-site-estatico-com-terraform) |
| O `www` precisa de | Custom Domain | Um registro de DNS com a nuvem laranja |
| Bom para | Lógica que muda conforme a visita | Mandar `www` para a raiz |

Com a regra, tire a linha do `www` e o `run_worker_first`. O arquivo volta a sair de graça.

## Conferir depois do deploy

O certificado pode levar alguns minutos. Troque pelo seu domínio:

```bash
dig +short exemplo.com.br
curl -sI https://exemplo.com.br/ | head -1
curl -sI https://www.exemplo.com.br/ | grep -i location
```

| Você vê | O que é | O que fazer |
| --- | --- | --- |
| IPs da Cloudflare e `HTTP/2 200` | Tudo certo | Seguir em frente |
| Nada no `dig` | O DNS ainda não existe, ou o domínio não está ativo | [Conferir a Cloudflare](/conceitos/conferir-a-cloudflare) |
| Erro de certificado | Ainda está sendo emitido | Esperar e tentar de novo |
| O site antigo | Um registro velho ainda responde | Rever os registros daquele nome |

## O nome já está ocupado

É o caso mais comum numa mudança: `exemplo.com.br` já tem um registro apontando para o site antigo.

- **Pelo painel**, um nome com registro **CNAME** é recusado. Anote o registro antigo, apague e adicione o Custom Domain em seguida. Pode haver uma pausa curta.
- **Pelo Wrangler**, ele oferece substituir o registro. Leia o que será trocado antes de aceitar.
- **De outro Worker**, a API responde com o erro `409`, código `100116`, até você confirmar que quer tirar do outro.

Teste antes no `workers.dev`, com o site antigo no ar. Só depois troque o nome.

## Feche o endereço de testes

Com `"workers_dev": false`, o endereço provisório para de responder. Se ele ficar aberto, o mesmo site existe em dois lugares, e o segundo **não passa** pelas regras do seu domínio, como o [WAF](/conceitos/waf-da-cloudflare).

> [!nao] O nome do subdomínio fica público
>
> Todo certificado novo entra numa **lista pública**, que qualquer pessoa consulta. Um `projeto-secreto.exemplo.com.br` aparece lá. O nome vaza, e o conteúdo só fica protegido se houver [login na porta](/conceitos/cloudflare-access).

> [!atencao] Não apague o registro de e-mail junto
>
> Ao limpar o DNS antigo, mexa só no registro **daquele nome** e daquele tipo. Os registros `MX` e `TXT` do mesmo domínio cuidam do e-mail. Sem eles, o site novo abre lindo, e ninguém mais recebe mensagem.
