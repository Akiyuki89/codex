> [!definicao]
>
> Uma **nova tentativa** (*retry*) repete um pedido que falhou por um motivo passageiro. O **tempo limite** (*timeout*) é quanto se espera antes de desistir. Os dois andam juntos: sem limite, a primeira tentativa pode nunca terminar.

> [!analogia] O telefone que dá ocupado
>
> Você liga para marcar um exame. Deu **ocupado**: espera um minuto e tenta de novo. Ocupado outra vez: espera cinco. Ninguém disca sem parar, porque só ocupa mais a linha. Se a voz diz “este número **não existe**”, você não repete: confere o número. E se a ligação cai **depois** de você dizer “pode marcar”, a primeira pergunta ao religar é: “já está marcado?”.

```animacao
telefone-ocupado-rn
```

Quanto o `fetch` espera sozinho? No iPhone, um minuto sem receber nada. No Android, o React Native configura o prazo como **zero**, que ali quer dizer “sem limite”. O limite precisa ser seu.

## Ocupado, ou não existe?

| O que veio | Quer dizer | Repetir? |
| --- | --- | --- |
| Erro do `fetch` | Sem rede, ou caiu no meio | Sim |
| Passou do tempo limite | Lento demais | Sim |
| 408, 429, 502, 503, 504 | O servidor está cheio ou voltando | Sim, com calma |
| 500 | O servidor quebrou | Uma vez, talvez |
| 400, 422 | O pedido está errado | Não: vai errar igual |
| 401 | Crachá vencido | Só depois de [renovar](/conceitos/cliente-de-api-com-tipos-no-react-native) |
| 403, 404 | Não pode, não existe | Não |

## Discar, esperar, desistir

```ts tentar.ts
type Opcoes = {
  vezes?: number;
  limite?: number;
  sinal?: AbortSignal;
  sortear?: () => number;
  dormir?: (ms: number) => Promise<void>;
};

const passageiros = new Set([408, 429, 502, 503, 504]);
const pausa = (ms: number) => new Promise<void>((acordar) => setTimeout(acordar, ms));

export function quantoEsperar(tentativa: number, sortear = Math.random) {
  const teto = Math.min(1000 * 2 ** tentativa, 15_000);
  return Math.round(teto / 2 + (sortear() * teto) / 2);
}

export async function tentar(pedir: (sinal: AbortSignal) => Promise<Response>, opcoes: Opcoes = {}) {
  const { vezes = 3, limite = 10_000, sinal, sortear, dormir = pausa } = opcoes;

  for (let tentativa = 0; ; tentativa++) {
    const ultima = tentativa === vezes - 1;
    const prazo = AbortSignal.timeout(limite);
    let espera = quantoEsperar(tentativa, sortear);

    try {
      const resposta = await pedir(sinal ? AbortSignal.any([sinal, prazo]) : prazo);
      if (!passageiros.has(resposta.status) || ultima) return resposta;
      const pedida = Number(resposta.headers.get('Retry-After'));
      if (pedida > 0) espera = pedida * 1000;
    } catch (erro) {
      if (sinal?.aborted || ultima) throw erro;
    }

    await dormir(espera);
    if (sinal?.aborted) throw sinal.reason;
  }
}
```

- **`AbortSignal.timeout`** desliga sozinho depois do prazo. **`any`** junta dois motivos para desligar: o prazo, ou a pessoa que saiu da tela.
- **`2 ** tentativa`** dobra a espera: 1, 2, 4 segundos. O teto de 15 evita exagero.
- **O sorteio** existe por causa dos outros. Se o servidor cai e mil celulares esperam **exatamente** 1 segundo, os mil voltam juntos e o derrubam de novo.
- **`Retry-After`** é o servidor dizendo quanto esperar. Ele sabe mais do que nós.

Três quedas seguidas do servidor, com o sorteio no meio da faixa:

```text O que o teste registrou
1ª tentativa: 503   espera 750 ms
2ª tentativa: 503   espera 1500 ms
3ª tentativa: 503   devolve a resposta
```

## A ligação que caiu depois do “pode marcar”

O caso difícil não é o pedido que **não chegou**. É a **resposta** que se perdeu. A pessoa tocou em “Fechar pedido”, o servidor criou, e o ônibus entrou no túnel. O aplicativo só viu um erro. Se repetir, são dois pedidos.

A saída é dar um número à **intenção**, antes da primeira tentativa, e mandá-lo em todas:

```ts fechar-pedido.ts
import * as Crypto from 'expo-crypto';
import { tentar } from './tentar';

export const novaIntencao = () => Crypto.randomUUID();

export function fecharPedido(endereco: string, intencao: string, itens: Record<string, number>) {
  return tentar((sinal) =>
    fetch(endereco, {
      method: 'POST',
      signal: sinal,
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': intencao },
      body: JSON.stringify({ itens }),
    }),
  );
}
```

O servidor guarda a chave. Se ela voltar, ele devolve o pedido **que já existe**. O nome disso é [idempotência](/conceitos/idempotencia-no-express): repetir não muda o resultado.

A chave nasce quando a pessoa **abre** a tela de confirmação, e não dentro da função. Se nascesse a cada chamada, um segundo toque seria outra intenção.

> [!sim] Repita sozinho o que só lê
>
> Buscar a lista três vezes não faz mal a ninguém.

> [!nao] Repita sozinho um POST sem chave
>
> Você está apostando que o primeiro não chegou.

## O que a pessoa vê

| Situação | Diga | Ofereça |
| --- | --- | --- |
| Sem rede | “Você está sem internet.” | O que já estava guardado |
| Demorou ou caiu | “Não conseguimos falar com a feira.” | Tentar de novo |
| 404 | “Esta barraca não existe mais.” | Voltar à lista |
| 422 | O campo exato que precisa mudar | O formulário, com o texto intacto |
| Formato, 500 | “Algo deu errado do nosso lado.” | Tentar mais tarde, e avise a equipe |

> [!nao] “Erro: undefined is not a function”
>
> A pessoa não tem o que fazer com isso.

> [!nao] Apagar a tela para mostrar o erro
>
> Se havia uma lista de dez minutos atrás, ela vale mais do que um triângulo. Deixe-a e avise em uma linha.

> [!atencao] Dez segundos parados parecem uma hora
>
> O limite serve ao programa. Para a pessoa, mude a tela **antes**: aos 3 segundos, um “está demorando mais que o normal”. E não some os dois cuidados: se o [TanStack Query](/conceitos/tanstack-query-no-react-native) já repete três vezes, e você repete três por dentro, são nove pedidos.
