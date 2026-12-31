> [!definicao]
>
> **Eleição** é a votação em que os servidores escolhem um novo **primário**. Ela acontece quando o atual some ou é tirado de propósito.

> [!analogia] Capitão do time
>
> O capitão se machuca. O time olha para os lados e, em segundos, **vota** em outro. Precisa de **mais da metade** dos jogadores. E ninguém vota em quem chegou agora e **não sabe o placar**.

```animacao
capitao-do-time-mongodb
```

## Derrubar o primário

Um programa grava sem parar, enquanto o primário é desligado à força:

```bash gravar.sh
docker compose exec -T mongo2 mongosh "mongodb://mongo1,mongo2,mongo3/loja?replicaSet=rs0&retryWrites=false" --quiet --eval '
  let erros = 0, ok = 0, ultima = Date.now(), buraco = 0;
  const fim = Date.now() + 22000;
  while (Date.now() < fim) {
    try {
      db.batidas.insertOne({ em: new Date() }, { writeConcern: { w: 1 } });
      ok++; buraco = Math.max(buraco, Date.now() - ultima); ultima = Date.now();
    } catch (e) { erros++; }
    sleep(50);
  }
  db.batidas.drop();
  print(`gravou ${ok} vezes; maior buraco: ${Math.round(buraco / 1000)} s`);
'
```

```bash
bash gravar.sh &
sleep 3
docker compose kill mongo1
wait
docker compose exec mongo2 mongosh --quiet --eval 'rs.status().members.map((m) => m.name + " " + m.stateStr)'
```

```text saída
gravou 222 vezes; maior buraco: 11 s
[
  'mongo1:27017 (not reachable/healthy)',
  'mongo2:27017 PRIMARY',
  'mongo3:27017 SECONDARY'
]
```

Quase todo o buraco é a **espera**: os outros aguardam 10 segundos sem notícia antes de concluir que ele caiu. A votação em si leva uma fração de segundo.

## De propósito é mais rápido

Em uma manutenção, avise antes:

```js exemplo
rs.stepDown()
```

O primário espera um secundário ficar em dia, larga o posto, e o outro assume **sem os 10 segundos**. Troque o líder assim, e nunca pelo botão de desligar.

## Quem pode ganhar

**A votação**

```fluxo
Um secundário não ouve o primário por 10 s -> Ele se candidata -> Os outros conferem se ele está em dia -> Maioria dos votos: vira primário
```

| Servidores que votam | Maioria | Aguenta cair |
| --- | --- | --- |
| 1 | 1 | 0 |
| 3 | 2 | 1 |
| 4 | 3 | 1 |
| 5 | 3 | 2 |

Quatro aguentam o **mesmo** que três. Por isso, use número ímpar.

## Sem maioria, ninguém manda

Se dois de três caem, o que sobrou vira secundário, mesmo que fosse o primário. Ele aceita leituras de quem permitir, e **nenhuma gravação**. Parece ruim, mas evita dois chefes ao mesmo tempo, como se vê na [divisão da rede](/conceitos/particao-de-rede-no-mongodb).

```ramos
O que a minha aplicação sente?
Gravação simples, com retryWrites (o padrão) -> O driver espera e tenta de novo
updateMany no meio da queda -> Erro. Trate no código
Leitura com secondaryPreferred -> Continua, nos secundários
```

> [!nao] Baixar o `electionTimeoutMillis` para 1 segundo
>
> Qualquer soluço da rede vira uma eleição, e cada eleição é um buraco. O padrão de 10 segundos é um bom equilíbrio. Mexa só com medidas na mão.

> [!atencao] Ensaie
>
> Rode o `rs.stepDown()` no ambiente de teste, em pleno uso, e veja o que a sua aplicação faz. É melhor descobrir em uma terça à tarde do que em um sábado de madrugada.
