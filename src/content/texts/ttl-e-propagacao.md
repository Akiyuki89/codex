> [!definicao]
>
> **TTL** (*time to live*, tempo de vida) é o número de segundos em que uma resposta de DNS pode ser lembrada antes de perguntar de novo. **Propagação** é o nome popular para a espera até as respostas velhas vencerem.

> [!analogia] O cardápio impresso
>
> O restaurante mudou o preço. Quem tem o cardápio novo paga certo. Quem está com o **papel antigo na mão** insiste no preço velho, até a data de validade impressa nele. Ninguém "espalha" o preço: os papéis é que vão vencendo.

```animacao
cardapio-vencido-cloudflare
```

## Vendo o tempo correr

Um resolvedor de brinquedo, que lembra das respostas por 3 segundos:

```js resolvedor.js
let oficial = "192.0.2.1"; // o que está no painel
const TTL = 3;
let memoria = null;

function perguntar(agora) {
  if (memoria && agora < memoria.vence) return `${memoria.ip}  (de memória, vence em ${memoria.vence - agora}s)`;
  memoria = { ip: oficial, vence: agora + TTL };
  return `${oficial}  (perguntou de novo)`;
}

for (let s = 0; s <= 5; s++) {
  if (s === 1) oficial = "192.0.2.2"; // você muda o registro no segundo 1
  console.log(`segundo ${s}: ${perguntar(s)}`);
}
```

```bash
node resolvedor.js
```

```text saída
segundo 0: 192.0.2.1  (perguntou de novo)
segundo 1: 192.0.2.1  (de memória, vence em 2s)
segundo 2: 192.0.2.1  (de memória, vence em 1s)
segundo 3: 192.0.2.2  (perguntou de novo)
segundo 4: 192.0.2.2  (de memória, vence em 2s)
segundo 5: 192.0.2.2  (de memória, vence em 1s)
```

A mudança foi feita no segundo 1. O visitante só viu no segundo 3. Troque segundos por horas e você tem a famosa propagação.

## Quais valores usar

| Situação | TTL |
| --- | --- |
| Nuvem laranja | **Auto**: 300 segundos, sem escolha |
| Cinza, dia a dia | `Auto` ou uma hora |
| Cinza, véspera de mudança | 60 segundos |
| Verificações e e-mail, que nunca mudam | Um dia |

Na nuvem cinza dá para ir de **60 segundos** (30 no Enterprise) até **um dia**. TTL alto poupa perguntas. TTL baixo deixa você corrigir depressa.

## A ordem certa para mudar

**Mudança com TTL**

```fluxo
Hoje o TTL é de um dia
Baixe para 60 segundos
Espere UM DIA, até o valor antigo vencer
Agora mude o endereço
Em um minuto, quase todos veem o novo
Tudo certo? Suba o TTL de novo
```

O passo que todos pulam é o terceiro. Quem baixou o TTL cinco minutos antes ainda tem visitantes com a resposta velha valendo por um dia.

## Mudei na nuvem laranja. E agora?

Boa notícia: trocar o IP de um registro **laranja** vale quase na hora. O visitante continua chegando ao mesmo endereço da Cloudflare. Quem muda de destino é ela, por dentro.

## Várias memórias no caminho

O resolvedor não é o único que lembra. O navegador e o sistema também guardam:

| Onde | Como limpar |
| --- | --- |
| Windows | `ipconfig /flushdns` |
| macOS | `sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder` |
| Linux com systemd | `resolvectl flush-caches` |
| Chrome | Abra `chrome://net-internals/#dns` |
| 1.1.1.1 | Página pública `one.one.one.one/purge-cache` |

Para ver a verdade sem memória nenhuma, pergunte direto a quem manda:

```bash
dig +short cloudflare.com @ns3.cloudflare.com
```

```text saída
104.16.132.229
104.16.133.229
```

Troque `ns3.cloudflare.com` pelo **seu** nameserver. Se ele já responde o valor novo, está tudo certo, e falta só esperar.

> [!nao] Mudar de novo porque "não propagou"
>
> A segunda mudança recomeça a espera e confunde mais. Confira no nameserver. Se lá está certo, tire a mão do teclado.

> [!atencao] O "não existe" também é lembrado
>
> Se você testou `novo.exemplo.com.br` **antes** de criar o registro, o resolvedor guardou que ele não existe, por alguns minutos. Crie primeiro, teste depois.
