> [!definicao]
>
> O **domínio** é a parte do código com as regras do negócio: preço, horário, limite. Se ele estiver em [funções comuns](/conceitos/dominio-aplicacao-dados-e-tela-no-react-native), sem tela e sem rede, o teste é só **chamar e conferir**. Não precisa de celular, emulador nem servidor.

> [!analogia] Provar o molho na colher
>
> A cozinheira não espera o almoço ser servido para descobrir se faltou sal. Ela tira **uma colher** do molho e prova. Falta? Ajusta e prova outra vez. Leva segundos. Se só provasse com o prato montado, na mesa, com vinte convidados, cada ajuste custaria um almoço inteiro. A regra é o molho. O aplicativo aberto no celular é o almoço.

```animacao
molho-rn
```

## Uma regra de verdade

Quem encomenda na Feirinha escolhe a hora da retirada. A regra: de meia em meia hora, a barraca precisa de **uma hora** para separar, e ninguém retira depois que ela fecha.

```ts src/retirada/dominio/horarios.ts
export type Expediente = { abreAs: number; fechaAs: number };

const PREPARO_EM_MINUTOS = 60;
const PASSO_EM_MINUTOS = 30;

export function horariosDeRetirada(agora: Date, { abreAs, fechaAs }: Expediente): string[] {
  const minutoAtual = agora.getHours() * 60 + agora.getMinutes();
  const primeiro = Math.max(abreAs * 60, minutoAtual + PREPARO_EM_MINUTOS);
  const horarios: string[] = [];

  for (let m = Math.ceil(primeiro / PASSO_EM_MINUTOS) * PASSO_EM_MINUTOS; m < fechaAs * 60; m += PASSO_EM_MINUTOS) {
    horarios.push(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`);
  }
  return horarios;
}
```

A função **recebe** a hora. Se ela chamasse `new Date()` por dentro, o teste daria um resultado de manhã e outro à tarde.

## Os limites, em uma tabela

O erro mora nas beiradas: um minuto antes, na hora exata, um minuto depois. O `test.each` roda o mesmo teste para cada linha:

```ts src/retirada/dominio/horarios.test.ts
import { horariosDeRetirada } from './horarios';

const banca = { abreAs: 7, fechaAs: 13 };

test.each([
  ['06:00', '07:00', 12],
  ['08:00', '09:00', 8],
  ['08:01', '09:30', 7],
  ['11:30', '12:30', 1],
  ['11:31', undefined, 0],
  ['14:00', undefined, 0],
])('às %s, o primeiro horário é %s e há %i opções', (hora, primeiro, quantos) => {
  const horarios = horariosDeRetirada(new Date(`2026-12-28T${hora}:00`), banca);
  expect(horarios[0]).toBe(primeiro);
  expect(horarios).toHaveLength(quantos);
});
```

```text Saída
 PASS  src/retirada/dominio/horarios.test.ts
  ✓ às 06:00, o primeiro horário é 07:00 e há 12 opções (2 ms)
  ✓ às 08:00, o primeiro horário é 09:00 e há 8 opções
  ✓ às 08:01, o primeiro horário é 09:30 e há 7 opções (1 ms)
  ✓ às 11:30, o primeiro horário é 12:30 e há 1 opções
  ✓ às 11:31, o primeiro horário é undefined e há 0 opções
  ✓ às 14:00, o primeiro horário é undefined e há 0 opções (1 ms)
```

As duas linhas do meio, 08:00 e 08:01, guardam a decisão mais discutível: quem pede às 8h01 perde o horário das 9h. Se alguém trocar `Math.ceil` por `Math.floor`, é ali que aparece.

## O teste que só passa na sua máquina

```ts fuso.test.ts
test('meio-dia em São Paulo', () => {
  const agora = new Date('2026-12-28T12:00:00-03:00');
  expect(agora.getHours()).toBe(12);
});
```

No seu computador, passa. No servidor que roda os testes, que costuma estar no horário universal, UTC:

```text TZ=UTC npx jest fuso
    Expected: 12
    Received: 15
```

O `getHours()` responde no fuso **da máquina**. Fixe um fuso para todos, no alto da configuração do Jest:

```js jest.config.js
process.env.TZ = 'America/Sao_Paulo';

module.exports = { preset: 'jest-expo' };
```

O teste fica igual em todo lugar. A regra, porém, continua com uma dúvida: e se a pessoa estiver viajando, com o celular em outro fuso? Se isso importar no seu caso, calcule a hora no fuso **da feira**:

```ts src/retirada/dominio/hora-da-feira.ts
const relogio = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: 'numeric', hourCycle: 'h23' });

export const horaDaFeira = (agora: Date): number => Number(relogio.format(agora));
```

## Deixe o computador sortear

Na tabela, você testa os casos em que pensou. No **teste de propriedade**, você escreve uma frase que vale **sempre**, e a biblioteca sorteia os valores. Exemplo: amigos dividem a encomenda. A frase é “a soma das partes é igual ao total”.

```ts src/divisao/dominio/dividir.ts
export function dividir(totalEmCentavos: number, pessoas: number): number[] {
  const parte = Math.round(totalEmCentavos / pessoas);
  return Array.from({ length: pessoas }, () => parte);
}
```

```ts src/divisao/dominio/dividir.test.ts
import * as fc from 'fast-check';
import { dividir } from './dividir';

test('a soma das partes é o total', () => {
  fc.assert(
    fc.property(fc.integer({ min: 0, max: 100_000 }), fc.integer({ min: 1, max: 12 }), (total, pessoas) => {
      const soma = dividir(total, pessoas).reduce((a, b) => a + b, 0);
      expect(soma).toBe(total);
    }),
  );
});
```

```text Saída (as linhas principais)
  ● a soma das partes é o total

    Property failed after 1 tests
    { seed: -1664834602, path: "0:1:0:0:0:0:1:0:0:0:0:0:0:0:0:0:0", endOnFailure: true }
    Counterexample: [1564,3]
    Shrunk 16 time(s)

        Expected: 1564
        Received: 1563
```

R$ 15,64 para três pessoas: cada uma paga R$ 5,21, e falta um centavo. A biblioteca `fast-check` sorteou, achou o erro e deu 16 passos para **encolher** o exemplo, até um pequeno o bastante para fazer a conta de cabeça. O `seed` repete o mesmo sorteio, se você precisar.

O conserto dá os centavos que sobram aos primeiros da fila:

```ts src/divisao/dominio/dividir-certo.ts
export function dividir(totalEmCentavos: number, pessoas: number): number[] {
  const parte = Math.floor(totalEmCentavos / pessoas);
  const sobra = totalEmCentavos % pessoas;
  return Array.from({ length: pessoas }, (_, i) => parte + (i < sobra ? 1 : 0));
}
```

Com ele, os cem sorteios de cada rodada passam. Usamos a versão 4 (`npm install --save-dev fast-check@4`). Em 28/12/2026, com a 5, o Jest 30 encerrava no meio quando a propriedade falhava, em vez de mostrar o erro no relatório.

## Quanto custa

Cada caso da tabela levou de 0 a 2 ms. O arquivo inteiro, com a partida do Jest, cerca de 0,6 segundo no nosso computador. Um arquivo que desenha uma tela levou **o mesmo tanto**. Então o ganho não está no relógio. Está em outros três lugares:

- a falha aponta a conta errada, e não um texto que não apareceu;
- mudar a tela não quebra o teste da regra;
- vinte casos cabem em vinte linhas.

Rode enquanto digita, com `npx jest --watch`. O Jest repete só o que depende do que você mudou.

> [!nao] Testar a regra pela tela
>
> Desenhar a tela, tocar em seis botões e ler um texto para saber se 899 × 2 dá 1798. O teste quebra quando o texto muda, e o defeito fica longe da causa. Se a regra só pode ser testada assim, ela está no lugar errado.

> [!atencao] O teste não substitui o servidor
>
> A regra roda no aparelho para responder depressa. Mas o aparelho é da pessoa, e o relógio dele também. O servidor repete a conta. Se os dois usam a mesma função, por um [pacote compartilhado](/conceitos/monorepo-com-expo), o mesmo teste cobre os dois.
