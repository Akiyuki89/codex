> [!definicao]
>
> Os **nameservers** são os servidores que respondem às perguntas sobre o seu domínio. Trocar os nameservers é avisar ao mundo: "a partir de agora, quem responde por mim é a Cloudflare".

> [!analogia] A placa na loja antiga
>
> A loja mudou de telefone. Quem controla a **lista telefônica** é que precisa saber. Você liga para lá, informa o número novo e pronto. Durante um dia, algumas pessoas ainda usam a lista velha que têm em casa.

```animacao
lista-telefonica-nova-cloudflare
```

## Quem manda no quê

| Papel | Exemplo | O que guarda |
| --- | --- | --- |
| **Registrador** | Registro.br, GoDaddy | De quem é o domínio e quais são os nameservers |
| **DNS** | Cloudflare | Para onde vai cada nome |
| **Hospedagem** | Seu servidor | As páginas |

A troca acontece no **registrador**. Procurar esse botão na hospedagem é o engano clássico.

## Antes: DNSSEC

O [DNSSEC](/conceitos/dnssec) coloca uma assinatura nas respostas do domínio. Se ele está ligado no provedor antigo e você troca os nameservers, as respostas novas chegam **sem a assinatura esperada**, e o domínio some da internet para muita gente.

**A ordem que não derruba o site**

```fluxo
Desligue o DNSSEC no registrador
Espere a mudança valer, de preferência um dia
Troque os nameservers
Espere a zona ficar Active
Ligue o DNSSEC pela Cloudflare
```

## A troca

A Cloudflare mostra dois nomes na página **Overview** do domínio. Eles são escolhidos por ela, e não dá para pedir outros no plano comum. Parecem com isto:

```text exemplo
ana.ns.cloudflare.com
leo.ns.cloudflare.com
```

**No registrador**

```fluxo
Entre na sua conta e abra o domínio
Procure Nameservers, Servidores DNS ou Alterar servidores
Apague os nomes antigos, todos
Copie e cole os dois da Cloudflare
Salve
```

Copie e cole. Uma letra errada e o domínio não responde.

## Esperar sem sofrer

O registrador e a internet levam de minutos a **24 horas** para usar a lista nova. A Cloudflare confere de tempos em tempos e manda um e-mail quando a zona fica **Active**.

Enquanto isso, parte dos visitantes usa o DNS antigo e parte usa o novo. Se os registros são iguais nos dois, ninguém percebe. Por isso a [conferência](/conceitos/adicionar-dominio-na-cloudflare) veio antes.

Para perguntar quem responde agora:

```bash
dig NS cloudflare.com @1.1.1.1 +noall +answer
```

```text saída (o segundo número muda)
cloudflare.com. 86400 IN NS ns3.cloudflare.com.
cloudflare.com. 86400 IN NS ns4.cloudflare.com.
cloudflare.com. 86400 IN NS ns5.cloudflare.com.
cloudflare.com. 86400 IN NS ns6.cloudflare.com.
cloudflare.com. 86400 IN NS ns7.cloudflare.com.
```

Troque `cloudflare.com` pelo seu domínio. Quando aparecerem os seus dois nomes, a troca chegou àquele servidor.

## Continua pendente depois de um dia

| O que conferir | Por quê |
| --- | --- |
| Sobrou um nameserver antigo na lista | Só os da Cloudflare podem ficar |
| Um nome com erro de digitação | Ele não existe, e a conferência falha |
| Você mudou no lugar errado | Foi na hospedagem, e não no registrador |
| Domínio readicionado | A Cloudflare dá um **par novo**. Use o atual |

> [!nao] Deixar um nameserver antigo "por garantia"
>
> Com três nomes, parte das pessoas recebe respostas do provedor velho. O site funciona para uns e falha para outros, o defeito mais chato de achar.

> [!atencao] Baixe o tempo antes
>
> Um dia antes da troca, reduza o [TTL](/conceitos/ttl-e-propagacao) dos registros no provedor antigo para 300 segundos. Se precisar corrigir algo no meio do caminho, a correção chega em minutos.
