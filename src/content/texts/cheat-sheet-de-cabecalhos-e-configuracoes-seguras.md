> [!definicao]
>
> Uma **configuração segura** é o conjunto de ajustes que tira do programa o que ele não precisa oferecer. Aqui estão os blocos que mais se repetem, com o **porquê** de cada linha.

> [!analogia] Os ajustes do banco e dos espelhos
>
> Antes de ligar o carro, a pessoa arruma o banco, os três espelhos e o cinto. Leva um minuto, sempre na mesma ordem. O carro anda sem isso, e é por andar que muita gente só lembra do espelho na hora de mudar de faixa.

```animacao
ajustes-do-banco
```

## Cabeçalhos de um site

| Cabeçalho | Valor para começar | Para quê |
| --- | --- | --- |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` | só HTTPS, por um ano |
| `Content-Security-Policy` | `default-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'` | de onde a página pode carregar coisas |
| `X-Content-Type-Options` | `nosniff` | o navegador não adivinha o tipo |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | não entregar o endereço completo a outros sites |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` | desligar o que a página não usa |
| `Cross-Origin-Opener-Policy` | `same-origin` | isola a janela de outras |
| `X-Frame-Options` | `DENY` | o mesmo que `frame-ancestors`, para navegador antigo |

Dois que se **tiram**: `Server` com versão e `X-Powered-By`. E o velho `X-XSS-Protection` não deve ser usado: remova, ou mande `0`.

Cuidados:

- **HSTS**: comece com `max-age=300`, suba aos poucos. Com `includeSubDomains`, um subdomínio sem HTTPS para de abrir;
- **CSP**: comece com `Content-Security-Policy-Report-Only`, leia os avisos por uma semana, e só então valha.

## No Nginx

```text seguro.conf
server_tokens off;

server {
    listen 127.0.0.1:8443 ssl;
    server_name portal.escola.example;
    root pag;

    ssl_certificate     certo.crt;
    ssl_certificate_key certo.key;
    ssl_protocols TLSv1.2 TLSv1.3;

    client_max_body_size 5m;

    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header Content-Security-Policy "default-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;

    location ~ /\.(?!well-known) { return 404; }
}
```

O `always` manda o cabeçalho também nas páginas de erro. E a armadilha antiga: um `add_header` dentro de um `location` **apaga** todos os herdados.

Conferindo de fora:

```text saída
HTTP/1.1 200 OK
Server: nginx
Content-Type: text/html
Strict-Transport-Security: max-age=31536000; includeSubDomains
Content-Security-Policy: default-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
---
/.env responde 404
TLS 1.1: recusado
```

## Cookie de sessão

```text
Set-Cookie: __Host-sessao=…; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=28800
```

| Parte | Efeito |
| --- | --- |
| `__Host-` | o navegador exige `Secure`, `Path=/` e nenhum `Domain` |
| `Secure` | só viaja por HTTPS |
| `HttpOnly` | JavaScript não lê |
| `SameSite=Lax` | não vai junto em pedidos vindos de outro site, salvo ao seguir um link |
| `Max-Age` | vence sozinho |

## SSH

```text sshd_seguro.conf
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
AllowGroups ssh-permitido
MaxAuthTries 3
LoginGraceTime 30
X11Forwarding no
AllowAgentForwarding no
ClientAliveInterval 300
```

Salve em `/etc/ssh/sshd_config.d/10-seguro.conf`. Antes de recarregar, pergunte ao próprio programa o que ele entendeu:

```bash
sudo sshd -t && sudo sshd -T | grep -E 'permitroot|passwordauth|maxauth|allowgroups'
```

```text saída
maxauthtries 3
permitrootlogin no
passwordauthentication no
allowgroups ssh-permitido
```

E a regra de ouro: **mantenha a sessão atual aberta** e teste em outra janela. Coloque a sua conta no grupo antes. Quem esquece fica do lado de fora.

## Contêiner

```yaml compose.yaml
services:
  portal:
    image: escola/portal@sha256:...   # versão fixada
    user: "10001:10001"
    read_only: true
    tmpfs: [/tmp]
    cap_drop: [ALL]
    security_opt: ["no-new-privileges:true"]
    ports: ["127.0.0.1:8080:8080"]    # só a própria máquina
    mem_limit: 256m
    pids_limit: 100
```

A linha das portas é a que mais surpreende: `8080:8080` abre para **todas** as interfaces, e o Docker costuma passar na frente das regras do firewall da máquina.

## Banco de dados

- [ ] Escuta só na rede interna.
- [ ] A aplicação usa conta **sem** poder de criar ou apagar tabelas.
- [ ] TLS obrigatório entre os dois.
- [ ] Cópia cifrada e restauração testada.

## Conferir sempre

- [ ] De fora, com `curl -sI`, na página normal **e** na de erro.
- [ ] Depois de cada publicação, por um teste automático.
- [ ] No Mozilla Observatory, se o site for público e seu.

> [!nao] O que rodei
>
> O Nginx e o `sshd -T` rodaram em contêiner, com certificado de teste. O bloco do Compose não foi executado aqui.

> [!atencao] Uma mudança por vez
>
> Aplicar os sete cabeçalhos juntos e quebrar o site ensina só a desfazer. Um por dia, começando pelo `nosniff`, termina em uma semana sem susto.

## Fontes

- [OWASP: cabeçalhos HTTP](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html)
- [MDN: Set-Cookie](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie)
- [OpenSSH: sshd_config](https://man.openbsd.org/sshd_config)
