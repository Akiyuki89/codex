> [!definicao]
>
> Um **relatório de falha** é um registro automático do momento em que o aplicativo quebrou: a mensagem, a **pilha** (a lista de funções que estavam em andamento), o aparelho, a versão e os últimos passos da pessoa.

> [!analogia] A caixa-preta do avião
>
> Ninguém está na pista quando o avião tem problema. Mas dentro dele uma caixa grava os últimos minutos: altura, velocidade, a conversa da cabine. Depois, na oficina, os técnicos **decodificam** a fita com a tabela daquele modelo. Com a tabela de outro modelo, os números viram história falsa. E a caixa não grava o que os passageiros conversam.

```animacao
caixapreta-rn
```

## Os cinco jeitos de falhar

| Jeito | O que a pessoa vê | Onde aparece |
| --- | --- | --- |
| Erro de JavaScript sem tratamento | O aplicativo fecha | Relatório com a pilha do seu código |
| Promessa recusada sem `catch` | Nada. O botão “não faz nada” | Só se a biblioteca escutar |
| Falha nativa | O aplicativo fecha | Pilha em Kotlin, Swift ou C++ |
| Travamento (ANR no Android) | “O aplicativo não está respondendo” | Play Console |
| Morte por memória | Fecha ao voltar do segundo plano | Quase nunca deixa pilha |

O segundo é o mais traiçoeiro. A encomenda não foi enviada, ninguém viu erro, e a banca não separou as uvas.

## Uma pilha de produção

Em produção, o JavaScript vira um arquivo só, com nomes trocados por letras. Montamos um pacote assim, com um defeito plantado: o item chegou sem a banca. Rodamos no Node:

```text O que chega sem tratamento
TypeError: Cannot read properties of undefined (reading 'nome')
    at e.resumoDaEncomenda (index.android.bundle:17:192)
    at c (index.android.bundle:16:167)
    at index.android.bundle:16:208
```

Linha 17, coluna 192. Não ajuda. O empacotador gera ao lado um **mapa de código** (*source map*), a tabela que liga cada posição do arquivo final à do original:

```bash
npx metro-symbolicate index.android.bundle.map < pilha.txt
```

```text A mesma pilha, com o mapa
TypeError: Cannot read properties of undefined (reading 'nome')
    at e.resumoDaEncomenda (/falha/sacola/fechar.ts:10:nomeDaBanca)
    at c (/falha/entrada.ts:4:aoTocarEmFechar)
    at /falha/entrada.ts:8:<global>
```

Arquivo, linha 10, função `nomeDaBanca`. Agora dá para trabalhar. Repare que o empacotador juntou a `nomeDaBanca` dentro da `resumoDaEncomenda`, e o mapa soube desfazer.

### O mapa errado mente

Acrescentamos uma função no arquivo, montamos outra vez e usamos o mapa **novo** na pilha **velha**:

```text
    at e.resumoDaEncomenda (/falha/sacola/fechar.ts:7:resumoDaEncomenda)
    at c (/falha/entrada.ts:5:aoTocarEmFechar)
```

Linha 7, outra função. Nada avisa que está errado. Cada pacote e cada [atualização pelo ar](/conceitos/atualizacoes-pelo-ar-com-eas-update) precisa do **seu** mapa, guardado com a versão.

No celular, o Hermes roda [bytecode](/conceitos/bytecode-do-hermes-e-carregamento-tardio-no-react-native), e a posição vem em outro formato. A ideia do mapa é a mesma, e as ferramentas de relatório cuidam da conversão.

## Ligar o Sentry

O **Sentry** é um dos serviços que recebem e agrupam falhas. O Firebase Crashlytics e o Expo Observe fazem trabalho parecido.

```ts src/infra/falhas.ts
import * as Sentry from '@sentry/react-native';
import Constants from 'expo-constants';
import * as Updates from 'expo-updates';
import { limparTexto } from './limpar-texto';

export function ligarRelatorioDeFalhas(dsn: string) {
  Sentry.init({
    dsn,
    enabled: !__DEV__,
    environment: String(Constants.expoConfig?.extra?.ambiente ?? 'desconhecido'),
    beforeSend(evento) {
      delete evento.user;
      if (evento.message) evento.message = limparTexto(evento.message);
      for (const excecao of evento.exception?.values ?? []) {
        if (excecao.value) excecao.value = limparTexto(excecao.value);
      }
      return evento;
    },
  });
  Sentry.setTag('atualizacao', Updates.updateId ?? 'embutida');
}
```

O **DSN** é o endereço que recebe os relatórios. Ele vai dentro do aplicativo e não é segredo. A chave que envia os mapas, sim: fica na automação.

A etiqueta `atualizacao` diz qual JavaScript estava rodando. Sem ela, a falha de hoje e a de ontem ficam misturadas na mesma versão `1.4.0`.

## Tirar os dados pessoais

Uma mensagem de erro carrega o que você escreveu nela. `Pedido recusado para zuleide@feira.com` é dado pessoal em um servidor de terceiros.

```ts src/infra/limpar-texto.ts
const REGRAS: [RegExp, string][] = [
  [/[\w.+-]+@[\w-]+\.[\w.]+/g, '[e-mail]'],
  [/\b(?:Bearer\s+)?eyJ[\w-]+\.[\w-]+\.[\w-]*/g, '[token]'],
  [/\(?\b\d{2}\)?\s?9?\d{4}-?\d{4}\b/g, '[telefone]'],
];

export function limparTexto(texto: string): string {
  return REGRAS.reduce((atual, [padrao, troca]) => atual.replace(padrao, troca), texto);
}
```

```ts src/infra/limpar-texto.test.ts
import { limparTexto } from './limpar-texto';

test.each([
  ['Recusado para zuleide@feira.com', 'Recusado para [e-mail]'],
  ['Ligue para (11) 98765-4321', 'Ligue para [telefone]'],
  ['401 com Bearer eyJhbGciOi.eyJzdWIi.abc-1', '401 com [token]'],
  ['Encomenda 42 com 3 itens', 'Encomenda 42 com 3 itens'],
])('%s', (entrada, saida) => {
  expect(limparTexto(entrada)).toBe(saida);
});
```

É uma segunda barreira, e filtro por texto sempre deixa passar algum formato. A primeira é não pôr o dado na mensagem: escreva `Pedido 8f2c recusado`.

## Não derrubar a tela inteira

Um erro ao desenhar um cartão não precisa fechar o aplicativo. Um **limite de erro** (*error boundary*) segura a queda, mostra um aviso no lugar e registra. No [Expo Router](/conceitos/expo-router), cada rota pode exportar um componente `ErrorBoundary`.

Para o erro que você trata, registre assim mesmo com `Sentry.captureException(erro)`. Um `catch` vazio é uma caixa-preta desligada.

> [!sim] Provoque uma falha de propósito
>
> Antes do lançamento, ponha um botão escondido no pacote de teste que lança um erro. Se a pilha chegar com o nome do arquivo e a linha certa, o mapa está funcionando.

> [!nao] Tratar toda falha igual
>
> Trezentas falhas de um aparelho só pesam menos que dez em dez aparelhos, na tela de pagamento. Ordene por **pessoas atingidas**, e não por quantidade.

> [!atencao] O que não foi executado
>
> Não há conta nem aparelho no laboratório. Conferimos os tipos do código do Sentry, o teste do filtro e as pilhas, geradas no Node com o pacote de produção.
