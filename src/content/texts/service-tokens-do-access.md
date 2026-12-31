> [!definicao]
>
> Um **service token** é uma credencial para **programas**. O robô manda dois cabeçalhos no pedido, e o Access deixa passar **sem abrir tela de login**. Serve para a publicação automática, o monitor de saúde e a integração entre sistemas.

> [!analogia] O portão da garagem
>
> O morador passa pela portaria e conversa. O caminhão do lixo vem às cinco da manhã e não tem com quem falar: ele usa **um controle só dele**. Se o controle sumir, o síndico apaga aquele, e o dos moradores continua funcionando.

```animacao
controle-da-garagem-cloudflare
```

## Os dois cabeçalhos

```text o que o robô manda
CF-Access-Client-Id: 88bf3b6d86161464f6509f7219099e57.access
CF-Access-Client-Secret: bdd31cbc4dec990953e39163fbbb194c93313ca9f0a6e420346af9d326b1d2a5
```

Os valores são os da documentação. O primeiro **identifica** o robô e pode aparecer em logs. O segundo **prova** que é ele e é secreto como uma senha.

## Vendo funcionar numa imitação

A porta 5211 imita a borda com três robôs cadastrados. Ela guarda só o **resumo** (*hash*) de cada segredo:

```js garagem.mjs
import http from "node:http";
import { createHash, timingSafeEqual } from "node:crypto";
const resumo = (t) => createHash("sha256").update(t).digest();
const robos = {
  "publicador.access": { segredo: resumo("segredo-do-publicador"), vence: "2027-06-01", ativo: true },
  "antigo.access":     { segredo: resumo("segredo-antigo"),        vence: "2026-01-01", ativo: true },
  "perdido.access":    { segredo: resumo("segredo-perdido"),       vence: "2027-06-01", ativo: false },
};
const HOJE = "2026-12-31";

http.createServer((req, res) => {
  const r = robos[req.headers["cf-access-client-id"]];
  const s = resumo(req.headers["cf-access-client-secret"] ?? "");
  const ok = r && r.ativo && r.vence > HOJE && timingSafeEqual(s, r.segredo);
  console.log(req.headers["cf-access-client-id"] ?? "sem token", ok ? "entrou" : "barrado");
  res.writeHead(ok ? 200 : 401).end(ok ? "publicação aceita\n" : "token recusado\n");
}).listen(5211, "127.0.0.1");
```

```text quatro robôs tentam
publicação aceita  (200)
token recusado  (401)
token recusado  (401)
token recusado  (401)
```

O terceiro venceu. O quarto foi **desligado** depois de perdido. Os dois tinham o segredo certo e ficaram de fora mesmo assim.

## Criar e usar

Pela documentação de dezembro de 2026:

**Um token para o robô que publica**

```fluxo
Abra Zero Trust > Access controls > Service credentials > Service Tokens
Crie o token com um nome que diga quem usa
Escolha a validade
Copie o segredo na hora: ele não aparece de novo
Na aplicação, crie uma política com a ação Service Auth
No Include dessa política, escolha este token
Guarde os dois valores nos segredos do seu CI
```

No robô, o pedido fica assim:

```text no script de publicação
curl -H "CF-Access-Client-Id: $ACCESS_ID" \
     -H "CF-Access-Client-Secret: $ACCESS_SEGREDO" \
     https://painel.exemplo.com.br/api/publicar
```

## Um token por robô

| Se cada robô tem o seu | Se todos dividem um |
| --- | --- |
| O log diz **qual** entrou | O log diz só "o robô" |
| Vazou, desliga um | Vazou, para tudo |
| Cada um abre só o que precisa | Todos abrem tudo |

Dá para pôr etiquetas, como `environment: production`, e escrever a política pela etiqueta em vez de listar um por um.

## Token de serviço ou token de API?

São coisas diferentes, e o nome confunde:

| | Service token | [Token de API](/conceitos/tokens-de-api-da-cloudflare) |
| --- | --- | --- |
| Abre | Um **sistema seu** atrás do Access | A **conta da Cloudflare** |
| Vai em | `CF-Access-Client-Id` e `-Secret` | `Authorization: Bearer` |
| Exemplo | O CI chama o seu painel | O CI limpa o cache |

## Quando dá errado

```ramos
O robô recebeu a tela de login
Olhe a resposta: veio HTML no lugar do JSON?
A política está como Allow -> troque a ação para Service Auth
O token não está no Include -> adicione
Um cabeçalho se perdeu -> veja se o programa os repete depois de um redirecionamento
Venceu -> renove antes do prazo da próxima vez
```

Existe uma opção na aplicação para responder **401** no lugar da tela de login. Ela deixa o erro do robô muito mais claro.

> [!nao] Não ocupa assento
>
> Pela documentação, um service token não conta como usuário do plano. Se o número de assentos parece alto demais, veja se há robô entrando com conta de gente.

> [!atencao] O segredo anda junto com o pedido
>
> Ele vai em **todo** pedido, então não o escreva em URL, não o registre em log e não o ponha no código do site: tudo o que chega ao navegador é público. O lugar dele é o cofre de segredos do servidor ou do CI.
