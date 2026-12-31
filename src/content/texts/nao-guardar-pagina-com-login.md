> [!definicao]
>
> Uma página de quem **fez login** é de uma pessoa só. Se ela entrar em um cache compartilhado, o **próximo visitante recebe a conta alheia**. Este artigo mostra como fechar essa porta.

> [!analogia] O cabide da lavanderia
>
> A lavanderia entrega pela **ficha**. Se todas as fichas disserem só "camisa branca", o segundo cliente leva a camisa do primeiro, com a carteira no bolso. O atendente não fez nada errado: **a ficha não dizia de quem era**.

```animacao
camisa-trocada-cloudflare
```

## Vendo o erro

A origem mostra o saldo de quem está no cookie. O proxy de brinquedo tem uma regra ruim: guardar **tudo**, com tempo fixo.

```js origem.js
import http from "node:http";
const contas = { ana: "R$ 5.210", bruno: "R$ 34" };

http.createServer((q, r) => {
  const nome = q.headers.cookie?.match(/sessao=(\w+)/)?.[1];
  r.end(nome ? `Conta de ${nome}: ${contas[nome]}\n` : "Entre na sua conta\n");
}).listen(4612, "127.0.0.1");
```

```text com a regra ruim
ana    -> Conta de ana: R$ 5.210
bruno  -> Conta de ana: R$ 5.210
?      -> Conta de ana: R$ 5.210
```

O Bruno recebeu a conta da Ana, e alguém sem login também. Nenhum programa falhou: o cache fez o que mandaram. Agora com uma regra que pula o cache quando existe o cookie de sessão:

```text pulando quem tem sessão
ana    -> Conta de ana: R$ 5.210
bruno  -> Conta de bruno: R$ 34
?      -> Entre na sua conta
```

## Três camadas de proteção

**1. A origem declara.** É a mais importante, porque vale para qualquer cache no caminho:

```text cabeçalho em toda página pessoal
Cache-Control: private, no-store
```

Faça disso o **padrão** do sistema e abra exceção para o que é público. O contrário depende de ninguém esquecer nunca.

**2. A regra pula quem tem sessão.** Em uma [Cache Rule](/conceitos/cache-rules), no **fim** da lista, com **Bypass cache**:

```text filtro da regra
http.cookie contains "sessao="
or starts_with(http.request.uri.path, "/conta")
or starts_with(http.request.uri.path, "/carrinho")
or starts_with(http.request.uri.path, "/api/")
```

Troque `sessao=` pelo nome do cookie do seu sistema. No WordPress é `wordpress_logged_in`; no PHP puro costuma ser `PHPSESSID`.

**3. A regra que guarda é estreita.** Filtre por caminhos públicos, como `/blog/`, e no Edge TTL escolha **usar o cabeçalho da origem**. O modo que ignora o cabeçalho passa por cima da camada 1.

## O endereço que finge ser foto

Existe um engano mais sutil. Alguns servidores, ao receberem `/conta/qualquer.jpg`, ignoram o final e mostram a página `/conta`. Como o endereço termina em `.jpg`, a borda acha que é uma imagem e guarda.

A defesa tem duas partes:

- fazer o servidor responder **404** para caminhos que não existem;
- ligar o **Cache deception armor** na chave do cache de uma Cache Rule. Ele confere se o tipo da resposta combina com a extensão do endereço. HTML com nome de `.jpg` não é guardado.

## O login que não entra

O mesmo erro tem um sintoma menos assustador: a pessoa digita a senha certa e **volta para a tela de login**. A página de login foi guardada, e a cópia vai sem o `Set-Cookie` que abriria a sessão. O sinal é um `HIT` em `/login`. O conserto é o mesmo: pular o cache nesse caminho.

## Se já aconteceu

**Vazou uma página pessoal**

```fluxo
Desligue a regra que guardou
Limpe tudo com Purge Everything
Confira com duas sessões diferentes
Descubra quais páginas e por quanto tempo
Encerre as sessões que apareceram para outros
Avalie, com quem cuida de dados na empresa, a comunicação que a LGPD pede
```

Aqui o **Purge Everything** é a escolha certa. Prefira a certeza à economia.

> [!nao] Testar só com o próprio usuário
>
> Com uma conta só, tudo parece perfeito: a página guardada é a sua. O teste que vale usa **duas contas** e uma janela sem login, no mesmo endereço, nessa ordem.

> [!atencao] Teste automático
>
> Um roteiro curto que entra com duas contas de teste, pede `/conta` com cada uma e compara os nomes pega esse erro antes da publicação. Rode-o sempre que mexer em regra de cache.
