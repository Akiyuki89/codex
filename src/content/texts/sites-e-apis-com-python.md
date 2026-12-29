> [!definicao]
>
> Programas conversam com sites pelo mesmo HTTP do navegador. Em Python, a biblioteca mais usada é a **requests**. Para a defesa, isso rende **verificadores**: um script que toda manhã confere se o certificado vai vencer e se as proteções continuam lá.

> [!analogia] O motoboy com hora para voltar
>
> Você manda um **motoboy** buscar um documento. Diz o endereço exato, pede para conferir o **crachá** de quem entrega e combina: “se em **meia hora** não resolver, volte”. Sem isso, ele pode esperar a tarde toda na porta, ou voltar feliz com um envelope de **outra** empresa. E ele precisa contar se voltou de mãos vazias.

```animacao
motoboy-com-prazo-cy
```

## O verificador

```py confere_site.py (trechos)
ESPERADOS = {
    "strict-transport-security": "max-age=",
    "content-security-policy": "default-src",
    "x-content-type-options": "nosniff",
}


def dias_do_certificado(nome: str, porta: int) -> int:
    contexto = ssl.create_default_context(cafile=CA)
    with socket.create_connection((nome, porta), timeout=5) as s:
        with contexto.wrap_socket(s, server_hostname=nome) as tls:
            fim = ssl.cert_time_to_seconds(tls.getpeercert()["notAfter"])
    return int((fim - time.time()) // 86400)
```

E o pedido, com cada cuidado no seu lugar:

```py
    try:
        dias = dias_do_certificado(alvo.hostname, alvo.port or 443)
        r = requests.get(endereco, timeout=(3, 5), allow_redirects=False)
        r.raise_for_status()
    except (OSError, requests.RequestException) as e:
        print("NÃO CONFERI:", type(e).__name__, e, file=sys.stderr)
        return 2
```

Montamos um portal HTTPS em `localhost`, com uma autoridade certificadora de laboratório:

```text primeira conferência
ok    certificado: 59 dias
ok    strict-transport-security
FALTA content-security-policy
ok    x-content-type-options
```

Arrumamos o cabeçalho e trocamos o certificado por um quase vencido:

```text segunda conferência
FALTA certificado: 8 dias
ok    strict-transport-security
ok    content-security-policy
ok    x-content-type-options
```

Ele avisa com 15 dias de folga. É muito melhor do que descobrir pelo telefone.

## O erro que ninguém deve “resolver”

Sem informar a autoridade do laboratório, o Python recusou:

```text
SSLCertVerificationError […] certificate verify failed: unable to get local issuer certificate
```

A internet está cheia da resposta `verify=False`. Ela **desliga a proteção**: o programa passa a aceitar qualquer um no meio do caminho. O certo é dizer em quem confiar:

```bash
export REQUESTS_CA_BUNDLE=/lab/web/ca/ca.crt
```

## Tempo máximo, sempre

A `requests` **não** tem prazo padrão. Contra um servidor que aceita e fica mudo, o programa esperaria sem fim. Com `timeout=(3, 2)`, três segundos para conectar e dois para cada leitura:

```text
ReadTimeout 2.0 s
```

## Pedir com um token

```py avisos.py
import os
import requests

with requests.Session() as s:
    s.headers["Authorization"] = f"Bearer {os.environ['PORTAL_TOKEN']}"
    r = s.get("https://localhost:8443/api/avisos", timeout=(3, 5))
    r.raise_for_status()
    avisos = r.json()

if not isinstance(avisos, list):
    raise SystemExit("resposta fora do combinado")
for a in avisos:
    print(a["id"], a["titulo"])
```

```text
1 Prova na sexta
2 Biblioteca fechada
```

Com um token velho, `401 Client Error: Unauthorized`. Sem o token, `KeyError: 'PORTAL_TOKEN'`. Nos dois casos ele **para**. Sem o `raise_for_status`, o `401` seguiria adiante como se fosse uma lista.

## Quando o endereço vem de outra pessoa

**Modelo mental.** O seu servidor aceita um link, “a foto do meu perfil está aqui”, e vai buscar. Só que ele está **dentro** da sua rede e alcança o que o visitante não alcança. É o **SSRF**.

**Como aparece.** O servidor faz pedidos a endereços internos que nunca procurou antes.

**Como corrigir.** Compare com uma lista de destinos, pelo nome **exato**:

```py destino.py
PERMITIDOS = {"api.portal.example", "fotos.portal.example"}


def destino_permitido(url: str) -> bool:
    partes = urlsplit(url)
    return partes.scheme == "https" and partes.hostname in PERMITIDOS and partes.port in (None, 443)
```

```text
True https://api.portal.example/avisos
False http://api.portal.example/avisos
False https://api.portal.example.outro.example/
False https://127.0.0.1/
```

A terceira linha **começa** com o nome certo e pertence a outra pessoa. Por isso não use `startswith`. Desligue também os redirecionamentos, e feche a saída no firewall.

- [ ] Tempo máximo em todos os pedidos
- [ ] Nenhum `verify=False` no projeto
- [ ] Token fora do código e dos logs
- [ ] Tamanho da resposta limitado, quando ela vem de fora

> [!nao] Tentar de novo sem parar
>
> Se o outro lado caiu, mil tentativas por segundo não ajudam. Espere um pouco mais a cada vez, desista depois de algumas, e respeite o cabeçalho `Retry-After`.

> [!atencao] Confira só o que é seu
>
> Ler um cabeçalho parece inofensivo, e uma visita comum é. Um robô que visita o site dos outros o dia inteiro é outra história. Rode o verificador nos **seus** endereços, ou com autorização.
