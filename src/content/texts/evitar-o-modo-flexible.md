> [!definicao]
>
> O modo **Flexible** protege só a viagem do visitante até a Cloudflare. Dali até o seu servidor, tudo segue em **HTTP aberto**, pela internet pública.

> [!analogia] O teste do elevador
>
> O prédio colocou um selo de "**revisado**" no elevador, e revisou só os botões. O cabo ninguém olhou. O problema maior é o **selo**: sem ele, as pessoas tomariam cuidado.

```animacao
selo-do-elevador-cloudflare
```

## Por que ele existe

O Flexible nasceu em uma época em que certificado custava caro. Para um blog sem login, em uma hospedagem que não aceitava HTTPS, proteger metade era melhor que nada.

Hoje o certificado é grátis. O motivo acabou, e o botão ficou.

## O que passa aberto

Entre a Cloudflare e o seu servidor existem redes de várias empresas. No Flexible, quem tiver acesso a uma delas vê:

- a senha de quem fez login
- o *cookie* da sessão, que vale como a senha
- nome, CPF e endereço do formulário
- o conteúdo do painel administrativo

E pode **alterar** a página no caminho, sem ninguém notar.

A demonstração com um bisbilhoteiro de verdade está em [HTTPS em duas viagens](/conceitos/https-em-duas-viagens).

## O defeito que faz o site cair

O servidor bem configurado diz: "chegou por `http`? Vá para `https`". No Flexible, a Cloudflare **sempre** chega por `http`. O servidor manda ir para `https`, o visitante já está em `https`, e a volta não termina nunca. O navegador desiste com **ERR_TOO_MANY_REDIRECTS**. O conserto está em [Loop de redirecionamento](/conceitos/loop-de-redirecionamento).

## A troca, em dez minutos

**Do Flexible para o Full (strict)**

```fluxo
Crie um certificado de origem no painel
Instale no servidor, na porta 443
Teste a porta 443 do servidor
Mude o modo para Full (strict)
Abra o site e faça um login
Remova a regra antiga que contornava o loop
```

A última linha importa no WordPress: muitos sites têm um plugin ou um trecho de código só para sobreviver ao Flexible. Depois da troca, ele atrapalha.

## "Minha hospedagem não deixa"

```ramos
O que a hospedagem permite?
Tem um botão de SSL grátis (Let's Encrypt) -> Ligue e use Full (strict)
Aceita colar um certificado -> Cole o de origem
Não aceita HTTPS de jeito nenhum -> Mude de hospedagem
Tenho acesso ao servidor, sem IP público -> Cloudflare Tunnel
```

O [Tunnel](/conceitos/cloudflare-tunnel) resolve por outro lado: a conexão sai do seu servidor já criptografada, e a porta 80 nem precisa existir.

## Como descobrir se um site usa Flexible

De fora, não dá. O navegador mostra o mesmo cadeado. É esse o motivo de chamar o modo de enganoso: **só o dono sabe**, e às vezes nem ele. Abra o painel e confira os seus.

> [!sim] Olhe todos os domínios da conta
>
> O esquecido é sempre o site institucional de 2019, aquele com um formulário de contato.

> [!nao] "Meu site não tem nada importante"
>
> Tem o seu login de administrador. Com ele, alguém publica o que quiser no seu nome.

> [!atencao] Só a porta 443 é flexível
>
> A documentação diz que o Flexible vale para a porta padrão. Nas outras portas de HTTPS, como a 8443, a Cloudflare já exige certificado na origem e se comporta como Full.
