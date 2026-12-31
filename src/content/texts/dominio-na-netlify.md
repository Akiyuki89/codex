> [!definicao]
>
> **Conectar um domínio** é fazer o seu nome apontar para o projeto na Netlify. Existem dois caminhos: mudar **dois registros** ou entregar **todo o DNS** para ela.

> [!analogia] Mudar de casa e avisar
>
> Você pode deixar um aviso em **cada lugar** que manda carta, ou pedir ao correio que **cuide de tudo**. No primeiro, você controla cada aviso. No segundo, tem menos trabalho.

```animacao
aviso-de-mudanca-netlify
```

## Caminho 1: dois registros

1. No projeto, abra a gestão de domínios e adicione `exemplo.com`.
2. No painel onde você comprou o domínio, crie:

| Nome | Tipo | Valor |
| --- | --- | --- |
| `www` | `CNAME` | `recados.netlify.app` |
| `@` (raiz) | `ALIAS` ou `ANAME` | `apex-loadbalancer.netlify.com` |
| `@`, se não houver ALIAS | `A` | `75.2.60.5` |

3. Escolha qual é o endereço **principal**. O outro redireciona sozinho.
4. Espere e confira:

```bash
dig +short www.exemplo.com
```

## Caminho 2: DNS na Netlify

A Netlify mostra quatro servidores de nome. Você troca os do registrador por eles, e a partir daí cria os registros no painel da Netlify.

Antes de trocar, **copie todos os registros atuais**, principalmente os `MX` do e-mail. O que você não recriar deixa de existir.

## O cadeado

Com o DNS certo, a Netlify pede o certificado ao Let's Encrypt e ativa o HTTPS. Não há arquivo para instalar nem data para lembrar.

> [!sim] Prefira www como principal
>
> O CNAME acompanha mudanças de endereço da plataforma. O registro A fica preso a um número.

> [!nao] Criar registro A e CNAME para o mesmo nome
>
> O DNS não aceita os dois juntos. Apague o antigo antes.

> [!atencao] O certificado não sai?
>
> Procure um registro **CAA** no domínio. Ele diz quais empresas podem emitir certificado, e pode estar barrando o Let's Encrypt.
