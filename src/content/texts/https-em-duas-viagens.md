> [!definicao]
>
> Com a Cloudflare na frente, cada visita usa **duas conexões**: a primeira vai do navegador até ela, e a segunda, dela até o seu servidor. Cada uma tem o seu cadeado, ou nenhum.

> [!analogia] O carro-forte e a caminhada
>
> O dinheiro sai do banco em um **carro-forte** e chega ao shopping. Do shopping até a loja, alguém leva **em uma sacola aberta**. Quem viu o carro-forte acha que a viagem inteira foi segura.

```animacao
carro-forte-e-sacola-cloudflare
```

## O que o cadeado promete

**HTTPS** é o HTTP dentro de um envelope lacrado, chamado **TLS**. Ele garante três coisas: ninguém no caminho lê, ninguém altera, e você está falando com quem o endereço diz. O artigo [HTTPS e TLS](/conceitos/https-e-tls) abre esse envelope com calma.

Sem a Cloudflare há uma viagem só. Com ela, duas:

| Viagem | De | Até | Certificado |
| --- | --- | --- | --- |
| 1 | Navegador | Cloudflare | **De borda**, que ela mesma cria |
| 2 | Cloudflare | Seu servidor | **De origem**, que você instala |

O navegador só enxerga a viagem 1. O cadeado aparece mesmo que a viagem 2 vá sem proteção nenhuma.

## Espiando a segunda viagem

Este programa fica no meio, como um bisbilhoteiro na rede, e mostra o que passa. À esquerda de tudo estaria a Cloudflare; à direita, a origem.

```js espiao.js
import net from "node:net";

net.createServer((lado) => {
  const origem = net.connect(4312, "127.0.0.1");
  lado.on("data", (d) => console.log(d.toString("latin1").replaceAll("\r", "").replace(/[^\x20-\x7e\n]/g, "·")));
  lado.pipe(origem).pipe(lado);
  lado.on("error", () => {}); origem.on("error", () => {});
}).listen(4311, "127.0.0.1");
```

Alguém faz login. Primeiro, com a segunda viagem em **HTTP**:

```text o que o bisbilhoteiro vê
POST /login HTTP/1.1
Content-Length: 30
usuario=ana&senha=bolo-de-fuba
```

A senha está ali, para qualquer um ler. Agora a mesma coisa em **HTTPS**:

```text o que o bisbilhoteiro vê, só o começo
linhas com a palavra senha: 0
·············m·V&(··\·W·7···4····· ·····1· ·-"··A··%·P······
```

Só rabiscos. É essa a diferença entre os [modos de SSL](/conceitos/modos-de-ssl-da-cloudflare).

## A Cloudflare lê o meu tráfego?

Sim, e é bom saber. Para guardar cópias, filtrar ataques e aplicar regras, ela precisa **abrir o envelope** da viagem 1, olhar e fechar outro para a viagem 2. Quem usa qualquer proxy desse tipo aceita isso.

Consequências práticas:

- A sua política de privacidade deve citar a Cloudflare como operadora de dados. Veja [LGPD na Cloudflare](/conceitos/lgpd-na-cloudflare).
- Dado que nem ela pode ver precisa sair do navegador já criptografado, ou passar por um nome na [nuvem cinza](/conceitos/nuvem-laranja-e-nuvem-cinza).

## O objetivo

**As duas viagens protegidas**

```fluxo
Visitante entra por HTTPS, com o certificado de borda
A Cloudflare abre, filtra e fecha de novo
Segue por HTTPS até o servidor
Confere se o certificado de origem é de quem diz ser
Entrega
```

> [!nao] Achar que o cadeado verde encerra o assunto
>
> Ele aparece com a segunda viagem aberta. Só o painel, em SSL/TLS, mostra como ela está.

> [!atencao] Os dois podem usar versões diferentes
>
> O visitante pode chegar em HTTP/3 e a Cloudflare falar HTTP/1.1 com a origem. São conversas separadas. Por isso um servidor antigo ganha recursos novos sem ser atualizado.
