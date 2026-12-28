> [!definicao]
>
> **Medir direito** é repetir as condições de quem usa: um aparelho **modesto**, com o aplicativo em **modo de produção**, que é o modo da loja. Em desenvolvimento, o React Native faz conferências que ajudam você e atrasam o aplicativo.

> [!analogia] A ponte testada com caminhão
>
> Antes de abrir a ponte, o engenheiro não passa de bicicleta e diz “aguentou”. Ele manda atravessar o **caminhão carregado**. E tira os andaimes antes, porque ninguém vai usar a ponte com andaime. A bicicleta é o seu celular novo. O andaime é o modo de desenvolvimento.

```animacao
ponte-caminhao-rn
```

## Os dois modos

| | Desenvolvimento | Produção |
| --- | --- | --- |
| Avisos e conferências do React | Sim | Não |
| Código | Legível, enviado pelo Metro | Reduzido e pré-compilado |
| `__DEV__` | `true` | `false` |
| Para que serve | Escrever | Medir e publicar |

## O tamanho do engano

Uma tela com 400 linhas redesenhadas a cada toque, medida no Chromium, com 20 toques. O “freio” é um recurso do navegador que finge um processador seis vezes mais lento. A coluna mostra a mediana:

| | Sem freio | Com freio de 6 vezes |
| --- | --- | --- |
| Produção | 11 ms | 61 ms |
| Desenvolvimento | 19 a 22 ms | 508 a 941 ms |

Duas lições:

- Sem freio, o desenvolvimento custou o dobro. Com freio, custou de **8 a 15 vezes** mais. Não existe um desconto fixo para aplicar de cabeça.
- Em produção, 11 ms cabem em um quadro. Na máquina lenta, os mesmos toques levam 61. Quem mede só no aparelho bom não vê o problema.

## Rodar em modo de produção

```bash
# Android
npx expo run:android --variant release

# iOS, em um Mac
npx expo run:ios --configuration Release
```

O comando compila o aplicativo e o instala no aparelho ligado no cabo. Ele não depende mais do Metro. O resultado serve para medir; para publicar, o caminho é outro.

Quer só uma ideia rápida, sem compilar?

```bash
npx expo start --no-dev --minify
```

O Metro entrega o JavaScript em modo de produção. A parte nativa continua a de desenvolvimento, então vale como **estimativa**.

## Escolher o aparelho

- Pergunte aos seus dados: quais aparelhos usam o seu aplicativo? As lojas mostram isso.
- Sem dados, consiga um modelo de entrada com alguns anos de uso.
- O emulador usa o processador do computador. Serve para testar comportamento, não velocidade. A comparação está em [emulador, simulador e celular de verdade](/conceitos/emulador-simulador-e-celular-de-verdade-no-react-native).

## Medir de forma justa

1. Reinicie o aplicativo e deixe a bateria acima da metade, sem economia de energia.
2. Faça o mesmo caminho pelo menos 10 vezes.
3. Jogue fora as primeiras: elas incluem carregamentos que não se repetem.
4. Use a **mediana**, o valor do meio. Um engasgo isolado estraga a média, mas não a mediana.
5. Anote aparelho, versão do sistema, modo e quantidade de dados.

```ts src/desempenho/resumo.ts
export function mediana(medidas: readonly number[]): number {
  if (medidas.length === 0) throw new Error('Sem medidas');
  const ordem = [...medidas].sort((a, b) => a - b);
  const meio = Math.floor(ordem.length / 2);
  return ordem.length % 2 ? ordem[meio]! : (ordem[meio - 1]! + ordem[meio]!) / 2;
}
```

```ts src/desempenho/resumo.test.ts
import { mediana } from './resumo';

test('um engasgo isolado não muda a mediana', () => {
  const medidas = [12, 11, 12, 240, 11];
  expect(mediana(medidas)).toBe(12);
  expect(medidas.reduce((a, b) => a + b) / medidas.length).toBeCloseTo(57.2);
});
```

## Tirar as mensagens

O `console.log` também ocupa a thread do JavaScript, e a documentação do React Native o cita como gargalo. O empacotador pode apagar todos na produção:

```js metro.config.js
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
config.transformer.minifierConfig = {
  compress: { drop_console: ['log', 'info'] },
};

module.exports = config;
```

Na forma `drop_console: true`, conferimos o pacote gerado: o texto da mensagem sumiu. A lista acima apaga só `log` e `info`, e mantém `warn` e `error`.

> [!nao] Otimizar pelo que se viu em desenvolvimento
>
> Você pode gastar um dia consertando uma lentidão que só existe com os andaimes. Confirme em produção **antes** de mexer.

> [!atencao] O contrário também acontece
>
> Há defeito que só aparece em produção: código que dependia de `__DEV__`, permissão que faltou, ordem de carregamento. Abra o aplicativo em modo de produção toda semana, e não só na véspera de publicar.
