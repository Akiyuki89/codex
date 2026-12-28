> [!definicao]
>
> **Monitorar** é acompanhar a saúde do aplicativo no celular dos outros, com poucos números e um limite combinado para cada um. O [relatório de falhas](/conceitos/relatorio-de-falhas-em-producao-no-react-native) conta **o que** quebrou. O monitoramento diz **se** algo está fora do normal.

> [!analogia] A babá eletrônica
>
> O aparelho fica no quarto do bebê, e a luz verde fica na cozinha. Os pais jantam olhando de vez em quando. Um resmungo não acende nada; choro forte acende a vermelha. E o aparelho bom tem mais uma: a luz que avisa quando **perdeu o sinal**. Silêncio com sinal é sono. Silêncio sem sinal pode ser qualquer coisa.

```animacao
baba-rn
```

## Quatro perguntas

| Pergunta | Número | Onde ver |
| --- | --- | --- |
| Está em pé? | Sessões sem falha | Sentry, Expo Observe, Play Console |
| Está rápido? | Tempo de abertura, travamentos | [Medidas dos aparelhos](/conceitos/performance-nos-aparelhos-dos-usuarios-no-react-native) |
| Está servindo? | Encomendas fechadas por sessão | O seu servidor |
| As pessoas estão contentes? | Nota e comentários da versão | As lojas |

Uma **sessão** é um uso, da abertura até sair. Se em 1.000 sessões 4 falharam, são 99,6% **sem falha**.

A terceira pergunta é a que mais se esquece. Um botão “Fechar encomenda” que não responde não gera falha nenhuma. As duas primeiras linhas ficam verdes, e a feira vende zero.

## Os limites do Google

A Play Store mede com os próprios aparelhos, no painel **Android vitals**. Passou do limite, o aplicativo aparece menos na busca e pode ganhar um aviso na página. Lido em 28/12/2026:

| Medida, por pessoa ativa no dia | Limite geral | Em um modelo de celular |
| --- | --- | --- |
| Falha percebida | 1,09% | 8% |
| Travamento percebido (ANR) | 0,47% | 8% |

**Percebida** quer dizer com o aplicativo em uso, à vista da pessoa. O Google olha os últimos 28 dias, então um dia ruim demora a sair da conta. A partir de 15 de fevereiro de 2027, o uso de memória também pode afetar a posição.

A Apple mostra falhas e travamentos no App Store Connect e no Xcode, de quem aceitou compartilhar.

## Comparar versões

Olhar só o total esconde a versão nova, que ainda tem pouca gente. Separe:

```ts src/dominio/saude-da-versao.ts
export type Medida = { versao: string; sessoes: number; falhas: number; encomendas: number };

export type Veredito = 'poucos-dados' | 'parar' | 'seguir';

const semFalha = (m: Medida) => 1 - m.falhas / m.sessoes;
const conversao = (m: Medida) => m.encomendas / m.sessoes;

export function avaliar(nova: Medida, anterior: Medida): Veredito {
  if (nova.sessoes < 1000) return 'poucos-dados';
  if (semFalha(nova) < 0.995) return 'parar';
  if (conversao(nova) < conversao(anterior) * 0.8) return 'parar';
  return 'seguir';
}
```

```ts src/dominio/saude-da-versao.test.ts
import { avaliar } from './saude-da-versao';

const anterior = { versao: '1.4.0', sessoes: 40_000, falhas: 80, encomendas: 6_000 };

test('não decide com pouca gente', () => {
  const nova = { versao: '1.5.0', sessoes: 300, falhas: 0, encomendas: 40 };
  expect(avaliar(nova, anterior)).toBe('poucos-dados');
});

test('para quando falha demais', () => {
  const nova = { versao: '1.5.0', sessoes: 2_000, falhas: 14, encomendas: 300 };
  expect(avaliar(nova, anterior)).toBe('parar');
});

test('para quando ninguém falha e ninguém compra', () => {
  const nova = { versao: '1.5.0', sessoes: 2_000, falhas: 0, encomendas: 12 };
  expect(avaliar(nova, anterior)).toBe('parar');
});

test('segue quando está igual ou melhor', () => {
  const nova = { versao: '1.5.0', sessoes: 2_000, falhas: 3, encomendas: 310 };
  expect(avaliar(nova, anterior)).toBe('seguir');
});
```

Os números 1.000, 99,5% e 80% são **escolhas nossas**. Troque pelos seus, olhando a sua história. O terceiro teste é o do botão mudo.

Compare sábado com sábado. A feira de terça tem um décimo do movimento, e qualquer diferença parece desastre.

## O alarme

Um alarme precisa de três coisas escritas: **o limite**, **quem recebe** e **o que essa pessoa faz**. Por exemplo: “Menos de 99,5% por meia hora. Vai para quem está de plantão. Ela para a [liberação](/conceitos/liberacao-gradual-e-volta-atras-no-react-native) e avisa a banca.”

Crie também o alarme do **silêncio**: nenhuma encomenda no sábado, das 7h às 9h. É a luz da babá que perdeu o sinal.

Quem quer definir limites com método encontra em [SLI, SLO e SLA](/conceitos/sli-slo-sla).

## Os comentários

Leia os de uma e duas estrelas da versão nova. “Não abre no meu Moto” chega antes de qualquer painel, porque vem com o motivo.

Peça avaliação na hora boa: depois que a pessoa retirou a encomenda e deu tudo certo.

```ts src/avaliacao/pedir-avaliacao.ts
import * as StoreReview from 'expo-store-review';

export async function pedirAvaliacao(encomendasRetiradas: number) {
  if (encomendasRetiradas !== 3) return;
  if (await StoreReview.hasAction()) await StoreReview.requestReview();
}
```

O sistema decide se mostra a janela, e pode não mostrar. Por isso a documentação manda não ligar esse pedido a um botão, nem perguntar antes “você gostou?”.

> [!sim] Um painel para a semana inteira
>
> Anote em cima do gráfico cada lançamento, cada atualização pelo ar e cada mudança do servidor. Metade das investigações termina na pergunta “o que mudou às 14h?”.

> [!nao] Vinte alarmes por dia
>
> Na segunda semana, ninguém abre mais. Se um alarme tocou e ninguém fez nada, suba o limite ou apague.

> [!atencao] Você só vê quem tem internet
>
> O relatório fica guardado no celular até haver conexão. O defeito da zona rural chega dias depois. Não conclua nada na primeira hora.
