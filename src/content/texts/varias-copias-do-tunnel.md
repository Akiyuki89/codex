> [!definicao]
>
> Uma **cópia** (*réplica*) é outro `cloudflared`, em outra máquina, rodando com o **mesmo token**. Para a Cloudflare, as duas são o mesmo túnel. Se uma máquina desliga, as visitas passam pela outra, sem mudar DNS nem rota.

> [!analogia] Duas chaves da mesma casa
>
> Você deixa uma cópia da chave com a sua irmã. A porta é a mesma. Se você perde a sua, **ela abre**. As duas não se revezam por justiça: usa-se a que estiver **mais à mão**.

```animacao
duas-chaves-cloudflare
```

## As conexões

Cada cópia abre **quatro** conexões, espalhadas em pelo menos dois centros de dados. Em dezembro de 2026, o limite é de **25 cópias**, ou 100 conexões, por túnel.

| Cai... | O que acontece |
| --- | --- |
| Uma conexão | As outras três seguram |
| Um centro de dados | As conexões do outro seguram |
| O programa ou a máquina | A outra **cópia** segura |
| O serviço atrás do túnel | Ninguém segura: a cópia entrega em um endereço morto |

A última linha é a que se esquece. Duas cópias do túnel apontando para **um** servidor web continuam tendo um ponto único de falha.

## A troca acontecendo

O modelo do artigo [Cloudflare Tunnel](/conceitos/cloudflare-tunnel), agora com dois agentes. Cada um avisa quem atendeu, e o primeiro é desligado no meio:

```js central.mjs
import net from "node:net";
const linhas = [];
net.createServer((agente) => {
  linhas.push(agente);
  agente.on("close", () => { const i = linhas.indexOf(agente); if (i >= 0) linhas.splice(i, 1); });
  agente.on("error", () => {});
}).listen(5132, "127.0.0.1");
net.createServer((visita) => {
  const linha = linhas[0];                    // sempre a primeira viva
  if (!linha) return visita.end("erro 1033\n");
  linha.once("data", (d) => visita.end(d));
  linha.write("visita\n");
}).listen(5131, "127.0.0.1");
```

```js copia.mjs
import net from "node:net";
const nome = process.argv[2];
net.connect(5132, "127.0.0.1").on("data", () => {}).on("data", function () { this.write(`atendido pela cópia ${nome}\n`); });
```

```text duas cópias, e uma cai
atendido pela cópia A
atendido pela cópia A
-- a máquina A desligou
atendido pela cópia B
-- a B também
erro 1033
```

Enquanto as duas viviam, **só a A** trabalhou. É parecido com o comportamento de verdade: a visita vai para a cópia mais próxima do ponto da rede, e não uma para cada.

## Criando a segunda cópia

**Do painel à segunda máquina**

```fluxo
Abra Networking > Tunnels e escolha o túnel
Selecione Add a replica
Copie o comando para o sistema da outra máquina
Rode o comando lá
Confira que aparecem dois conectores no painel
```

As duas precisam **alcançar o serviço**. Se a rota diz `http://localhost:8080`, cada máquina precisa ter o programa na porta 8080. Se diz `http://10.0.0.5:8080`, as duas precisam chegar a esse IP.

## Atualizar sem pausa

1. Atualize e reinicie a cópia **B**.
2. Espere ela voltar com quatro conexões.
3. Faça o mesmo com a **A**.

As conexões que estavam na cópia reiniciada caem. Um pedido comum é refeito pelo navegador; um envio de arquivo pela metade, não.

## Cópia ou balanceador?

```ramos
O que você precisa?
As duas soluções podem andar juntas
Continuar no ar se uma máquina morrer -> cópias do túnel
Dividir a carga meio a meio -> Load Balancing com dois túneis
Saber qual servidor está doente e tirar da roda -> Load Balancing com monitor
Um site em cada continente -> um túnel por lugar e Load Balancing
```

No [balanceamento de carga](/conceitos/balanceamento-de-carga-na-cloudflare), cada túnel entra como um servidor, com o endereço `<número>.cfargotunnel.com`.

> [!nao] Duas na mesma máquina ajudam pouco
>
> Duas cópias no mesmo servidor cobrem a queda do **programa** e as atualizações. Não cobrem falta de luz, disco cheio nem rede da casa. O ganho grande vem de máquinas e, se possível, internets diferentes.

> [!atencao] Programas com memória própria
>
> Se o site guarda o login na memória, a pessoa pode cair numa cópia que não a conhece. Antes de ter dois servidores, leve a sessão para um banco ou Redis comum aos dois.
