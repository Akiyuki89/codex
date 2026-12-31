> [!definicao]
>
> Um **erro de DNS** acontece quando o nome não vira endereço, ou vira o endereço errado. O navegador nem chega a falar com o servidor.

> [!analogia] A encomenda que não chega
>
> Há três suspeitos: o **endereço não existe**, o endereço está **errado**, ou está certo e **ninguém atendeu a porta**. Só o terceiro é problema da casa. Descobrir qual dos três economiza a tarde.

```animacao
encomenda-perdida-cloudflare
```

## Do sintoma à causa

| O que aparece | Causa provável | Conserto |
| --- | --- | --- |
| `DNS_PROBE_FINISHED_NXDOMAIN` | O registro não existe | Crie o registro do nome digitado |
| Só funciona com `www`, ou só sem | Falta uma das duas linhas | Crie `@` e `www` |
| `SERVFAIL` no `dig` | DNSSEC antigo no registrador | Veja [DNSSEC](/conceitos/dnssec) |
| Abre para você, não para o colega | Resposta velha guardada | Espere o [TTL](/conceitos/ttl-e-propagacao) |
| Error 1000 ou 1001 | Registro aponta para a própria Cloudflare, ou para um nome sem endereço | Veja [Erro 1000 e parentes](/conceitos/erro-1000-da-cloudflare) |
| Erro 52x | O DNS está certo. O servidor não atende | Veja [erros 520 a 526](/conceitos/erros-520-a-526) |
| O site abre, o e-mail não chega | `MX` faltando ou nome do e-mail na nuvem laranja | Confira abaixo |

## As três perguntas

**1. O que o meu nameserver diz?** É a verdade oficial.

```bash
dig +short www.cloudflare.com @ns3.cloudflare.com
```

```text saída
104.16.123.96
104.16.124.96
```

**2. O que o mundo está vendo?** Pergunte a um resolvedor público.

```bash
dig www.cloudflare.com @1.1.1.1 | grep status
```

```text saída (o id muda a cada pergunta)
;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 12345
```

`NOERROR` é "perguntei e deu certo". `NXDOMAIN` é "não existe". `SERVFAIL` é "tentei e falhei".

**3. Quem manda no domínio?**

```bash
dig +short NS cloudflare.com
```

Troque pelos seus nomes. Se a resposta 1 está certa e a 2 está errada, é só esperar. Se a 1 está errada, conserte o registro. Se a 3 mostra outra empresa, os [nameservers](/conceitos/trocar-os-nameservers) não são os da Cloudflare.

## O painel não deixa criar

A mensagem fala de registro com o **mesmo nome**. As combinações proibidas:

```ramos
Já existe um registro em loja
É um CNAME, e eu quero criar um A -> Apague o CNAME primeiro
É um A, e eu quero criar um CNAME -> Apague o A primeiro
É um A, e eu quero outro A -> Pode
É um A, e eu quero um TXT -> Pode
```

Às vezes o nome já é usado por um [Worker](/conceitos/dominios-e-rotas-de-workers) ou outro produto. Nesse caso, remova o domínio lá.

## O e-mail parou

- [ ] Existe um registro `MX` na raiz?
- [ ] O nome citado no `MX` tem um registro `A`?
- [ ] Esse nome está na nuvem **cinza**?
- [ ] Há um `TXT` de SPF, e só um?
- [ ] O `CNAME` do DKIM está cinza e sem [achatamento](/conceitos/cname-na-raiz-do-dominio)?

> [!sim] Anote antes de mexer
>
> Copie o valor atual antes de trocar. Metade dos consertos piora o caso, e a cópia deixa você voltar ao ponto de partida.

> [!nao] Apagar e recriar a zona
>
> Você perde regras, certificados e recebe **nameservers novos**, o que obriga outra troca no registrador. Quase nunca é a solução.

> [!atencao] A Cloudflare às vezes diz "sem resposta" em vez de "não existe"
>
> Com DNSSEC ligado, ela responde `NOERROR` **vazio** para nomes que não existem. Então olhe se veio um endereço, e não só a palavra do `status`.
