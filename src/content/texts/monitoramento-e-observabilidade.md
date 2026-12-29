> [!definicao]
>
> **Monitoramento** é vigiar uma lista de coisas que você já sabe que podem dar errado e avisar quando acontecem. **Observabilidade** é ter dados ricos o bastante para investigar também o que **ninguém previu**.

> [!analogia] O alarme de fumaça e o detetive
>
> O alarme conhece **uma pergunta só**: tem fumaça? Ele é ótimo nisso e trabalha a noite inteira. Mas não sabe dizer por que a cozinha alagou. O detetive chega sem saber o que houve, olha as **pistas** e descobre. A pizzaria precisa dos dois.

```animacao
alarme-e-detetive
```

## O vigia que diz “tudo certo”

Toda API costuma ter uma rota de saúde, chamada de ***health check***. Um programa bate nela de tempos em tempos. Se responder, está vivo.

Beto criou uma, a `/saude`, e um vigia que pergunta a cada poucos segundos. É monitoramento, e do jeito mais comum.

Agora o banco que cobra os cartões começa a falhar em um a cada três pedidos:

```bash
curl -s localhost:8000/saude
```

```json resposta
{"status": "ok"}
```

O vigia está satisfeito. A API está ligada e responde. E, no mesmo instante, os clientes:

```bash
for i in 1 2 3 4 5 6; do
  curl -s -d '{"sabor":"calabresa"}' localhost:8000/pedidos; echo
done
```

```json saída
{"erro": "pagamento indisponível"}
{"erro": "pagamento indisponível"}
{"pedido": 8274, "sabor": "calabresa"}
{"erro": "pagamento indisponível"}
{"pedido": 1262, "sabor": "calabresa"}
{"erro": "pagamento indisponível"}
```

Gente com fome, cartão recusado, e nenhum aviso. O vigia não está quebrado. Ele só responde à **única pergunta** que ensinaram a ele.

## Perguntar o que ninguém previu

A API também conta requisições, e separa a conta por rota e por **status**, o número que diz como terminou. Os da casa dos 200 são sucesso. Os da casa dos 500 são falha do servidor.

```bash
curl -s localhost:8000/metrics | grep '^http_requests_total'
```

```text saída
http_requests_total{metodo="GET",rota="/cardapio",status="200"} 291.0
http_requests_total{metodo="GET",rota="/pedidos/:id",status="200"} 102.0
http_requests_total{metodo="POST",rota="/pedidos",status="201"} 59.0
http_requests_total{metodo="POST",rota="/pedidos",status="422"} 4.0
http_requests_total{metodo="POST",rota="/pedidos",status="502"} 30.0
```

Ninguém tinha escrito “avise quando o banco falhar”. Mesmo assim, a resposta está ali: só `/pedidos` tem status 502, e o cardápio está intacto.

O que permitiu isso foram os **rótulos**, as informações entre chaves. Sem eles, haveria só um total, e o total não conta quem está sofrendo. Quanto mais rótulos úteis, mais perguntas cabem depois.

## Lado a lado

| | Monitoramento | Observabilidade |
| --- | --- | --- |
| Pergunta | “Quebrou?” | “Por que quebrou?” |
| Quando você a escreve | antes do problema | durante o problema |
| Formato | alerta, luz verde ou vermelha | consulta, busca, comparação |
| Exemplo | disco acima de 90% | só falha no aplicativo Android? |
| Quem usa | a máquina, dia e noite | a pessoa, na investigação |

## Um puxa o outro

Os dois andam em ciclo:

**Como os dois se alimentam**

```fluxo
Alerta toca | monitoramento
Investigar | observabilidade
Entender a causa | falha do banco
Criar um aviso novo | monitoramento melhor
```

Depois daquela sexta, Beto trocou a pergunta do vigia. Em vez de “a API responde?”, agora é “**que parte dos pedidos termina bem?**”. A nova pergunta pega a falha do banco e também pega dezenas de outras, que ainda nem aconteceram.

## Preciso dos dois desde o começo?

Comece pequeno e nesta ordem:

1. Um aviso de que o serviço está **fora do ar**, testado por fora.
2. Contagem de requisições, falhas e duração, **com rótulos**.
3. Registros com campos separados.
4. Um aviso sobre a parte que **falha**, no lugar de avisos sobre peças.
5. O caminho completo de cada pedido, quando houver mais de um serviço.

Um site pessoal vive bem com o item 1. Uma loja que cobra dinheiro precisa chegar ao 4.

> [!nao] Achar que a palavra nova aposentou a antiga
>
> Você ainda quer ser acordado quando o site cai. Ter dados ótimos e nenhum aviso significa descobrir o problema pelo cliente.

> [!atencao] Cuidado com a luz verde
>
> Um painel todo verde só garante que as perguntas **escritas** estão bem. Quando o cliente reclama e a tela diz que está tudo certo, acredite no cliente.
