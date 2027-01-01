> [!definicao]
>
> **Cookie** é um texto pequeno que o navegador guarda e **envia sozinho** ao site em cada pedido. É assim que o servidor reconhece você na segunda página.

> [!analogia] A pulseira da festa
>
> Na entrada você recebe uma **pulseira**. A cada bar, só mostra o braço: ninguém pergunta o seu nome outra vez. Quem põe e quem confere é a **festa**. Se alguém copiar a sua pulseira, entra como se fosse você. Por isso ela tem lacre.

```animacao
pulseira-da-festa-js
```

## Pelo JavaScript

```html cookie.html
<script>
  document.cookie = 'tema=escuro; max-age=31536000; path=/; samesite=lax'
  document.cookie = 'idioma=pt; path=/'
  console.log(document.cookie)

  const ler = (nome) =>
    document.cookie.split('; ').find((c) => c.startsWith(`${nome}=`))?.split('=')[1]
  console.log(ler('tema'), ler('nada'))

  document.cookie = 'idioma=; max-age=0; path=/'
  console.log(document.cookie)
</script>
```

O resultado:

```text saída
tema=escuro; idioma=pt
escuro undefined
tema=escuro
```

É uma interface estranha: **atribuir** acrescenta um cookie, e não apaga os outros. Para remover, grava-se de novo com validade zero.

Há uma versão moderna, `cookieStore`, com `await cookieStore.set(...)` e `get(...)`. Confira a compatibilidade.

## O que o JavaScript não vê

```html sessao.html
<script>
  console.log('visíveis:', document.cookie)
</script>
```

Aqui o **servidor** criou dois cookies, e um deles com `HttpOnly`. Depois a página fez um pedido:

```text saída
visíveis: tema=claro
o servidor recebeu: sessao=abc123; tema=claro
```

O JavaScript só enxerga o tema. A sessão foi **enviada** ao servidor mesmo assim. É o que se quer: se um código malicioso entrar na página, ele não consegue ler a pulseira.

## As três proteções

| Atributo | Protege de |
| --- | --- |
| `HttpOnly` | Um script da página ler o cookie |
| `Secure` | Ele viajar por uma conexão sem criptografia |
| `SameSite=Lax` | Outro site disparar pedidos em seu nome |

Todo cookie de sessão deve ter os três, e quem os põe é o servidor.

| | Cookie | localStorage |
| --- | --- | --- |
| Tamanho | Cerca de 4 KB cada | Cerca de 5 MB |
| Vai ao servidor | Sempre | Nunca |
| Validade | Você define | Sem fim |

> [!nao] O aviso de cookies
>
> A LGPD pede consentimento para cookies de publicidade e rastreio. Os **necessários**, como o da sessão e o do carrinho, dispensam o aviso de aceite, embora devam constar na política de privacidade.

> [!atencao] Não encha de cookies
>
> Eles vão em **todos** os pedidos, até nos de imagem. Dez cookies grandes deixam cada clique mais pesado. O que o servidor não usa pertence ao `localStorage`.
