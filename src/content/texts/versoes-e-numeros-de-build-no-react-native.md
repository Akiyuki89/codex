> [!definicao]
>
> Todo aplicativo tem **dois números**. A **versão**, como `1.4.0`, é a que a pessoa vê na loja. O **número de build**, como `57`, identifica cada pacote montado. No Android ele se chama `versionCode`, e no iPhone, `buildNumber`.

> [!analogia] O lote na caixa de leite
>
> Na frente da caixa está escrito “Leite integral”, e isso muda pouco. No topo há um **número de lote** carimbado. Você nunca olha para ele. A fábrica olha: se uma máquina falhou na terça, é pelo lote que se sabe quais caixas recolher. Duas caixas iguais na frente podem ser de lotes diferentes. Dois lotes **nunca** têm o mesmo número.

```animacao
lote-rn
```

## Os dois lado a lado

| | Versão | Número de build |
| --- | --- | --- |
| Campo no `app.json` | `version` | `android.versionCode` e `ios.buildNumber` |
| Quem lê | A pessoa | A loja e a equipe |
| Quando muda | A cada lançamento | A cada pacote enviado |
| Pode repetir? | Pode, enquanto você testa | Não |

Para chegar à versão `1.4.0`, você pode montar cinco pacotes: 53, 54, 55, 56 e 57. Os quatro primeiros tinham defeitos achados no teste. O público recebe o 57.

A Play Store recusa um pacote com `versionCode` já usado. O Android também não instala um pacote com número **menor** que o do já instalado. Por isso não existe “voltar para o 56”: a volta atrás é um 58 com o código antigo.

## Que versão usar

O costume é `maior.menor.correção`:

- **Correção**, 1.4.**1**: consertou um defeito.
- **Menor**, 1.**5**.0: ganhou algo novo.
- **Maior**, **2**.0.0: mudou tanto que a pessoa vai estranhar.

Aqui a regra é de comunicação. Diferente de uma biblioteca, nenhum código depende do seu número de versão. Com uma exceção, que vem mais abaixo.

## Deixar a EAS contar

Aumentar o número à mão funciona até o dia em que alguém esquece, e a loja recusa o envio meia hora depois. A EAS guarda o contador no servidor dela:

```json eas.json (trecho)
{
  "cli": { "appVersionSource": "remote" },
  "build": {
    "production": { "autoIncrement": true }
  }
}
```

Com `remote`, os números escritos no `app.json` são **ignorados**. Pode apagá-los. A `version` continua sua: a EAS não mexe nela.

Se o aplicativo já está na loja com o número 57, conte isso à EAS antes do primeiro envio:

```bash
eas build:version:set
```

E, para montar no seu computador com o mesmo número, `eas build:version:sync` traz o valor para o projeto. Os dois comandos pedem conta, e não foram executados aqui.

## Mostrar no aplicativo

```tsx src/ajustes/rodape-da-versao.tsx
import * as Application from 'expo-application';
import { Text } from 'react-native';

export function RodapeDaVersao() {
  const versao = Application.nativeApplicationVersion;
  const build = Application.nativeBuildVersion;
  return <Text selectable>{`Versão ${versao} (${build})`}</Text>;
}
```

Os valores vêm do pacote instalado, e não do JavaScript. Quando a Zuleide mandar uma foto do defeito, esse rodapé diz qual pacote procurar. O `selectable` deixa copiar o texto.

## A versão mínima

Ninguém é obrigado a atualizar. Meses depois, haverá gente com a `1.2.0` falando com o servidor de hoje. Um dia você precisará avisar que ela não serve mais.

A comparação tem uma armadilha. Como texto, a `1.10.0` vem **antes** da `1.9.0`, porque o `1` vem antes do `9`. Compare número por número:

```ts src/dominio/versao.ts
export function compararVersoes(a: string, b: string): number {
  const partesA = a.split('.').map(Number);
  const partesB = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) {
    const diferenca = (partesA[i] ?? 0) - (partesB[i] ?? 0);
    if (diferenca !== 0) return Math.sign(diferenca);
  }
  return 0;
}

export type Situacao = 'em-dia' | 'ha-nova' | 'nao-serve-mais';

export function situacaoDaVersao(
  instalada: string,
  servidor: { minima: string; atual: string },
): Situacao {
  if (compararVersoes(instalada, servidor.minima) < 0) return 'nao-serve-mais';
  if (compararVersoes(instalada, servidor.atual) < 0) return 'ha-nova';
  return 'em-dia';
}
```

```ts src/dominio/versao.test.ts
import { compararVersoes, situacaoDaVersao } from './versao';

test('a 1.10.0 é mais nova que a 1.9.0', () => {
  expect('1.10.0' > '1.9.0').toBe(false);
  expect(compararVersoes('1.10.0', '1.9.0')).toBe(1);
});

test.each([
  ['1.2.0', 'nao-serve-mais'],
  ['1.4.0', 'ha-nova'],
  ['1.10.0', 'em-dia'],
])('a versão %s está %s', (instalada, esperado) => {
  expect(situacaoDaVersao(instalada, { minima: '1.4.0', atual: '1.10.0' })).toBe(esperado);
});
```

O aplicativo pergunta ao servidor `{ minima, atual }` ao abrir. Em `ha-nova`, um convite discreto. Em `nao-serve-mais`, uma tela com um botão para a loja. Se o servidor não responder, **deixe entrar**: uma falha de rede não pode trancar todo mundo do lado de fora.

> [!sim] Ponha a versão mínima no primeiro lançamento
>
> A tela de “atualize” só ajuda quem já tem um aplicativo que sabe perguntar. Criada na versão 5, ela não alcança as quatro primeiras.

> [!nao] Subir a mínima para forçar novidade
>
> A pessoa está na fila da feira, sem Wi-Fi, e o aplicativo exige baixar 60 MB. Guarde o bloqueio para o que quebra dinheiro, dados ou segurança.

> [!atencao] As lojas demoram a mostrar a versão nova
>
> O pacote aprovado não aparece para todos no mesmo minuto, e a [liberação gradual](/conceitos/liberacao-gradual-e-volta-atras-no-react-native) segura parte do público. Só suba a mínima quando a versão nova estiver em 100%.
