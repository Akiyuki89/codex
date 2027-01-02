> [!definicao]
>
> O [balanceador](/conceitos/application-load-balancer-alb) (ALB) recebe a pessoa e passa o pedido a uma das suas cópias, o **destino**. Os erros **502, 503 e 504** são a voz do próprio balanceador contando o que deu errado entre ele e o destino.

> [!analogia] O garçom e a cozinha
>
> Você pede, e o garçom volta de mãos vazias. "**Não tem cozinheiro** hoje" é o 503. "Pedi há uma hora, e **não saiu**" é o 504. "O cozinheiro **bateu a porta** no meio da frase" é o 502. Nos três, o garçom é só o mensageiro. Trocar de garçom não traz o prato.

```animacao
garcom-e-cozinha-aws
```

## Quem disse o erro?

Um 502 pode vir do balanceador ou do **seu programa**. Este mini balanceador tem a mesma estrutura do verdadeiro: conecta no destino, espera e traduz o que aconteceu.

```js balanceador.mjs
import http from "node:http";

const sobe = (f) => new Promise((ok) => { const s = http.createServer(f).listen(0, "127.0.0.1", () => ok(s.address().port)); });
const LIMITE = 500; // o tempo de espera; no ALB, o padrão é 60 segundos

const pede = (porta) => new Promise((fim) => {
  if (!porta) return fim(["503", "-"]);                                   // ninguém no grupo
  const r = http.get({ port: porta, host: "127.0.0.1", timeout: LIMITE }, (x) => { x.resume(); fim([x.statusCode, x.statusCode]); });
  r.on("timeout", () => { fim(["504", "-"]); r.destroy(); });             // conectou, e nada veio
  r.on("error", (e) => fim(["502", "-", e.code]));                        // desligaram na cara
});

const destinos = {
  "responde bem": await sobe((q, r) => r.end("ok")),
  "o código deu erro": await sobe((q, r) => { r.statusCode = 500; r.end(); }),
  "o programa devolve 502": await sobe((q, r) => { r.statusCode = 502; r.end(); }),
  "morre no meio do pedido": await sobe((q) => q.socket.destroy()),
  "porta errada": 1,
  "demora demais": await sobe(() => {}),
  "nenhum destino": null,
};
console.log("situação".padEnd(26), "balanceador", " destino");
for (const [nome, porta] of Object.entries(destinos)) {
  const [b, d, motivo = ""] = await pede(porta);
  console.log(nome.padEnd(26), String(b).padEnd(12), String(d).padEnd(8), motivo);
}
process.exit();
```

O resultado:

```text saída
situação                   balanceador  destino
responde bem               200          200      
o código deu erro          500          500      
o programa devolve 502     502          502      
morre no meio do pedido    502          -        ECONNRESET
porta errada               502          -        ECONNREFUSED
demora demais              504          -        
nenhum destino             503          -        
```

A coluna **destino** separa os mundos. Com um número ali, o seu programa respondeu: procure nos registros **dele**. Com um traço, ele não respondeu, e o erro é do balanceador.

O registro de acesso do ALB tem exatamente essas duas colunas: `elb_status_code` e `target_status_code`. No CloudWatch, são duas métricas:

| Métrica | Quem gerou |
|---|---|
| `HTTPCode_Target_5XX_Count` | o seu programa |
| `HTTPCode_ELB_5XX_Count` | o balanceador, porque o destino falhou |

Faça um alarme para cada uma. Juntas, elas escondem quem está doente.

## 503: ninguém para atender

```bash ver quem está de pé
aws elbv2 describe-target-health --target-group-arn "$GRUPO" \
  --query 'TargetHealthDescriptions[].[Target.Id, TargetHealth.State, TargetHealth.Reason]' --output table
```

- **Lista vazia**: o serviço não registrou as cópias no grupo, ou está com zero cópias.
- **`unhealthy`**: elas existem e reprovam no [teste de saúde](/conceitos/target-groups-e-health-checks-na-aws). Confira caminho, porta e código esperado. Se **todas** reprovam, o balanceador arrisca e manda para todas assim mesmo; o erro então vira 502 ou 504.
- **`unused`**: o grupo não está ligado a nenhuma regra, ou a zona da cópia não está ligada no balanceador.

## 504: demorou

O balanceador espera **60 segundos** por padrão (*idle timeout*). Uma conexão que nem chega a abrir tem um prazo próprio, de 10 segundos.

```ramos
Em quanto tempo o 504 aparece?
Perto de 10 segundos, sempre -> rede: o security group do destino não aceita o do balanceador
Perto de 60 segundos -> o programa recebeu e está lento: banco, trava ou serviço de fora
Só nos horários de pico -> fila interna: faltam cópias ou conexões
```

Aumentar o limite para 300 segundos troca o erro por uma pessoa olhando a tela por cinco minutos. Trabalho longo vai para uma [fila](/conceitos/filas-standard-e-fifo-no-sqs), e a tela pergunta depois se ficou pronto.

## O 502 que aparece de vez em quando

Este é o mais difícil: um em mil pedidos, sem registro nenhum no programa. A causa mais comum é um **desencontro de relógio**.

O balanceador mantém a conexão aberta para reusar. O seu programa também, e fecha quando ela fica parada demais. Se ele fecha **no instante** em que o balanceador manda um pedido, o pedido cai no vazio. Veja 300 conexões que esperam perto de 1 segundo e mandam o segundo pedido:

```js desencontro.mjs
import http from "node:http";
import net from "node:net";

for (const limite of [1000, 3000]) {
  const s = http.createServer((q, r) => r.end("ok"));
  s.keepAliveTimeout = limite;          // quanto o PROGRAMA espera parado
  s.keepAliveTimeoutBuffer = 0;
  await new Promise((ok) => s.listen(0, "127.0.0.1", ok));
  let certo = 0, caiu = 0;
  await Promise.all(Array.from({ length: 300 }, (_, i) => new Promise((fim) => {
    const c = net.connect(s.address().port, "127.0.0.1"), pede = () => c.write("GET / HTTP/1.1\r\nHost: a\r\n\r\n");
    let n = 0;
    c.on("connect", pede).on("error", () => {});
    c.on("data", () => { if (++n === 1) setTimeout(pede, 970 + i * 0.2); else { certo++; c.destroy(); } });
    c.on("close", () => { if (n < 2) caiu++; fim(); });
  })));
  console.log(`o programa espera ${limite} ms: ${certo} certos, ${caiu} caíram`);
  s.close();
}
process.exit();
```

O resultado:

```text saída
o programa espera 1000 ms: 150 certos, 150 caíram
o programa espera 3000 ms: 300 certos, 0 caíram
```

A regra: **o programa espera mais que o balanceador**. Com o ALB em 60 segundos, ponha 65 no programa. No Node, o padrão é de 5 segundos, e por isso tanta gente encontra esse erro:

```js no seu servidor
servidor.keepAliveTimeout = 65_000;
servidor.headersTimeout = 66_000;
```

No Nginx, é `keepalive_timeout 65s`. No Gunicorn, `--keep-alive 65`.

## Outras causas de 502

| Causa | Como confirmar |
|---|---|
| O contêiner morreu no meio do pedido | reinícios na mesma hora; veja [a task que sobe e morre](/conceitos/ecs-a-task-sobe-e-morre) |
| Publicação nova, sem [desligamento suave](/conceitos/sessoes-fixas-desligamento-suave-e-timeouts-na-aws) | 502 só durante a troca de versão |
| Resposta com cabeçalho grande demais (acima de 32 KB) | cookies crescendo sem parar |
| Destino é uma Lambda com erro, estourada ou com resposta acima de 1 MB | registros da função |

O que rodou aqui foi a imitação em Node. Os limites do ALB são os da documentação.

> [!atencao] O teste de saúde que consulta o banco
>
> O teste chama `/saude`, e `/saude` consulta o banco. O banco engasga por dez segundos. **Todas** as cópias reprovam juntas. O ECS mata e troca todas ao mesmo tempo, o grupo fica vazio, e uma lentidão curta vira 503 para todos. Teste só se **esta cópia** está viva. O banco ganha um alarme próprio.
