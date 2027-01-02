> [!definicao]
>
> Três ajustes decidem se uma publicação às três da tarde passa despercebida: **sessão fixa**, que mantém a pessoa no mesmo servidor; **desligamento suave**, que tira um servidor sem cortar ninguém; e os **tempos de espera**, que precisam combinar entre as partes.

> [!analogia] O caixa que vai fechar
>
> A moça do caixa 3 termina o turno às seis. Às cinco e cinquenta ela põe a plaquinha "último cliente". Ninguém novo entra, mas quem está na fila é atendido. Às seis em ponto, a luz apaga. O caixa ao lado, que fechou a gaveta com uma senhora no meio da compra, vai ouvir reclamação o resto da semana.

```animacao
ultimo-cliente-aws
```

## Desligamento suave

Quando um alvo sai do [target group](/conceitos/target-groups-e-health-checks-na-aws), ele entra em `draining`:

**Trocando um contêiner sem ninguém notar**

```fluxo
Contêiner novo sobe e passa no teste
Contêiner antigo entra em draining | sem pedidos novos
Pedidos em andamento terminam | até o limite de deregistration_delay
O ECS manda SIGTERM | "termine e saia"
Programa fecha conexões e encerra
Se demorar mais que o stopTimeout, SIGKILL | 30 segundos no padrão
```

O padrão de espera é **300 segundos**. Para uma API que responde em meio segundo, é só lentidão em cada publicação. Ajuste ao seu pedido mais demorado, com folga:

```bash
aws elbv2 modify-target-group-attributes --target-group-arn $TG \
  --attributes Key=deregistration_delay.timeout_seconds,Value=30 > /dev/null

aws elbv2 describe-target-group-attributes --target-group-arn $TG --output text \
  --query 'Attributes[?starts_with(Key,`"deregistration"`) || Key==`"stickiness.enabled"`].[Key,Value]'
```

```text saída
deregistration_delay.timeout_seconds	30
stickiness.enabled	false
```

A outra metade é do seu programa. Sem tratar o `SIGTERM`, tudo acima não adianta. Este servidor trata, e o teste prova:

```js servidor.mjs
import http from "node:http";

const servidor = http.createServer((req, res) => {
  setTimeout(() => res.end("pedido fechado\n"), 800); // um pedido demorado
});
servidor.keepAliveTimeout = 65_000; // maior que os 60 s do balanceador
servidor.headersTimeout = 66_000;

process.on("SIGTERM", () => {
  console.log("SIGTERM: não aceito mais ninguém");
  servidor.close(() => {
    console.log("todos atendidos, saindo");
    process.exit(0);
  });
});
servidor.listen(0, "127.0.0.1", () => console.log("porta", servidor.address().port));
```

```bash
node servidor.mjs > log.txt & SRV=$!
sleep 0.5; PORTA=$(awk '/porta/{print $2}' log.txt)
curl -s http://127.0.0.1:$PORTA/ &  CLIENTE=$!
sleep 0.2; kill -TERM $SRV           # a ordem de parar chega no meio do pedido
wait $CLIENTE; wait $SRV; tail -2 log.txt
```

```text saída
pedido fechado
SIGTERM: não aceito mais ninguém
todos atendidos, saindo
```

O pedido que já estava em curso recebeu a resposta **depois** da ordem de parar.

## Os tempos de espera

Cada parte do caminho tem o seu relógio. A regra: **quem está atrás espera mais que quem está na frente**.

| Relógio | Padrão | O que acontece ao estourar |
| --- | --- | --- |
| ALB, conexão parada | 60 s | `504`, se o servidor ainda não respondeu |
| *Keep-alive* do seu programa | Node 5 s, Nginx 75 s, Gunicorn 2 s | Fecha a conexão |
| CloudFront à espera da origem | 30 s | `504` |
| NLB, conexão parada | 350 s | Conexão esquecida |

O defeito mais traiçoeiro é este: o Node fecha uma conexão ociosa aos 5 segundos, no **mesmo instante** em que o ALB a reutiliza para um pedido novo. O pedido bate numa porta que acabou de fechar, e o cliente recebe `502`. Acontece uma vez em alguns milhares, e não há nada nos registros do programa. O conserto são as duas linhas de `keepAliveTimeout` do código acima.

```ramos
O que cada erro conta?
502 raro, sem rastro no programa -> Keep-alive do programa menor que o do balanceador
502 só durante publicações -> Falta tratar SIGTERM
504 sempre aos 60 segundos -> Pedido lento. Passe para uma fila, antes de aumentar o limite
503 -> Nenhum alvo registrado
```

Aumentar o limite para 10 minutos esconde o problema. Trabalho demorado vai para uma [fila](/conceitos/fila-topico-barramento-ou-stream-na-aws), e a tela acompanha.

## Sessão fixa

O balanceador dá um cookie a cada pessoa e a devolve sempre ao mesmo servidor.

| Tipo | Cookie | Para quê |
| --- | --- | --- |
| Duração | `AWSALB`, criado pelo ALB | O caso geral |
| Do programa | Segue um cookie seu, como `sessao` | Fica presa só enquanto a sessão durar |

Serve quando um sistema antigo guarda o carrinho **na memória** do servidor. Os custos:

- O servidor cai, e o carrinho vai junto.
- Cinco servidores novos ficam vazios, porque os antigos seguram as pessoas.
- Cada publicação desconecta gente.

O certo é tirar o estado do servidor: sessão no Valkey, no DynamoDB ou em cookie assinado. Está em [onde guardar o estado](/conceitos/onde-guardar-o-estado-na-aws).

Um caso legítimo: WebSocket. A conexão já fica no mesmo servidor enquanto dura, **sem** precisar de sessão fixa. Ela só é necessária com bibliotecas que alternam várias conexões curtas, como o Socket.IO sem WebSocket direto.

## Quem chega primeiro

Um contêiner recém-nascido, com cache vazio, pode engasgar se receber a parte inteira no primeiro segundo. O **slow start** (`slow_start.duration_seconds`, de 30 a 900) aumenta aos poucos. Ele não funciona junto com o algoritmo de menos pedidos em andamento.

> [!nao] Spot avisa com dois minutos
>
> Contêineres e servidores [Spot](/conceitos/capacity-providers-e-fargate-spot) recebem o aviso de saída com 120 segundos. O mesmo desligamento suave serve para eles, desde que tudo caiba nesse prazo.

> [!atencao] O shell que engole o sinal
>
> Com `CMD npm start` no Dockerfile, quem recebe o `SIGTERM` é o npm ou o shell, e o seu programa só descobre no `SIGKILL`. Use `CMD ["node", "servidor.mjs"]`.
