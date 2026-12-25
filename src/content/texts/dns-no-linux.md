> [!definicao]
>
> O **DNS** é o catálogo de endereços da internet. Traduz nomes, como `google.com`, em IPs.

Quando um serviço falha, "sempre é culpa do DNS". Vale saber investigar.

## O caminho da resolução

```animacao
caminho-do-dns
```

Quem consulta o `/etc/hosts` é a biblioteca de resolução usada pelos programas, e não o kernel. A ordem está em `/etc/nsswitch.conf`, na linha `hosts: files dns`: primeiro o arquivo, depois o DNS.

No Ubuntu, o `/etc/resolv.conf` costuma apontar para `127.0.0.53`. É o **systemd-resolved**, um serviço local com cache. `resolvectl status` mostra os servidores de verdade.

## Tipos de registro

- **A e AAAA:** o IPv4 e o IPv6 do nome.
- **CNAME:** apelido para outro nome.
- **NS:** servidores que respondem pelo domínio.
- **MX:** servidores que recebem os e-mails.
- **TXT:** texto livre. Usado em verificações e na segurança de e-mail.

## Investigar

```bash
dig +short exemplo.com            # só o IP
dig exemplo.com MX                # outro tipo de registro
dig @1.1.1.1 exemplo.com          # pergunta a um servidor específico
dig +trace exemplo.com            # segue desde os servidores raiz
getent hosts exemplo.com          # resolve como os programas resolvem
```

> [!atencao] dig e a sua aplicação podem discordar
>
> O `dig` pergunta direto ao DNS e **ignora** o `/etc/hosts`. O `getent` segue o mesmo caminho dos programas. Se os dois derem respostas diferentes, veja o `/etc/hosts`.

## Mudei o DNS e nada mudou

Cada resposta vale por um tempo, o **TTL**. Até ele acabar, os servidores continuam entregando a versão antiga.

- **Antes da mudança:** diminua o TTL, por exemplo para 300 segundos, e espere o antigo vencer.
- **Depois:** compare a resposta do servidor oficial (`dig @ns1...`) com a do seu.
- **Cache local:** limpe com `sudo resolvectl flush-caches`.

> [!sim] Testar antes de trocar o DNS
>
> `curl --resolve exemplo.com:443:203.0.113.10 https://exemplo.com` acessa o servidor novo com o nome certo, sem mexer em nada.
