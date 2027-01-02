> [!definicao]
>
> **Cache de página** é guardar o HTML já montado e entregar a mesma cópia a todos os visitantes por um tempo curto. É a mudança que mais rende em um site de conteúdo.

> [!analogia] A capa fotocopiada
>
> Escrever a capa leva uma hora; tirar cópia, um segundo. Para mil leitores, escreva **uma** vez e copie. Só não entregue fotocópia do **bilhete pessoal** da Bia para todo mundo. Antes de copiar, olhe se é para todos.

```animacao
capa-fotocopiada-aws
```

## A medida

Uma página que leva 80 milissegundos para montar, 200 visitas, 20 por vez, com nginx e PHP reais:

```text Com e sem a cópia pronta
sem cópia   200 visitas em 4,0 s   páginas montadas: 200
com cópia   200 visitas em 0,5 s   páginas montadas: 1
```

O tempo cai muito, e o segundo número conta a história: **uma** montagem no lugar de 200. Na hora da TV, o banco nem percebe a multidão.

## A regra

```nginx site.conf
RUN cat ../../comum/wordpress/site.conf
```

O mapa `$pessoal` olha os cookies. Login, comentário ou carrinho? A página é feita na hora e **não** é guardada:

```text O mesmo endereço, duas pessoas
visitante: HIT  noticias
com login: BYPASS  ola, Bia
```

Mais duas linhas que salvam em dia ruim:

- **`fastcgi_cache_lock`**: a cópia venceu com cem pessoas esperando. Uma monta, e as outras aguardam a cópia nova.
- **`fastcgi_cache_use_stale`**: se o PHP ou o banco falhar, o visitante recebe a página de um minuto atrás, e não um erro. O site parece no ar **com o banco fora**.

## Por que 60 segundos

Curto o bastante para a correção de um erro aparecer logo. Longo o bastante para o pico virar uma montagem por minuto em cada máquina. Alguns plugins apagam a cópia certa quando um texto é publicado; comece sem eles.

## O CloudFront por cima

| Caminho | Na borda | Cookies vão à origem? |
|---|---|---|
| `/wp-content/*`, `/wp-includes/*` | um ano, pela versão no endereço | não |
| `/wp-admin/*`, `/wp-login.php` | nunca | todos |
| o resto | respeita o que a origem mandar, até 60 s | só os de login e comentário |

A última linha é delicada. Se o CloudFront guardar a página **sem olhar** o cookie de login, o redator vê a versão dos visitantes. E o contrário é pior: o visitante vê a barra de administração de alguém. Coloque esses cookies na chave do cache.

## As imagens

A foto sai do celular com 4.000 pontos de largura e 5 MB. No site, aparece com 800. Três medidas:

1. O WordPress já gera tamanhos menores ao receber a foto; confira se o tema os usa (`srcset`).
2. Um plugin ou uma função converte para WebP ou AVIF.
3. O navegador só busca as de baixo quando a pessoa rola a página (`loading="lazy"`, que o WordPress já coloca).

## Duas portas fechadas

O painel aceita arquivos. Se um dia entrar um `foto.php` disfarçado, ele **não pode rodar**:

```text Pedir um .php na pasta de fotos
foto.php enviada pelo painel: 403
```

E o `xmlrpc.php`, uma porta antiga do WordPress muito usada para adivinhar senhas, responde 403. Em cima disso, o [WAF](/conceitos/aws-waf) tem um grupo de regras pronto para WordPress e outro que limita tentativas em `/wp-login.php`.

A seguir, [atualizar, copiar e restaurar](/conceitos/wordpress-na-aws-atualizar-copiar-e-restaurar).

> [!atencao] Testar sempre logado
>
> A equipe inteira usa o site com login e acha lento, ou vê tudo certo e não percebe que o visitante recebe uma página velha. Teste em uma janela anônima, e olhe o cabeçalho `X-Cache`: `HIT` é cópia, `BYPASS` é pessoal, `MISS` é a primeira.
