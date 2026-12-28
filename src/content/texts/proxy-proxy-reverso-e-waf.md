> [!definicao]
>
> Um **proxy** é um intermediário. O **proxy** comum fica do lado de quem acessa e pede em nome dele. O **proxy reverso** fica do lado do servidor e recebe em nome dele. O **WAF** é um leitor posto nesse caminho: abre cada pedido HTTP e compara com regras de coisas suspeitas.

> [!analogia] O detector de metais do aeroporto
>
> O passageiro não anda pela pista. Ele passa pelo **embarque**, que organiza a fila e decide para qual portão cada um vai. O embarque é o proxy reverso. Ali há um **detector de metais**, que examina todo mundo. Ele é o WAF. O detector pega a faca na mochila, mas também apita com a **fivela do cinto** de quem não fez nada. Por isso, antes de barrar alguém, vale anotar o que faz o aparelho apitar.

```animacao
detector-de-metais-cy
```

## Quem fala por quem

| | Fica ao lado de | Usado para |
| --- | --- | --- |
| Proxy | Quem acessa | Filtrar e registrar a navegação da empresa |
| Proxy reverso | O servidor | TLS, limite de pedidos, cache, várias aplicações em um endereço |
| WAF | O servidor, junto do proxy reverso | Barrar pedidos com cara de ataque |

## O programa sai da vitrine

No servidor da escola, a aplicação passou a ouvir só em `127.0.0.1`. Quem atende a rede é o Nginx:

```text ss -tln
LISTEN 0      5          127.0.0.1:8000      0.0.0.0:*
LISTEN 0      511      10.20.30.10:80        0.0.0.0:*
```

```text nginx.conf
limit_req_zone $binary_remote_addr zone=porpessoa:1m rate=5r/s;

server {
  listen 10.20.30.10:80;
  server_name boletim.escola.example;
  location / {
    limit_req zone=porpessoa burst=10 nodelay;
    limit_req_status 429;
    proxy_pass http://127.0.0.1:8000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $remote_addr;
  }
}
```

Mandamos 30 pedidos de uma vez. O Nginx deixou passar 11 e recusou os outros com `429`:

```text log de erros do Nginx
[error] limiting requests, excess: 10.950 by zone "porpessoa", client: 10.20.10.15
```

## De quem é o IP?

Atrás de um proxy reverso, a aplicação vê sempre o mesmo visitante: o proxy. O IP real vem no cabeçalho `X-Forwarded-For`:

```text
quem conectou: 127.0.0.1
X-Forwarded-For: 10.20.10.15
```

**O modelo mental da falha:** cabeçalho é texto, e qualquer um escreve o que quiser. Se o programa acredita no que o visitante mandou, o log mente e o limite por IP não vale nada.

Repetimos o acesso mandando um `X-Forwarded-For` inventado. A aplicação recebeu `10.20.10.15`, o verdadeiro. O Nginx **escreveu por cima**, por causa da linha `proxy_set_header X-Forwarded-For $remote_addr`. Se houver uma CDN na frente, configure quais endereços dela são confiáveis.

## O WAF e a redação sobre HTML

Ligamos o **ModSecurity** com as regras do [OWASP CRS](https://coreruleset.org/), na versão 3.3.8 que vem no Ubuntu. Ele soma pontos: cada regra que bate acrescenta alguns, e com 5 o pedido é barrado.

Em uma aula de HTML, a resposta de uma lição citava o nome da tag `script`. Texto honesto, de aluno. Primeiro em modo de detecção:

```text
ModSecurity: Warning. [id "941110"] [msg "XSS Filter - Category 1: Script Tag Vector"]
ModSecurity: Warning. [id "949110"] [msg "Inbound Anomaly Score Exceeded (Total Score: 15)"]
```

O aluno recebeu `200` e nem percebeu. Com o bloqueio ligado, o mesmo texto recebeu `403`:

```text
ModSecurity: Access denied with code 403 (phase 2). (Total Score: 15)
```

É um **falso positivo**: a regra viu a tag, mas não entende a aula. A saída não é desligar o WAF. É abrir uma exceção **pequena**, para um endereço, um campo e um tipo de regra:

```text excecao.conf
SecRule REQUEST_URI "@beginsWith /licao" \
  "id:10001,phase:1,pass,nolog,ctl:ruleRemoveTargetByTag=attack-xss;ARGS:resposta"
```

Depois dela, a lição passou com `200`. O mesmo texto em **outro** campo continuou barrado com `403`.

- [ ] A aplicação só é alcançada **através** do proxy
- [ ] O WAF passou um tempo em `DetectionOnly`, com alguém lendo os avisos
- [ ] Cada exceção é estreita e tem motivo
- [ ] Os logs do proxy e do WAF vão para outro servidor

> [!nao] Não corrigir a falha porque “o WAF segura”
>
> O WAF reconhece formatos conhecidos. Uma variação nova, ou um erro de permissão como ver o boletim de outro aluno, passa sem barulho. Ele compra tempo até a correção no código.

> [!atencao] Deixe o limite de pedidos perto do que importa
>
> Um limite geral folgado e um bem apertado no login valem mais do que um número só para tudo. Lembre do [NAT](/conceitos/nat): uma escola inteira pode chegar ao seu site com um único IP.
