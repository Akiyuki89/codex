> [!definicao]
>
> Um **teste visual** guarda uma imagem aprovada da tela e, a cada mudança, tira outra e compara. Se forem diferentes demais, ele para e mostra **onde**. Serve para o defeito que nenhuma regra acusa: o botão que mudou de cor, o texto que ficou por baixo de outro.

> [!analogia] O papel vegetal
>
> O professor de desenho põe uma folha de **papel vegetal** sobre o seu mapa. Ela é quase transparente e tem o contorno certo. Onde as linhas coincidem, nada chama a atenção. Onde o rio saiu do lugar, aparecem **duas** linhas. Ele não precisa saber geografia para apontar o erro. Mas precisa do mapa certo no papel, e das duas folhas bem alinhadas.

```animacao
vegetal-rn
```

## Dois jeitos de comparar

| | Snapshot do Jest | Captura de tela |
| --- | --- | --- |
| O que guarda | A **descrição** da tela, em texto | A **imagem** da tela |
| Onde roda | No computador, em memória | Em um emulador |
| Pega | Estilo ou texto que mudou | Qualquer coisa visível |
| Deixa passar | Sobreposição, corte, fonte que não carregou | Pouco |
| Custa | Segundos | Minutos, e um lugar para as imagens |

## O snapshot do Jest

```tsx desenho-da-linha.test.tsx
import { render, screen } from '@testing-library/react-native';
import { LinhaDaSacola } from '@/sacola/tela/linha-da-sacola';

test('desenho da linha', async () => {
  await render(<LinhaDaSacola nome="Uva" quantidade={2} aoMudar={jest.fn()} />);
  expect(screen.toJSON()).toMatchSnapshot();
});
```

Na primeira vez, ele grava um arquivo `.snap`. Nas outras, compara. Mudamos o espaço da [linha da sacola](/conceitos/jest-e-react-native-testing-library) de 16 para 12:

```text Saída (encurtada)
    - Snapshot  - 1
    + Received  + 1

            "alignItems": "center",
            "flexDirection": "row",
    -       "gap": 16,
    +       "gap": 12,

 › 1 snapshot failed. Inspect your code changes or re-run jest with `-u` to update them.
```

Ele acertou. O incômodo é outro: ele sabe que **mudou**, mas não sabe se ficou ruim. Uma linha com dois botões já gerou um arquivo de 100 linhas. Uma tela inteira gera milhares, e ninguém lê a diferença. A pessoa digita `-u`, de *update*, e aprova sem olhar.

A própria documentação da Expo recomenda testes de ponta a ponta no lugar de snapshots de interface. Se usar, use em coisa pequena: um ícone, um texto formatado.

## A captura de tela

O [Maestro](/conceitos/testes-de-ponta-a-ponta-com-maestro-no-react-native) tira a foto e compara. Primeiro, um fluxo que grava a imagem aprovada:

```yaml .maestro/fotografar-barraca.yml
appId: app.feirinha
---
- launchApp
- tapOn: 'Banca da Zuleide'
- assertVisible: 'Uva'
- waitForAnimationToEnd
- takeScreenshot: barraca
```

A foto sai na pasta de resultados. **Olhe para ela.** Se estiver certa, copie para o lado do fluxo e guarde no Git. Depois, o fluxo que compara:

```yaml .maestro/conferir-barraca.yml
appId: app.feirinha
---
- launchApp
- tapOn: 'Banca da Zuleide'
- assertVisible: 'Uva'
- waitForAnimationToEnd
- assertScreenshot: barraca.png
```

O padrão é aceitar **95%** de semelhança. Parece rigoroso. Testamos na versão web, com dois defeitos plantados na tela da barraca:

| Defeito | Semelhança | Com o limite de 95% |
| --- | --- | --- |
| O botão “Fechar encomenda” ficou azul | 92,54% | Reprovou |
| O valor da sacola **sumiu** | 99,73% | **Aprovou** |

O defeito grave passou. O número mede quanta **área** mudou, e não a importância. O botão ocupa a largura toda. O preço é uma palavra pequena.

## Recorte e aperte

```yaml .maestro/conferir-total.yml
appId: app.feirinha
---
- launchApp
- tapOn: 'Banca da Zuleide'
- assertScreenshot:
    path: total.png
    cropOn:
      id: 'total-da-sacola'
    thresholdPercentage: 99
```

Com `cropOn`, a comparação olha só aquele pedaço. Repetimos o defeito do preço que some:

| Comparação | Semelhança | Limite | Resultado |
| --- | --- | --- | --- |
| Tela inteira | 99,73% | 95%, o padrão | Aprovou |
| Tela inteira | 99,73% | 99,9% | Reprovou |
| Só o total | 98,71% | 99% | Reprovou |

Repare na última linha: mesmo recortado, 98,71% ainda passaria pelos 95%. O nosso texto ocupa a largura toda da tela, e a maior parte do recorte é fundo vazio. São os **dois** ajustes juntos que resolvem. Subir o limite na tela inteira também reprova, mas aí qualquer tremor reprova junto.

## O que faz a imagem tremer

- **O relógio e a bateria** no alto da tela. Recorte.
- **O aparelho.** Fonte, largura e densidade mudam. Use sempre o mesmo modelo de emulador e a mesma versão do sistema.
- **Dados que mudam**: data de hoje, foto vinda da rede. Use um servidor de testes com respostas fixas.
- **Animação** no meio do caminho. Por isso o `waitForAnimationToEnd`.

## Uma vitrine em vez de telas

Fotografar a tela inteira mistura tudo. Uma alternativa é uma tela de conferência com cada componente em cada estado: cheio, vazio, texto comprido, letra grande. Uma foto dela cobre muita coisa. É a ideia do [Storybook](https://storybook.js.org) e do “[todas as fases](/conceitos/telas-sem-regra-de-negocio-no-react-native)” da nossa tela de fechamento.

> [!sim] A imagem aprovada é código
>
> Ela fica no repositório e muda na mesma proposta que mudou a tela. Quem revisa vê a foto antiga e a nova, lado a lado.

> [!nao] Aprovar em lote
>
> Trinta imagens mudaram, e alguém aceita todas porque “foi só a cor”. A trigésima era outra coisa. Aprove uma por uma, ou reduza a quantidade.

> [!atencao] Comece pelo que mais dói
>
> Teste visual dá trabalho para manter. Três telas bem escolhidas, como a de pagamento, a primeira e a vitrine de componentes, valem mais que sessenta que ninguém confere.
