> [!definicao]
>
> Depois que o token foi conferido, os campos dele (as *claims*) podem ser usados nas regras. "Só quem tem `cargo: gerente` apaga pedido" vira quatro linhas de YAML, sem tocar no programa.

> [!analogia] A carteirinha do clube
>
> Na carteirinha está escrito: Ana, sócia, **categoria ouro**, válida até dezembro. O porteiro da sauna não liga para a diretoria: lê "ouro" e abre. A carteirinha foi conferida **na entrada**; aqui dentro, cada porta só lê um campo.

```animacao
carteirinha-do-clube-istio
```

## Dois cargos

O mesmo emissor de brincadeira do [artigo anterior](/conceitos/requestauthentication), agora com três pessoas:

```js emissor.mjs
import { generateKeyPairSync, createSign } from "node:crypto";
import { writeFileSync } from "node:fs";

const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const b64 = (x) => Buffer.from(JSON.stringify(x)).toString("base64url");
const agora = Math.floor(Date.now() / 1000);

for (const [quem, dados] of Object.entries({
  ana:  { cargo: "gerente",   times: ["loja", "caixa"] },
  beto: { cargo: "atendente", times: ["loja"] },
  caio: { cargo: "atendente", times: ["entrega"] },
})) {
  const corpo = b64({ alg: "RS256", kid: "aula", typ: "JWT" }) + "." +
    b64({ iss: "https://login.exemplo.com.br", sub: quem, exp: agora + 3600, ...dados });
  writeFileSync(quem + ".jwt",
    corpo + "." + createSign("RSA-SHA256").update(corpo).sign(privateKey, "base64url"));
}
const jwk = { ...publicKey.export({ format: "jwk" }), kid: "aula", alg: "RS256", use: "sig" };
writeFileSync("jwks.json", JSON.stringify({ keys: [jwk] }));
```

O que há dentro do token do Beto? Ele é só texto codificado, qualquer um lê:

```bash
node emissor.mjs
cut -d. -f2 beto.jwt | tr '_-' '/+' | base64 -d 2>/dev/null; echo
```

```text saída
{"iss":"https://login.exemplo.com.br","sub":"beto","exp":1798745021,"cargo":"atendente","times":["loja"]}
```

## As regras

- O time `loja` pode ver pedidos.
- Só `gerente` apaga.

```yaml regras.yaml
apiVersion: security.istio.io/v1
kind: AuthorizationPolicy
metadata:
  name: pedidos
spec:
  selector: { matchLabels: { app: pedidos } }
  action: ALLOW
  rules:
    - to: [{ operation: { methods: ["GET"] } }]
      when:
        - key: request.auth.claims[times]       # uma lista: vale se contiver
          values: ["loja"]
    - to: [{ operation: { methods: ["DELETE"] } }]
      when:
        - key: request.auth.claims[cargo]
          values: ["gerente"]
```

```bash
for quem in ana beto caio; do
  for m in GET DELETE; do
    kubectl exec deploy/site -- curl -s -o /dev/null -w "$quem $m %{http_code}\n" \
      -X $m -H "Authorization: Bearer $(cat $quem.jwt)" pedidos/anything/42
  done
done
```

```text saída
ana GET 200
ana DELETE 200
beto GET 200
beto DELETE 403
caio GET 403
caio DELETE 403
```

O Caio é da entrega e não vê pedidos. O Beto vê e não apaga. A Ana faz os dois. E quem vier sem token não tem campo nenhum: nenhuma regra bate, 403.

## O nome da pessoa e o do serviço, juntos

`requestPrincipals` é o par `emissor/pessoa`. Junte com `principals`, e a regra exige as **duas** identidades:

```yaml trecho
rules:
  - from:
      - source:
          principals: ["cluster.local/ns/default/sa/site"]           # veio do site
          requestPrincipals: ["https://login.exemplo.com.br/*"]     # com alguém logado
```

Um token roubado, usado a partir de outro pod, bate na segunda linha e falha na primeira.

## Campo dentro de campo

Alguns sistemas de login guardam os papéis mais fundo. Um par de colchetes por nível:

```yaml trecho
when:
  - key: request.auth.claims[realm_access][roles]
    values: ["admin"]
```

## Entregar o nome ao programa

Com `outputClaimToHeaders`, o proxy copia um campo já conferido para um cabeçalho, e o programa não precisa abrir o token:

```yaml trecho
jwtRules:
  - issuer: https://login.exemplo.com.br
    jwksUri: https://login.exemplo.com.br/chaves.json
    outputClaimToHeaders:
      - header: x-pessoa
        claim: sub
```

```bash
kubectl exec deploy/site -- curl -s -H "Authorization: Bearer $(cat beto.jwt)" \
  -H 'x-pessoa: ana' pedidos/headers | grep -A1 -i x-pessoa
```

```text o cliente tentou se passar por ana
X-Pessoa:beto
```

O valor mandado pelo cliente foi trocado pelo do token.

## Até onde ir

```ramos
A decisão precisa de quê?
Um campo do token -> AuthorizationPolicy
O dono do pedido 42, que está no banco -> o programa decide
Conta, horário, várias fontes -> [um serviço de decisão](/conceitos/opa-com-istio)
```

"A Ana pode ver o pedido **da Ana**" não dá para escrever aqui, porque o proxy não sabe de quem é o pedido 42.

> [!nao] Guardar permissão demais no token
>
> O token vale até vencer. Se a Ana deixar de ser gerente às dez, o token das nove continua dizendo "gerente". Use validade curta, de minutos, e deixe as decisões sérias para quem consulta o dado atual.

> [!atencao] Leia o campo, confira a origem
>
> `request.auth.claims[campo]` lê o token, e uma lista bate se contiver o valor. Combine com `principals` para exigir também o serviço. Regra que depende do dado fica no programa.
