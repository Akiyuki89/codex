> [!definicao]
>
> Uma **verificação de saúde** (*health check*) é um pedido automático, feito de tempos em tempos, para saber se o servidor **responde e responde certo**. Se ele falha algumas vezes seguidas, é tratado como doente: sai da roda, ou você recebe um aviso.

> [!analogia] A ronda da enfermeira
>
> A cada hora, a enfermeira passa no quarto e pergunta: "tudo bem?". Se o paciente não responde, ela **chama de novo** antes de correr. E ela não aceita só um resmungo: mede a **temperatura**. Pergunta, repetição e medida.

```animacao
ronda-da-enfermeira-cloudflare
```

## Dois produtos parecidos

| | Monitor do balanceador | Health Check avulso |
| --- | --- | --- |
| Precisa de Load Balancing | Sim | Não |
| Quando falha | Tira o servidor da roda | **Só avisa** |
| Quantidade | Uma vez e meia o número de pools | 10 no Pro, 50 no Business |
| Plano Free | Com o adicional pago | Não tem |

Em dezembro de 2026, o avulso faz parte do [Smart Shield](/conceitos/smart-shield).

## O que se configura

| Campo | Pergunta |
| --- | --- |
| **Path** | Que endereço visitar? |
| **Interval** | De quanto em quanto tempo? |
| **Timeout** | Quanto esperar pela resposta? |
| **Retries** | Quantas vezes insistir? |
| **Expected codes** | Que código é "bem"? |
| **Response body** | Que texto precisa aparecer? |
| **Regions** | De que partes do mundo perguntar? |

Fora do Enterprise, o menor intervalo do monitor é de **15 segundos**.

## Uma rota que diz a verdade

A página inicial pode vir do cache e responder 200 com o banco fora do ar. Crie uma rota própria:

```js loja.mjs
import http from "node:http";
let bancoDePe = true;
http.createServer((req, res) => {
  if (req.url === "/derrubar-banco") { bancoDePe = false; return res.end("ok\n"); }
  if (req.url === "/saude") {
    res.setHeader("Cache-Control", "no-store");
    res.statusCode = bancoDePe ? 200 : 503;
    return res.end(bancoDePe ? "tudo-bem\n" : "sem-banco\n");
  }
  res.end("<h1>Loja</h1>\n");
}).listen(5001, "127.0.0.1");
```

```text antes e depois de o banco cair
200  /
200  /saude
ok
200  /
503  /saude
```

O `ok` é a resposta da rota que derruba o banco de mentira. A página inicial continua dizendo 200. Só `/saude` percebeu.

## Por que repetir

Um pacote perdido não é uma queda. O programa abaixo recebe a mesma sequência de respostas e muda só a exigência:

```js decidir.mjs
const respostas = "ok ok X ok ok X X X X ok ok ok".split(" ");

function linhaDoTempo(falhasParaCair, acertosParaVoltar) {
  let bem = true, seguidas = 0, trocas = 0;
  const linha = respostas.map((r) => {
    const contra = bem ? r === "X" : r === "ok";
    seguidas = contra ? seguidas + 1 : 0;
    if (seguidas >= (bem ? falhasParaCair : acertosParaVoltar)) { bem = !bem; seguidas = 0; trocas++; }
    return bem ? "+" : "-";
  });
  return `${linha.join(" ")}   (${trocas} trocas)`;
}
console.log("respostas:        ", respostas.map((r) => (r === "ok" ? "o" : "X")).join(" "));
console.log("1 falha derruba:  ", linhaDoTempo(1, 1));
console.log("3 falhas derrubam:", linhaDoTempo(3, 2).trim());
```

O resultado:

```text saída (+ na roda, - fora dela)
respostas:         o o X o o X X X X o o o
1 falha derruba:   + + - + + - - - - + + +   (4 trocas)
3 falhas derrubam: + + + + + + + - - - + +   (2 trocas)
```

Com uma falha só, o servidor sai e volta à toa por causa de um soluço. Com três, a queda real é percebida um pouco depois, e o soluço é ignorado.

Na Cloudflare, quando a visita estoura o tempo, as repetições são **imediatas**. Com espera de 5 segundos e 2 repetições, são cerca de 15 segundos até a condenação.

## O que a rota deve testar

```ramos
O que pôr na rota de saúde?
Pergunte: se isto falhar, trocar de servidor ajuda?
O programa responde -> sim, teste
O banco usado só por este servidor -> sim, teste
O banco dividido por todos -> cuidado: todos caem juntos e não sobra ninguém
O serviço de outra empresa -> não; avise de outro jeito
```

A terceira linha engana muita gente. Se todos os servidores ficam "doentes" pelo mesmo motivo, o balanceador manda o tráfego para o **pool de emergência**, mesmo doente.

> [!nao] As visitas pesam
>
> Para cada região marcada, a Cloudflare pergunta de **três** centros de dados. Muitas regiões com intervalo curto viram dezenas de pedidos por minuto. Deixe a rota leve e escolha poucas regiões.

> [!atencao] Não conte segredos
>
> `/saude` é pública. "sem-banco" já diz mais do que precisa. Na vida real, responda só `ok` ou erro, e guarde o motivo no log. Lembre também de liberar a rota nas suas regras do WAF.
