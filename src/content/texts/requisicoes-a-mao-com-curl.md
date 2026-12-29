> [!definicao]
>
> O **curl** faz pedidos HTTP pelo terminal. Você já viu [o básico dele](/conceitos/curl-e-wget). Aqui ele vira instrumento de **verificação**: um pedido por vez, sem cache, sem extensões, sem o navegador decidindo nada.

> [!analogia] O testador de tomada
>
> A geladeira não liga. O problema é a geladeira, a tomada ou o disjuntor? O eletricista não discute com a geladeira. Ele encosta um **testador** direto na tomada e lê: tem energia ou não. O curl é esse testador. Se ele recebe a resposta certa e o navegador não mostra, o defeito está do lado do navegador.

```animacao
testador-de-tomada-cy
```

## Os cinco modos de usar

| Comando | Mostra |
| --- | --- |
| `curl -I URL` | Só os cabeçalhos, com o método `HEAD` |
| `curl -i URL` | Cabeçalhos e conteúdo |
| `curl -v URL` | A conversa toda, com o TLS |
| `curl -IL URL` | Cada redirecionamento, até o fim |
| `curl -s -o /dev/null -w '%{http_code}\n' URL` | Só o status |

Quem digita sem `https://` chega protegido ao fim? O `-IL` responde:

```bash
curl -sIL http://portal.escola.example/antigo | grep -iE '^(HTTP|location)'
```

```text
HTTP/1.1 301 Moved Permanently
Location: https://portal.escola.example/antigo
HTTP/2 301
location: /
HTTP/2 200
```

A primeira resposta já manda para o HTTPS. É assim que deve ser.

## A conversa inteira

O `-v` mostra o aperto de mão do TLS e o certificado antes do pedido:

```text curl -v https://portal.escola.example/api/avisos (resumido)
* SSL connection using TLSv1.3 / TLS_AES_256_GCM_SHA384 / X25519MLKEM768 / id-ecPublicKey
* Server certificate:
*   subject: CN=portal.escola.example
*   expire date: Mar 28 00:00:00 2027 GMT
*   issuer: O=Escola Exemplo; CN=AC Intermediaria de Teste
*   subjectAltName: "portal.escola.example" matches cert's "portal.escola.example"
* SSL certificate verified via OpenSSL.
> GET /api/avisos HTTP/2
< HTTP/2 200
< cache-control: no-store
```

`*` é o curl contando o que fez, `>` é o que saiu e `<` é o que chegou.

## Um conferente que não se cansa

Conferir à mão uma vez é bom. Conferir sozinho, todo dia, é melhor:

```bash confere-site.sh
#!/bin/bash
# confere-site.sh dominio
set -u
S=https://$1; falhas=0
diz(){ if [ "$1" = ok ]; then echo "ok     $2"; else echo "FALTA  $2"; falhas=$((falhas+1)); fi; }

cab=$(curl -sSI --max-time 10 "$S/") || { echo "sem resposta segura"; exit 2; }
for h in strict-transport-security content-security-policy x-content-type-options referrer-policy; do
  grep -qi "^$h:" <<<"$cab" && diz ok "$h" || diz nao "$h"
done

destino=$(curl -s -o /dev/null --max-time 10 -w '%{redirect_url}' "http://$1/")
[[ $destino == "https://$1/"* ]] && diz ok "HTTP leva ao HTTPS" || diz nao "HTTP leva ao HTTPS"

if openssl s_client -connect "$1:443" -servername "$1" </dev/null 2>/dev/null |
   openssl x509 -noout -checkend $((21*86400)) >/dev/null
then diz ok "certificado vale por mais de 21 dias"
else diz nao "certificado vale por mais de 21 dias"; fi
exit $((falhas>0))
```

No portal e em um segundo site nosso, que ainda não tinha nada configurado:

```text
$ ./confere-site.sh portal.escola.example
ok     strict-transport-security
ok     content-security-policy
ok     x-content-type-options
ok     referrer-policy
ok     HTTP leva ao HTTPS
ok     certificado vale por mais de 21 dias

$ ./confere-site.sh forum.example
FALTA  strict-transport-security
FALTA  content-security-policy
FALTA  x-content-type-options
FALTA  referrer-policy
FALTA  HTTP leva ao HTTPS
ok     certificado vale por mais de 21 dias
```

O script termina com `0` quando está tudo certo, e com outro número quando algo falta. Basta isso para o [cron](/conceitos/cron) ou a esteira de entrega avisar. Ele confere se o cabeçalho **existe**. Se o conteúdo é bom, quem decide é você.

## O curl não é um navegador

Pedimos os avisos à API como se viéssemos do fórum. O navegador esconderia a resposta da página. O curl mostrou tudo, porque [CORS](/conceitos/same-origin-policy-e-cors), CSP e `SameSite` são regras que o **navegador** cumpre. Se um dado sai no curl sem você se identificar, ele é público.

- [ ] Sem sessão, as rotas privadas respondem `401`
- [ ] Você testou só sistemas seus, ou com autorização por escrito

> [!nao] curl -k para “fazer funcionar”
>
> O `-k` aceita qualquer certificado, inclusive o de quem se meteu no caminho. Para um certificado interno, use `--cacert raiz.crt`. Procure `-k` e `--insecure` nos seus scripts: costumam ficar lá por anos.

> [!atencao] Não deixe o segredo no histórico
>
> O que você digita fica no histórico do shell e pode aparecer na lista de processos. Guarde o cabeçalho em um arquivo só seu, com `chmod 600`, e use `curl -H @cabecalho.txt URL`. O curl lê o arquivo, e a linha de comando fica limpa.
