> [!definicao]
>
> **Testar em vários aparelhos** é conferir o aplicativo em celulares diferentes do seu. Existem milhares de modelos, e ninguém testa todos. O trabalho é escolher **poucos que representem muitos**, e alugar os que você não tem.

> [!analogia] O sapato na prova
>
> A fábrica não prova um sapato novo em um pé só, nem em mil. Ela escolhe pés **diferentes entre si**: o mais fino, o mais largo, o de peito alto, o que tem joanete. Se serve nesses, serve em quase todos. Provar em cinco pés iguais, do tamanho do sapateiro, não ensina nada.

```animacao
sapato-rn
```

## O que muda de verdade

| Diferença | O que costuma quebrar |
| --- | --- |
| Largura da tela | Botão cortado, texto em cima de texto |
| Letra aumentada pela pessoa | O mesmo, em qualquer tela |
| Versão do sistema | Permissão, notificação, barra de baixo |
| Memória e processador | Lentidão, aplicativo fechado pelo sistema |
| Fabricante | Trabalho em segundo plano cortado para poupar bateria |
| Idioma | Palavra comprida, data em outra ordem |

O piso também importa: o Expo SDK 58 atende do **Android 7** e do **iOS 16.4** para cima.

## Os extremos primeiro

Pegue uma linha comum: nome, preço e botão.

```tsx src/produtos/tela/cartao-do-produto.tsx
import { Pressable, Text, View } from 'react-native';

type Props = { nome: string; preco: string; aoTocar: () => void };

export function CartaoDoProduto({ nome, preco, aoTocar }: Props) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 }}>
      <View>
        <Text style={{ fontSize: 16 }}>{nome}</Text>
        <Text style={{ fontSize: 14 }}>{preco}</Text>
      </View>
      <Pressable role="button" onPress={aoTocar} style={{ backgroundColor: '#c2410c', padding: 12, borderRadius: 8 }}>
        <Text style={{ color: '#fff', fontSize: 16 }}>Pôr na sacola</Text>
      </Pressable>
    </View>
  );
}
```

Desenhamos com “Mandioca descascada” em três larguras, na versão web, e medimos **onde termina o botão**:

| Largura da tela | Letra normal | Letra em 150% |
| --- | --- | --- |
| 320 | 334: **cortado** | 475: **cortado** |
| 360 | 334: cabe | 475: **cortado** |
| 412 | 334: cabe | 475: **cortado** |

Quem programa em um celular de 412 com a letra normal vê a célula em que tudo dá certo. As duas pontas, tela estreita e letra grande, acham o defeito sem precisar das outras.

O conserto é uma palavra: `<View style={{ flexShrink: 1 }}>` em volta dos textos. Eles passam a quebrar a linha em vez de empurrar o botão. Medimos de novo, e o botão coube nas seis.

## Uma matriz pequena

**Matriz** é a tabela de combinações que você se compromete a testar. Quatro linhas já cobrem muito:

| Aparelho | Por que está na lista |
| --- | --- |
| Android de entrada, 320 a 360 de largura, sistema antigo | O pior caso de tela, memória e versão |
| O Android mais usado pelos **seus** clientes | Onde a maioria está |
| iPhone pequeno, com a letra aumentada | Tela curta com recorte em cima |
| Tablet ou celular dobrável aberto | A tela que ninguém lembrou |

O segundo item vem de dados, não de palpite. O Play Console e o App Store Connect mostram os aparelhos de quem instalou.

No dia a dia, use emuladores. Eles pegam tela, letra, idioma e versão. Memória, calor, câmera e fabricante só aparecem em [celular de verdade](/conceitos/emulador-simulador-e-celular-de-verdade-no-react-native).

## Alugar aparelhos

Uma **fazenda de aparelhos** (*device farm*) é uma sala cheia de celulares ligados na tomada e na internet. Você envia o aplicativo, escolhe os modelos e recebe vídeo, registros e o resultado.

| Serviço | O que é |
| --- | --- |
| Relatório pré-lançamento do Google Play | O Play instala e passeia sozinho por alguns minutos |
| Maestro Cloud | Roda os seus fluxos em emuladores e simuladores hospedados |
| Developer Device Platform, do Google Cloud | Aparelhos físicos e virtuais |
| AWS Device Farm, BrowserStack, Sauce Labs | Fazendas pagas, com Android e iPhone reais |

Dois avisos sobre o Google, lidos nas páginas oficiais em 28/12/2026:

- O **Firebase Test Lab**, indicado em quase todo tutorial, foi descontinuado e desliga em **30 de setembro de 2027**. O substituto é o Developer Device Platform, que exige um projeto com cobrança ativada.
- O comando novo, `gcloud beta device-run`, está em prévia.

Não usamos nenhum desses serviços aqui: todos pedem conta.

## O teste que vem de graça

Ao enviar uma versão ao Play Console, o Google a instala em alguns aparelhos e um robô passeia por ela: toca, digita, rola. Em geral o relatório sai em até uma hora. Ele aponta fechamentos inesperados, lentidão e problemas de [acessibilidade](/conceitos/acessibilidade-no-react-native).

Se o aplicativo começa por uma tela de login, o robô para nela. Cadastre uma **conta de teste** nas configurações do relatório, nunca uma conta real. Dá também para indicar até três links internos, para ele começar mais fundo.

> [!nao] Comprar dez celulares parecidos
>
> Dez modelos do mesmo ano, com a mesma largura, repetem a mesma célula da tabela. Um aparelho velho e barato ensina mais que os dez.

> [!atencao] O defeito tem endereço
>
> “Não funciona no meu celular” vira conserto quando você sabe modelo, sistema e versão do aplicativo. Mande essas três coisas junto com cada [relatório de falha](/conceitos/relatorio-de-falhas-em-producao-no-react-native). Se todas as falhas vêm de um fabricante, você já sabe o que alugar.
