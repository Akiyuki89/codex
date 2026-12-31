> [!definicao]
>
> O WordPress monta cada página na hora, com PHP e banco. A Cloudflare pode servir a página pronta e barrar os robôs que testam senhas. Esta receita junta os ajustes na ordem certa, para um blog ou site de empresa.

> [!analogia] O cartaz na porta da escola
>
> "Que dia começam as aulas?" A secretária respondia duzentas vezes por manhã. Aí colou um **cartaz na porta**, e sobrou tempo para quem tinha problema de verdade. A página pública é o cartaz. O painel do WordPress é a conversa na secretaria: essa não vai para a porta.

```animacao
cartaz-na-porta-da-escola-cloudflare
```

## A ordem

**Do zero ao pronto**

```fluxo
Certificado válido no servidor
Domínio na Cloudflare, modo Full (strict)
Ajuste do HTTPS no wp-config.php
Cache da página, com APO ou com regra
Proteção do login
Conferir deslogado e logado
```

## O laço, antes que ele apareça

O erro "redirecionamentos demais" é o mais comum desta dupla. No [modo Flexible](/conceitos/evitar-o-modo-flexible), a Cloudflare fala com o servidor sem HTTPS. O WordPress vê HTTP, manda para HTTPS, a Cloudflare volta por HTTP, e não acaba mais.

O remédio é o modo **Full (strict)**. Se há outro proxy no meio, conte ao WordPress qual era o endereço original, no `wp-config.php`, **antes** da linha que carrega o resto:

```php trecho do wp-config.php
if (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https') {
    $_SERVER['HTTPS'] = 'on';
}
define('WP_HOME', 'https://exemplo.com.br');
define('WP_SITEURL', 'https://exemplo.com.br');
```

## O cache da página

```ramos
Qual caminho?
Quero ligar e esquecer -> APO, com o plugin oficial
Não quero pagar no plano grátis -> uma Cache Rule
Tenho loja com carrinho -> APO, ou regra com muito cuidado
```

O [APO](/conceitos/wordpress-com-apo) custava US$ 5 por mês no plano grátis em dezembro de 2026 e vinha incluído do Pro para cima. O plugin limpa o cache quando você publica.

Pela [Cache Rule](/conceitos/cache-rules), a condição precisa **excluir** quem está logado:

```text condição da regra
(http.host eq "exemplo.com.br"
 and http.request.method eq "GET"
 and not starts_with(http.request.uri.path, "/wp-admin")
 and not starts_with(http.request.uri.path, "/wp-login")
 and not starts_with(http.request.uri.path, "/wp-json")
 and not http.cookie contains "wordpress_logged_in"
 and not http.cookie contains "wp-postpass"
 and not http.cookie contains "comment_author"
 and not http.cookie contains "woocommerce_items_in_cart")
```

Ação: **elegível para cache**, com validade na borda de uma hora.

## Testar a condição antes de confiar nela

Traduzi a mesma regra para JavaScript e montei os casos que mais dão problema:

```js regra.mjs
const caminhos = ["/wp-admin", "/wp-login", "/wp-json"];
const cookies = ["wordpress_logged_in", "wp-postpass", "comment_author", "woocommerce_items_in_cart"];
const guarda = ({ metodo = "GET", caminho, cookie = "" }) =>
  metodo === "GET" && !caminhos.some((c) => caminho.startsWith(c)) && !cookies.some((c) => cookie.includes(c));

const casos = [
  ["leitor comum", { caminho: "/receita-de-pudim/" }, true],
  ["leitor com cookie de estatística", { caminho: "/", cookie: "_ga=1" }, true],
  ["dona do blog, logada", { caminho: "/", cookie: "wordpress_logged_in_9=ana" }, false],
  ["tela de login", { caminho: "/wp-login.php" }, false],
  ["carrinho com um item", { caminho: "/loja/", cookie: "woocommerce_items_in_cart=1" }, false],
  ["envio de comentário", { metodo: "POST", caminho: "/wp-comments-post.php" }, false],
];
let falhas = 0;
for (const [nome, pedido, esperado] of casos) {
  const veio = guarda(pedido);
  if (veio !== esperado) falhas++;
  console.log(veio === esperado ? "ok " : "ERRO", nome.padEnd(34), veio ? "guarda" : "vai à origem");
}
console.log(falhas ? `${falhas} falhas` : "a regra faz o que promete");
```

```text casos da regra
ok  leitor comum                       guarda
ok  leitor com cookie de estatística   guarda
ok  dona do blog, logada               vai à origem
ok  tela de login                      vai à origem
ok  carrinho com um item               vai à origem
ok  envio de comentário                vai à origem
a regra faz o que promete
```

O terceiro caso é o que assusta. Sem a condição do cookie, a página da dona, **com a barra de administração**, poderia ser guardada e mostrada a todos.

## O login

Robôs testam senhas no `wp-login.php` o dia todo. Três camadas, da mais simples de pôr à mais forte:

1. [Limite de pedidos](/conceitos/limite-de-pedidos-na-cloudflare) em `/wp-login.php`: cinco por minuto por IP.
2. Desafio, por [regra do WAF](/conceitos/regras-proprias-do-waf), a quem vem de fora do país em que a equipe trabalha.
3. [Access](/conceitos/cloudflare-access) na frente de `/wp-admin` e do login: só passa quem confirma o e-mail da equipe. É gratuito para times pequenos.

Com a terceira, deixe livre o caminho `/wp-admin/admin-ajax.php`. Muitos temas o usam em páginas públicas.

O `xmlrpc.php` é uma porta antiga. Se você não usa o aplicativo do celular nem o Jetpack, bloqueie.

> [!nao] Atualize mesmo assim
>
> O WAF segura muito ataque conhecido a plugins, e às vezes a proteção chega antes da correção. Ele **não substitui** a atualização. Plugin abandonado deve sair do site.

## Conferir

```bash
curl -sI https://exemplo.com.br/ | grep -i cf-cache-status      # segunda vez: HIT
curl -sI https://exemplo.com.br/wp-login.php | grep -i cf-cache  # nunca HIT
```

Depois, na tela: abra o site logado e deslogado, faça um comentário, publique um texto e veja se ele aparece. Se há loja, vá até o pagamento.

> [!atencao] Público na porta, admin na secretaria
>
> Strict, HTTPS avisado, página guardada só para quem não tem cookie e login com camada própria.
