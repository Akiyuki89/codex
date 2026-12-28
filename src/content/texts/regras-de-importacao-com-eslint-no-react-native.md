> [!definicao]
>
> **Regras de importação** são proibições escritas no **ESLint**, o programa que lê o código e aponta problemas. Você diz “o domínio não importa a tela”, e ele marca de vermelho a linha que tentar. A [regra da dependência](/conceitos/a-regra-da-dependencia-no-react-native) deixa de ser um combinado e vira uma checagem.

> [!analogia] A porta que só abre por dentro
>
> No cinema, a saída de emergência tem barra **só do lado de dentro**. Todo mundo consegue sair, e ninguém entra por ali. Não há guarda nem cartaz pedindo por favor: a porta foi **feita** para um sentido só. Uma placa de “proibido entrar” funcionaria até o primeiro dia de fila grande.

```animacao
porta-rn
```

## Sem instalar nada

A configuração do Expo, `eslint-config-expo`, já traz o `eslint-plugin-import`. Ele tem uma regra feita para isso, a `no-restricted-paths`: você descreve **zonas**, e em cada zona diz o que não pode entrar.

```js eslint.config.js
const { defineConfig } = require('eslint/config');
const expo = require('eslint-config-expo/flat');

const camada = (nome, naoPode, message) => ({
  target: `./src/*/${nome}/**/*`,
  from: naoPode.map((outra) => `./src/*/${outra}/**/*`),
  message,
});

module.exports = defineConfig([
  expo,
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['**/*.test.*'],
    rules: {
      'import/no-restricted-paths': ['error', {
        zones: [
          camada('dominio', ['aplicacao', 'dados', 'tela'], 'O domínio não conhece ninguém. Receba o valor como argumento.'),
          camada('aplicacao', ['dados', 'tela'], 'Declare uma interface aqui e cumpra-a em dados.'),
          camada('dados', ['tela'], 'Dados não sabem que há tela.'),
          camada('tela', ['dados'], 'Use useServicos(). Quem escolhe os dados é src/montagem.ts.'),
        ],
      }],
    },
  },
  {
    files: ['src/*/dominio/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', {
        patterns: [{ group: ['react', 'react-native', 'expo', 'expo-*', '@react-native*/*'], message: 'O domínio é TypeScript puro.' }],
      }],
    },
  },
]);
```

Lê-se assim: em `target` (o destino) não pode entrar nada que venha de `from`. São duas regras porque há dois tipos de proibição. A primeira olha **pastas do projeto**. A segunda, **pacotes do npm**.

## Funcionou?

Escrevemos três erros de propósito e rodamos:

```bash
npx expo lint
```

```text Saída (só os erros)
src/barracas/aplicacao/barracas-abertas.ts
  1:33  error  Unexpected path "../dados/barracas-pela-api" imported in restricted zone.
               Declare uma interface aqui e cumpra-a em dados

src/barracas/dominio/barraca.ts
  1:1   error  'react-native' import is restricted from being used by a pattern.
               O domínio é TypeScript puro
  2:33  error  Unexpected path "../dados/barracas-pela-api" imported in restricted zone.
               O domínio não conhece ninguém. Receba o valor como argumento

src/favoritas/tela/botao-favorita.tsx
  4:37  error  Unexpected path "../dados/favoritas-no-aparelho" imported in restricted zone.
               Use useServicos(). Quem escolhe os dados é src/montagem.ts
```

Plantamos três e ela achou **quatro**. O último não era de propósito: é o botão de favorita que mostramos em [domínio, aplicação, dados e tela](/conceitos/dominio-aplicacao-dados-e-tela-no-react-native), importando os dados direto para caber em uma leitura. Ninguém escapa.

A mensagem diz **o que fazer**. Isso muda a conversa. “Proibido” faz a pessoa procurar como calar a regra. “Declare uma interface aqui” ensina a arquitetura no momento em que ela é necessária.

## Uma funcionalidade não entra pela janela da outra

Falta a outra direção: `encomendas` só pode usar `favoritas` pela [porta](/conceitos/pastas-por-funcionalidade-no-react-native), o `index.ts`:

```js eslint.config.js (mais um bloco)
const portas = {
  files: ['src/**/*.{ts,tsx}'],
  ignores: ['src/montagem.ts'],
  rules: {
    'no-restricted-imports': ['error', {
      patterns: [{ regex: '^@/[^/]+/(dominio|aplicacao|dados|tela)/', message: 'Entre pela porta: importe de "@/nome-da-pasta".' }],
    }],
  },
};
```

Dentro da própria pasta, use caminho relativo (`../dominio/favoritas`), que essa regra não olha. A montagem é a exceção declarada: é o trabalho dela conhecer todo mundo.

> [!nao] Repetir a mesma regra em dois blocos
>
> No ESLint, se dois blocos valem para o mesmo arquivo e definem a **mesma** regra, o último **substitui** o anterior. Não soma. Com o bloco das portas depois do bloco do domínio, a proibição de `react` some sem aviso. Junte os `patterns` em um lugar só para os arquivos que recebem os dois.

## Onde rodar

| Momento | Como |
| --- | --- |
| Enquanto digita | A extensão do ESLint no editor |
| Antes de enviar | `npx expo lint` |
| Em cada proposta de mudança | A [integração contínua](/conceitos/ci-de-projeto-node), que barra se falhar |

Só o último é garantia. Os outros dois são gentileza.

## E no projeto que já tem mil erros?

Ligue como `error` e guarde os erros atuais em uma lista de perdão. O ESLint tem isso pronto, e o passo a passo está em [migrar um projeto bagunçado](/conceitos/migrar-um-projeto-baguncado-aos-poucos-no-react-native).

> [!atencao] Teste a própria regra
>
> Um caminho escrito errado em `target` não dá erro: a regra só nunca acusa ninguém, e todos acham que está tudo limpo. Ao criar uma zona, escreva uma importação proibida, veja o vermelho e apague.
