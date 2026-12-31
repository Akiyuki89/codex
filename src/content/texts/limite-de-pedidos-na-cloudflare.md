> [!definicao]
>
> O **limite de pedidos** (*rate limiting*) conta quantas vezes o **mesmo visitante** fez a **mesma coisa** numa janela de tempo. Passou do número, a Cloudflare segura os próximos por um período. Um pedido sozinho é inocente; **duzentos por minuto** contam outra história.

> [!analogia] A senha do rodízio
>
> No rodízio, cada mesa ganha **um cartão com dez marcações** por hora. Ninguém fecha o restaurante nem revista a sacola. Quem come no ritmo normal nunca percebe o limite. Só a mesa que chama o garçom sem parar **espera** pela próxima hora.

```animacao
cartao-do-rodizio-cloudflare
```

## As cinco partes da regra

| Parte | Pergunta | Exemplo |
| --- | --- | --- |
| Condição | Em que pedidos? | `POST` em `/entrar` |
| Característica | Contando por quem? | IP |
| Pedidos | Quantos? | 5 |
| Período | Em quanto tempo? | 1 minuto |
| Duração | Segura por quanto? | 10 minutos |

## O contador por dentro

A imitação abaixo segura o quarto pedido em diante, por visitante, com uma janela de 1 segundo:

```js limite.mjs
import http from "node:http";
const MAXIMO = 3, JANELA = 1000;
const contas = new Map();

http.createServer((req, res) => {
  const quem = req.headers["x-visitante"];
  const agora = Date.now();
  let c = contas.get(quem);
  if (!c || agora - c.inicio > JANELA) contas.set(quem, (c = { inicio: agora, total: 0 }));
  c.total++;
  if (c.total > MAXIMO) {
    res.writeHead(429, { "Retry-After": "1" });
    return res.end("devagar\n");
  }
  res.end("ok\n");
}).listen(4901, "127.0.0.1");
```

```text cinco pedidos da Ana e um do Beto
ana, pedido 1: 200
ana, pedido 2: 200
ana, pedido 3: 200
ana, pedido 4: 429
ana, pedido 5: 429
beto, pedido 1: 200
ana, um segundo depois: 200
```

**429** é o código de "pedidos demais". O contador é **de cada um**: o Beto não paga pela pressa da Ana. Na Cloudflare, a página que o visitante vê traz o número **1015**.

## O que cada plano deixa fazer

Em dezembro de 2026:

| | Free | Pro | Business |
| --- | --- | --- | --- |
| Regras | 1 | 2 | 5 |
| Período de contagem | 10 s | até 1 min | até 10 min |
| Tempo de bloqueio | 10 s | até 1 h | até 1 dia |
| Condição pode usar | Caminho | Também host, endereço inteiro e busca | Também método, IP e navegador |
| Conta por | IP | IP | IP, com ajuste para redes compartilhadas |

No Business dá também para contar só as **respostas** de um tipo, como "login que deu erro 401". Assim o cliente que acertou a senha não gasta o limite.

## Escolhendo o número

```ramos
Como achar o limite?
Conte o uso normal antes
Página comum -> uma página puxa dezenas de arquivos; limite só o HTML ou a API
Login -> gente erra 3 ou 4 vezes; 5 por minuto cabe
Busca e listagem -> veja o maior uso real e dobre
Recuperar senha e enviar código -> poucos por hora, porque cada um custa dinheiro
```

O painel de **Security Analytics** ajuda a ver quantos pedidos por minuto os visitantes comuns fazem. Comece com a ação **Managed Challenge**, se o seu plano oferecer, e passe para o bloqueio depois.

## Muita gente no mesmo IP

Uma escola inteira, um escritório e milhares de celulares podem sair pela internet com **um IP só**. Um limite apertado por IP bloqueia a turma toda por causa de um. Por isso, aperte apenas em caminhos delicados e deixe folga no resto.

> [!nao] A conta não é exata
>
> A documentação avisa que o contador pode levar **alguns segundos** para se atualizar. Alguns pedidos acima do limite chegam ao servidor. Para "só pode uma vez", como usar um cupom, a trava precisa estar no seu banco de dados.

> [!atencao] Limite por IP não pega quem troca de IP
>
> Quem testa senhas roubadas usa milhares de endereços, com poucas tentativas em cada. O limite atrapalha, mas não resolve. Junte a ele a [detecção de senha vazada](/conceitos/senhas-vazadas-no-login), o [Turnstile](/conceitos/turnstile) e a verificação em duas etapas.
