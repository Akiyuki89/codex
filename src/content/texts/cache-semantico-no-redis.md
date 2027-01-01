> [!definicao]
>
> **Cache semântico** guarda respostas e as encontra pelo **sentido** da pergunta. "Vocês abrem domingo?" e "funciona no domingo?" têm palavras diferentes e a mesma resposta. Perguntar a um modelo de IA custa dinheiro e segundos; lembrar custa quase nada.

> [!analogia] A Ana já respondeu isso hoje
>
> "Tem estacionamento?", pergunta um. "Dá para parar o carro aí?", pergunta outro. Um **robô de frases exatas** acharia que são duas perguntas e chamaria o Beto nas duas. A **Ana** reconhece: é a mesma coisa. Mas ela tem juízo: "tem vaga para **moto**?" é **parecida, e não é igual**. Aí ela pergunta ao Beto.

```animacao
ana-ja-respondeu-redis
```

## Como funciona

**Uma pergunta chega**

```fluxo
Transformar em vetor | Um modelo de embedding, rápido e barato
Procurar a mais próxima | VSIM no Redis
Nota acima do limite? | Devolve a resposta guardada
Abaixo? | Chama a IA e guarda a nova
```

## Uma versão que dá para rodar

Um embedding de verdade vem de um modelo de IA. Para você rodar sem conta em lugar nenhum, usamos um **de mentira**: ele conta a presença de alguns assuntos. A parte do Redis é a mesma.

```js semantico.js
import { createClient } from 'redis'
const redis = await createClient({ url: process.env.REDIS_URL }).connect()
await redis.flushAll()

const assuntos = [/carro|estaciona|vaga|parar/, /domingo|abre|aberto|funciona|hor[aá]rio/, /moto/, /pre[cç]o|custa|quanto/]
const vetor = (frase) => assuntos.map((a) => (a.test(frase.toLowerCase()) ? 1 : 0.05))

let chamadas = 0
const perguntarIA = async (frase) => { chamadas++; return `resposta da IA para "${frase}"` }

async function responder(frase, limite = 0.95) {
  const [perto] = Object.entries(await redis.vSimWithScores('perguntas', vetor(frase), { COUNT: 1 }))
  if (perto && perto[1] >= limite) {
    return { de: 'cache', nota: perto[1].toFixed(3), texto: await redis.get(`resposta:${perto[0]}`) }
  }
  const texto = await perguntarIA(frase)
  await redis.vAdd('perguntas', vetor(frase), frase)
  await redis.set(`resposta:${frase}`, texto, { EX: 3600 })
  return { de: 'IA', nota: perto ? perto[1].toFixed(3) : '-', texto }
}

for (const frase of ['Tem onde parar o carro?', 'Vocês têm vaga?', 'Tem vaga para moto?', 'Abre no domingo?', 'Qual o horário?']) {
  const r = await responder(frase)
  console.log(`${frase.padEnd(24)} ${r.de.padEnd(6)} nota ${r.nota}`)
}
console.log('Chamadas à IA:', chamadas, 'de 5')
redis.close()
```

O resultado:

```text saída
Tem onde parar o carro?  IA     nota -
Vocês têm vaga?          cache  nota 1.000
Tem vaga para moto?      IA     nota 0.870
Abre no domingo?         IA     nota 0.551
Qual o horário?          cache  nota 1.000
Chamadas à IA: 3 de 5
```

A pergunta da **moto** ficou parecida com a do carro, mas abaixo do limite, e foi para a IA. Foi o certo.

## O limite é tudo

| Limite | O que acontece |
| --- | --- |
| Alto demais (0,99) | Quase nada é reaproveitado |
| Ajustado com exemplos seus | Economiza sem errar |
| Baixo demais (0,80) | "Quero cancelar" recebe a resposta de "quero comprar" |

Não copie o número de um tutorial: ele muda conforme o modelo. Junte cem pares de perguntas reais, marque quais têm **a mesma resposta** e escolha o limite que acerta nelas.

## O que nunca vai para esse cache

- Respostas **pessoais**: "qual é o meu saldo?" é igual para todos e diferente para cada um. Separe por usuário, ou não guarde.
- O que **muda**: estoque, preço, horário de hoje. Prazo curto, ou não guarde.
- Respostas em que um erro custa caro: saúde, contrato, dinheiro.

## Memória de um agente

Um **agente** é um programa de IA que conversa e age. Ele esquece tudo entre uma chamada e outra; quem lembra é você. O Redis serve às duas memórias:

| Memória | O que guarda | No Redis |
| --- | --- | --- |
| **Curta** | As últimas mensagens da conversa | Lista com `LTRIM`, ou stream, com prazo |
| **Longa** | Fatos: "a Rosa é alérgica a camarão" | Conjunto de vetores com atributos |

```text conversa
> RPUSH conversa:7 "Rosa: oi" "IA: oi, Rosa" "Rosa: quero uma pizza"
(integer) 3
> LTRIM conversa:7 -20 -1
OK
> EXPIRE conversa:7 3600
(integer) 1
> VADD fatos:rosa VALUES 3 0.9 0.1 0.2 "alérgica a camarão" SETATTR '{"desde":"2027-01-01"}'
(integer) 1
> VSIM fatos:rosa VALUES 3 0.8 0.2 0.1 COUNT 1 WITHATTRIBS
1) "alérgica a camarão"
2) "{\"desde\":\"2027-01-01\"}"
```

Antes de responder, o agente busca os fatos mais próximos do assunto e os coloca na pergunta ao modelo. Um fato importante como uma alergia deve ir **sempre**, e não só quando a busca achar.

> [!nao] Produtos prontos
>
> A empresa do Redis oferece um cache semântico como serviço, e há bibliotecas abertas, como a RedisVL, em Python. Não as testamos aqui. A ideia por baixo é a deste artigo.

> [!atencao] Uma pessoa não pode ler a memória da outra
>
> Coloque o identificador do usuário **no nome da chave**, como `fatos:rosa`, e não só em um filtro. Um filtro esquecido mostra a conversa de alguém a um estranho. E ofereça um jeito de apagar tudo.
