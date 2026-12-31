> [!definicao]
>
> O túnel também leva **SSH, bancos de dados e outros serviços TCP**. Como o navegador não fala essas línguas, a pessoa roda o `cloudflared` **no próprio computador**. Ele faz o login e vira a ponta de cá do túnel.

> [!analogia] O interfone do cofre
>
> A sala do cofre não tem porta para o corredor. Quem precisa entrar usa um **interfone**: primeiro diz quem é, e só então abre-se um **corredor particular** até lá. O corredor some quando a pessoa sai.

```animacao
corredor-do-cofre-cloudflare
```

## As duas pontas

**Uma conexão SSH pelo túnel**

```fluxo
Você digita ssh ssh.exemplo.com.br
O ssh chama o cloudflared do seu computador
O navegador abre a página de login do Access
O cloudflared leva os bytes até a borda
O cloudflared do servidor entrega em localhost:22
```

## No servidor

No painel do túnel, crie a rota:

| Nome público | Tipo | Serviço |
| --- | --- | --- |
| `ssh.exemplo.com.br` | SSH | `localhost:22` |
| `banco.exemplo.com.br` | TCP | `localhost:5432` |

Por arquivo, fica assim. A conferência é do `cloudflared` de verdade:

```yaml config.yml
tunnel: 6ff42ae2-765d-4adf-8112-31c55c1551ef
credentials-file: /etc/cloudflared/6ff42ae2.json
ingress:
  - hostname: ssh.exemplo.com.br
    service: ssh://localhost:22
  - hostname: banco.exemplo.com.br
    service: tcp://localhost:5432
  - service: http_status:404
```

O resultado:

```text saída
Validating rules from  config.yml
OK
Matched rule #1
	hostname: banco.exemplo.com.br
	service: tcp://localhost:5432
```

**Antes** de criar a rota, crie a aplicação no [Access](/conceitos/cloudflare-access) para esses nomes, com a lista de quem pode entrar.

## No seu computador: SSH

Uma vez só, no arquivo `~/.ssh/config`:

```text ~/.ssh/config
Host ssh.exemplo.com.br
  ProxyCommand cloudflared access ssh --hostname %h
```

O `ProxyCommand` diz ao SSH: "em vez de abrir a conexão você mesmo, use este programa". Depois disso, `ssh ana@ssh.exemplo.com.br` funciona como sempre.

## No seu computador: banco

O programa do banco quer um endereço e uma porta. O `cloudflared` abre uma porta **local** e leva tudo o que entra nela:

```text no seu terminal
cloudflared access tcp --hostname banco.exemplo.com.br --url 127.0.0.1:15432
```

Deixe esse terminal aberto. No programa do banco, conecte em `127.0.0.1`, porta `15432`.

## Por que uma porta local funciona

O programa só precisa de alguém que responda na porta. Este repassador faz isso, com um "banco" de mentira que fala um protocolo próprio:

```js banco.mjs
import net from "node:net";
net.createServer((s) => s.on("data", (d) => s.write(`resultado de: ${d}`))).listen(5121, "127.0.0.1");
```

```js ponte.mjs
import net from "node:net";
let autorizado = process.argv[2] === "ana@exemplo.com.br";
net.createServer((programa) => {
  if (!autorizado) return programa.end("acesso negado antes de chegar ao banco\n");
  programa.pipe(net.connect(5121, "127.0.0.1")).pipe(programa);
}).listen(5122, "127.0.0.1");
```

```text com a pessoa certa e com a errada
resultado de: SELECT 1
acesso negado antes de chegar ao banco
```

O banco nunca soube do estranho.

## Este jeito ou a rede privada?

```ramos
Como a equipe vai acessar?
Pense em quantas pessoas e por quanto tempo
Uma pessoa, de vez em quando -> cloudflared no computador
Sem instalar nada -> SSH no navegador, pelo Access
A equipe toda, o dia inteiro -> cliente da Cloudflare com rede privada
Um programa que fica conectado por horas -> rede privada
Um Worker que consulta o banco -> Workers VPC
```

A documentação, lida em dezembro de 2026, avisa que este modo não é o ideal para conexões muito longas, porque ele viaja por dentro de um WebSocket que pode ser reiniciado.

> [!nao] A senha do SSH continua
>
> O Access decide **quem chega à porta**. Depois, o SSH faz o próprio login. Use chave em vez de senha, ou os certificados de curta duração descritos em [SSH sem porta aberta](/conceitos/ssh-sem-porta-aberta).

> [!atencao] Feche a porta antiga
>
> Muita gente monta o túnel e esquece a porta 22 aberta ao mundo. Teste o caminho novo, **mantenha uma sessão aberta por garantia** e só então feche a 22 no firewall. Confirme de outra rede que ela não responde.
