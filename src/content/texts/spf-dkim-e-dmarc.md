> [!definicao]
>
> O e-mail nasceu sem conferir o remetente: qualquer servidor pode **dizer** que é a sua escola. **SPF**, **DKIM** e **DMARC** são registros públicos no [DNS](/conceitos/dns) que permitem ao destinatário **conferir**.

> [!analogia] O presente da avó
>
> A avó combinou três coisas com o neto. “Presente meu só chega pela **tia Lu** ou pelo **Correio**.” É a lista. “Vai com um **laço** que só eu sei dar. Se estiver desfeito, alguém mexeu.” É o laço. “E, se o **nome na etiqueta** for o meu e faltarem os dois, **não abra**, e me conta quem trouxe.” É a instrução. Sem a terceira, o neto percebe o laço torto e abre **mesmo assim**.

```animacao
presente-da-avo-cy
```

## Os três

| | Confere | Fica fraco quando |
| --- | --- | --- |
| **SPF** | O servidor que entregou está na lista? | A mensagem é encaminhada |
| **DKIM** | A assinatura bate com a chave no DNS? | Uma lista altera o texto |
| **DMARC** | Algum dos dois passou **e** é do domínio que a pessoa **vê**? | A política está só em “observar” |

O DMARC amarra tudo ao endereço que aparece na tela. Desde maio de 2026 ele é um padrão oficial da IETF, a [RFC 9989](https://www.rfc-editor.org/rfc/rfc9989.html).

## O laço, na prática

Assinamos uma mensagem fictícia com DKIM e mexemos nela de dois jeitos:

```text saída
como saiu        : True
corpo mudado     : False
remetente mudado : False
```

Trocar “sala 4” por “sala 9” bastou. É uma [assinatura digital](/conceitos/assinatura-digital) comum: a chave privada fica no servidor de e-mail, e a pública, no DNS.

## Lendo registros de verdade

O domínio `example.com` não envia e-mail, e diz isso:

```text saída
$ dig +short TXT example.com
"v=spf1 -all"

$ dig +short TXT _dmarc.example.com
"v=DMARC1;p=reject;sp=reject;adkim=s;aspf=s"
```

“Ninguém envia por mim. Se chegar algo, **recuse**, inclusive dos subdomínios.” Faça o mesmo em **todo** domínio seu que não manda mensagens.

Para o portal fictício, que usa um serviço de envio:

```text registros.txt
portal.example.                  TXT  "v=spf1 include:_spf.servico.example -all"
escola1._domainkey.portal.example. TXT  "v=DKIM1; k=rsa; p=MIIBIjANBg..."
_dmarc.portal.example.           TXT  "v=DMARC1; p=none; rua=mailto:dmarc@portal.example"
```

## De observar a recusar

**Sem perder e-mail bom**

```fluxo
Liste quem envia: escola, boletim, cobrança, formulário
Publique SPF e DKIM para cada um
DMARC em p=none, com relatórios
Leia os relatórios por 2 a 4 semanas
Corrija quem ficou de fora
p=quarantine, e depois p=reject
```

A RFC faz um aviso para quem chega ao `reject`: tenha **DKIM** em tudo, e não só SPF, e leia os relatórios antes. Pessoas que escrevem para listas de discussão podem ter mensagens boas recusadas.

O `rua` pede relatórios diários dos provedores. É neles que aparece aquele sistema de cobrança que ninguém lembrava.

Google e Microsoft já **recusam** mensagens em grande volume sem autenticação. Isso transformou o assunto em questão de entrega, além de segurança.

- [ ] Existe **um** registro SPF por domínio, com até dez consultas de DNS
- [ ] Chave DKIM de 2048 bits, trocada de tempos em tempos
- [ ] DMARC em `reject` nos domínios parados, hoje mesmo
- [ ] Alguém lê os relatórios
- [ ] Subdomínios antigos foram revistos

> [!nao] Parar em p=none
>
> É a etapa de medir. Muita gente publica, marca como feito e esquece. Nessa política, a mensagem falsa **chega** do mesmo jeito.

> [!atencao] O que isso não resolve
>
> Um domínio **parecido**, com uma letra trocada, pode ter os três registros perfeitos. E uma conta sua, invadida, envia mensagens legítimas aos olhos de todos. Por isso continuam valendo [MFA forte](/conceitos/mfa-e-passkeys) e confirmar por telefone pedidos de dinheiro.
