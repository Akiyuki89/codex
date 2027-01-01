> [!definicao]
>
> O **RequestAuthentication** ensina o proxy a conferir um **JWT**, o token que a pessoa recebe ao fazer login. O proxy verifica quem emitiu, a assinatura e a validade. É a conferência do documento, e não a decisão de deixar entrar.

> [!analogia] A caneta de testar nota
>
> O caixa passa a caneta na nota de cem. Se a marca fica escura, é **falsa**, e a compra para ali. Se fica clara, é verdadeira. A caneta não diz se o dinheiro **dá** para a compra. E não diz nada sobre quem chegou ao caixa **sem nota nenhuma**.

```animacao
caneta-de-testar-nota-istio
```

## Duas identidades no mesmo pedido

| | Certificado (mTLS) | JWT |
| --- | --- | --- |
| Diz quem é | O **serviço** que chamou | A **pessoa** por trás |
| Quem emite | A autoridade do mesh | O sistema de login |
| Onde vai | No aperto de mãos | No cabeçalho `Authorization` |
| Quem confere | PeerAuthentication | RequestAuthentication |

## Um emissor de brincadeira

Na vida real, o token vem do seu sistema de login. Para estudar, criamos a chave e os tokens aqui mesmo:

```js emissor.mjs
import { generateKeyPairSync, createSign } from "node:crypto";
import { writeFileSync } from "node:fs";

const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const b64 = (x) => Buffer.from(JSON.stringify(x)).toString("base64url");
const agora = Math.floor(Date.now() / 1000);

function token(dados, validade = 3600) {
  const corpo = b64({ alg: "RS256", kid: "aula", typ: "JWT" }) + "." +
    b64({ iss: "https://login.exemplo.com.br", iat: agora, exp: agora + validade, ...dados });
  return corpo + "." + createSign("RSA-SHA256").update(corpo).sign(privateKey, "base64url");
}

// a parte PÚBLICA, no formato que o proxy lê
const jwk = { ...publicKey.export({ format: "jwk" }), kid: "aula", alg: "RS256", use: "sig" };
writeFileSync("jwks.json", JSON.stringify({ keys: [jwk] }));
writeFileSync("ana.jwt", token({ sub: "ana", cargo: "gerente" }));
writeFileSync("vencido.jwt", token({ sub: "ana" }, -600));
```

## A regra

```yaml modelo.yaml
apiVersion: security.istio.io/v1
kind: RequestAuthentication
metadata:
  name: login
spec:
  selector: { matchLabels: { app: pedidos } }
  jwtRules:
    - issuer: https://login.exemplo.com.br    # tem de ser igual ao "iss" do token
      forwardOriginalToken: true              # o programa também recebe o token
      jwks: 'CHAVES'
```

```bash
node emissor.mjs
sed "s|CHAVES|$(cat jwks.json)|" modelo.yaml | kubectl apply -f -
```

```text saída
requestauthentication.security.istio.io/login created
```

Em produção, troque `jwks` por `jwksUri`, com o endereço das chaves do seu sistema de login. O istiod busca, distribui e renova.

## Quatro tentativas

```bash
pede() { kubectl exec deploy/site -- curl -s -w '  %{http_code}\n' -o /dev/stdout "$@" pedidos/status/200; }

pede -H "Authorization: Bearer $(cat ana.jwt)"
pede -H "Authorization: Bearer $(cat vencido.jwt)"
pede -H "Authorization: Bearer $(cat ana.jwt | tr 'a' 'b')"
pede
```

```text saída
bom:              200
vencido:        Jwt is expired  401
adulterado:     Jwt verification fails  401
sem token:        200
```

Leia a última linha com calma: **sem token, 200**. O RequestAuthentication recusa token **ruim**, e não a **falta** dele. É a caneta de testar nota: só funciona se houver nota.

## Fechar o buraco

Quem exige a presença é a AuthorizationPolicy:

```yaml exige.yaml
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata:
  name: exige-login
spec:
  selector: { matchLabels: { app: pedidos } }
  action: DENY
  rules:
    - from:
        - source:
            notRequestPrincipals: ["*"]     # ninguém identificado por token
```

```text sem token, agora
RBAC: access denied  403
```

```ramos
O token chegou como?
Não chegou -> 403, pela AuthorizationPolicy
Chegou vencido, falso ou de outro emissor -> 401, pela RequestAuthentication
Chegou bom -> segue para as outras regras
```

Se as sondas ou uma página pública precisam ficar de fora, some um `to` com `notPaths` nessa regra.

## Onde colocar

No **gateway de entrada** é o lugar mais comum: barra cedo e uma vez só. Nos serviços de dentro também, se eles precisam saber **qual pessoa** está por trás. Para isso o token tem de viajar: cada programa repassa o cabeçalho `Authorization` nas chamadas que faz.

> [!nao] Aplicar só o RequestAuthentication e dizer que tem login
>
> É o engano mais frequente com este recurso. A tela de teste usa um token bom, funciona, e ninguém experimenta sem token. As duas regras andam juntas.

> [!atencao] Conferir e exigir são duas regras
>
> RequestAuthentication dá 401 para token ruim. AuthorizationPolicy com `notRequestPrincipals: ["*"]` dá 403 para quem não trouxe. Use as duas, sempre.
