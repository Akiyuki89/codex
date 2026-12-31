> [!definicao]
>
> O **Spectrum** é o proxy da Cloudflare para **o que não é site**: servidor de jogo, SSH, e-mail, sensores. Ele recebe a conexão na borda, protege contra DDoS, esconde o IP e **repassa os bytes** sem entender o conteúdo.

> [!analogia] O tradutor e o carteiro
>
> Um tradutor **lê** a carta, corrige e pode recusar. O carteiro só **leva o envelope fechado**, de qualquer idioma. A nuvem laranja é o tradutor, e só fala HTTP. O Spectrum é o carteiro.

```animacao
carteiro-de-envelope-cloudflare
```

## O que cada proxy faz

| | Nuvem laranja | Spectrum |
| --- | --- | --- |
| Entende | HTTP e HTTPS | Qualquer TCP ou UDP |
| Cache e WAF | Sim | Não: ele não lê o conteúdo |
| Protege contra DDoS | Sim | Sim, nas camadas 3 e 4 |
| Esconde o IP | Sim | Sim |
| Portas | As de site | A do protocolo |

A diferença entre os dois protocolos de base está em [TCP e UDP](/conceitos/tcp-e-udp).

## O que cada plano permite

Pela documentação de dezembro de 2026:

| Aplicação | Free | Pro | Business | Enterprise |
| --- | --- | --- | --- | --- |
| Minecraft (1) | Não | Sim | Sim | Sim |
| SSH (1) | Não | Sim | Sim | Sim |
| RDP (1) | Não | Não | Sim | Sim |
| TCP ou UDP em qualquer porta | Não | Não | Não | Adicional |
| TCP ou UDP entregue a um **Worker** (beta) | Não | 1 de cada | 1 de cada | Adicional |

No Pro e no Business o tráfego tem uma cota, e o excedente é cobrado. Confira o valor na página de preços antes de abrir um servidor cheio de jogadores.

## Um proxy de bytes

Um proxy TCP cabe em poucas linhas. Este, local, fica entre o cliente e um servidor que não fala HTTP, e **não olha** o que passa:

```js jogo.mjs
import net from "node:net";
net.createServer((s) => {
  s.write("BEM-VINDO\n");
  s.on("data", (d) => s.write("servidor viu: " + s.remoteAddress + " disse " + d));
}).listen(5031, "127.0.0.1");
```

```js proxy.mjs
import net from "node:net";
net.createServer((cliente) => {
  const origem = net.connect(5031, "127.0.0.1");
  cliente.pipe(origem).pipe(cliente);
  origem.on("error", () => cliente.destroy());
  cliente.on("error", () => origem.destroy());
}).listen(5032, "127.0.0.2");
```

```js jogador.mjs
import net from "node:net";
const s = net.connect(5032, "127.0.0.2");
s.on("data", (d) => {
  process.stdout.write(d);
  if (String(d).startsWith("BEM")) s.write("pular\n"); else s.end();
});
```

```text o jogador conversa com 127.0.0.2
BEM-VINDO
servidor viu: 127.0.0.1 disse pular
```

O jogador só conhece `127.0.0.2`. O servidor, por sua vez, vê **o proxy**, e não o jogador. É a mesma troca que acontece na nuvem laranja.

## Quem é o jogador de verdade?

No HTTP, a borda acrescenta um cabeçalho com o IP do visitante. Num protocolo desconhecido não há onde escrever. A saída é o **Proxy Protocol**: uma linha extra **no começo** da conexão, com o IP verdadeiro.

O seu servidor precisa **saber ler** essa linha. Se não souber, trata aquilo como lixo e derruba a conexão. Ligue os dois lados juntos.

## Spectrum ou Tunnel?

```ramos
Quem precisa chegar ao servidor?
Pense em quem está do outro lado
Qualquer pessoa, com programa comum (jogo) -> Spectrum
Só a sua equipe (SSH, banco) -> Tunnel com Access
Um site em HTTP -> nuvem laranja, sem Spectrum
Sensores no campo, em TCP, a serem tratados por código -> Spectrum com Worker
```

Para SSH da equipe, o [Tunnel](/conceitos/ssh-e-banco-pelo-tunnel) costuma ser melhor: não deixa porta nenhuma aberta ao público e pede login antes. O Spectrum continua expondo o SSH, só que com escudo.

> [!nao] Os IPs mudam
>
> A aplicação recebe endereços da Cloudflare que podem mudar com o tempo. Divulgue sempre o **nome**, como `jogo.exemplo.com.br`, e nunca o número.

> [!atencao] Escudo não é tranca
>
> O Spectrum aguenta a enxurrada, mas entrega toda conexão bem formada. Senha fraca no SSH continua sendo senha fraca. Use chave, desligue o login por senha e restrinja quem entra.
