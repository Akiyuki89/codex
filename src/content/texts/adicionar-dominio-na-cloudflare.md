> [!definicao]
>
> **Adicionar um domínio** é apresentar o seu endereço à Cloudflare. Ela cria uma **zona**, a pasta com todas as configurações daquele domínio, e tenta copiar os registros de DNS que já existem.

> [!analogia] A mudança de casa
>
> A empresa de mudança passa antes e faz um **inventário**: sofá, geladeira, cama. Ela é boa, e mesmo assim esquece a caixa no fundo do armário. Quem confere a lista é **você**, antes de o caminhão sair.

```animacao
inventario-da-mudanca-cloudflare
```

## Do que você precisa

- Uma conta na Cloudflare.
- Um domínio registrado, como `exemplo.com.br`. Se ainda não tem, dá para [comprar na própria Cloudflare](/conceitos/registrar-dominio-na-cloudflare), dependendo da terminação.
- A senha do lugar onde o domínio foi comprado, o **registrador**. No Brasil costuma ser o Registro.br.

## Passo a passo

**Adicionar o domínio**

```fluxo
Abra Domains no painel
Selecione Onboard a domain
Digite o domínio sem www, como exemplo.com.br
Peça a busca automática de registros
Escolha o plano Free
Confira a lista de registros
Anote os dois nameservers que aparecerem
```

Digite o domínio **raiz**, sem `www` e sem `https://`. Os subdomínios, como `blog.exemplo.com.br`, entram depois, dentro da mesma zona.

## A conferência

A busca automática testa nomes comuns, como `www` e `mail`. Um nome diferente, como `loja1900`, pode passar batido. Abra o painel do provedor antigo ao lado e compare:

- [ ] O registro da raiz, `exemplo.com.br`
- [ ] O `www`
- [ ] Os subdomínios: blog, loja, api, app
- [ ] O e-mail: registros `MX` e os textos SPF, DKIM e DMARC
- [ ] Verificações de outros serviços, quase sempre registros `TXT`

O esquecido mais doloroso é o `MX`: o site abre normalmente e o **e-mail para de chegar**, sem erro na tela.

Quer ver o que está publicado hoje? Pergunte com o `dig`. Aqui, um exemplo com um domínio da própria Cloudflare:

```bash
dig +short cloudflare.com A
dig +short cloudflare.com NS
```

```text saída
104.16.132.229
104.16.133.229
ns3.cloudflare.com.
ns4.cloudflare.com.
ns5.cloudflare.com.
ns6.cloudflare.com.
ns7.cloudflare.com.
```

A primeira pergunta mostra os endereços do site. A segunda mostra quem responde pelo DNS do domínio.

## Zona e conta

| | O que guarda |
| --- | --- |
| **Perfil** | Você: e-mail, idioma, segunda etapa de login |
| **Conta** | Cobrança, membros, Workers, listas |
| **Zona** | Um domínio: DNS, cadeado, cache, regras |

Mudar uma regra em uma zona não afeta as outras, mesmo na mesma conta.

## E agora?

A zona fica com o aviso **Pending Nameserver Update**. Ela existe, e ninguém a usa ainda. O visitante continua indo pelo caminho antigo até você [trocar os nameservers](/conceitos/trocar-os-nameservers).

No plano Free, uma zona parada nesse estado por **28 dias** é apagada sozinha. Se acontecer, é só adicionar de novo.

> [!sim] Tire uma foto da lista antiga
>
> Exporte ou copie todos os registros do provedor antigo para um arquivo. É o seu seguro se faltar algum.

> [!nao] Cancelar a hospedagem antiga achando que o site se mudou
>
> O domínio veio, o site não. As páginas continuam no servidor de sempre.

> [!atencao] Domínio que já esteve em outra conta
>
> Se o painel recusar o domínio, talvez ele esteja ativo na conta de uma agência antiga. Quem está com ele precisa removê-lo, ou você prova a posse trocando os nameservers para os que a sua conta recebeu.
