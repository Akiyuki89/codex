> [!definicao]
>
> Um **ambiente** é um conjunto de endereços e configurações que anda junto. **Desenvolvimento** é o de quem programa. **Homologação** é o de quem confere antes do público, com dados de mentira. **Produção** é o de verdade. No celular, cada ambiente vira um aplicativo separado.

> [!analogia] O campo de treino e o estádio
>
> O time treina em um campo e joga no outro. As linhas têm a mesma medida, a bola é a mesma, as regras também. Só que no treino se erra, se para no meio, se repete o lance dez vezes. Nada disso conta no **placar**. O perigo é o jogador não saber em qual dos dois está. Por isso o colete do treino é de outra cor.

```animacao
treino-rn
```

## O que muda e o que fica

| | Desenvolvimento | Homologação | Produção |
| --- | --- | --- | --- |
| Nome no celular | Feirinha (dev) | Feirinha (teste) | Feirinha |
| Identificador | `app.feirinha.dev` | `app.feirinha.teste` | `app.feirinha` |
| Servidor | No seu computador | De teste | De verdade |
| Quem usa | Quem programa | A equipe e a Zuleide | Todo mundo |

O código das telas é **o mesmo** nos três. Se houver um `if (producao)` no meio de uma regra, o que foi testado não é o que vai ao ar.

## O arquivo que escolhe

O `app.json` não faz conta nem escolha. O `app.config.ts` faz. O Expo lê o `app.json`, entrega o resultado em `config`, e o seu arquivo troca só o que muda:

```ts app.config.ts
import type { ConfigContext, ExpoConfig } from 'expo/config';

type Ambiente = 'desenvolvimento' | 'homologacao' | 'producao';

const ambientes: Record<Ambiente, { nome: string; id: string; esquema: string; api: string }> = {
  desenvolvimento: {
    nome: 'Feirinha (dev)',
    id: 'app.feirinha.dev',
    esquema: 'feirinha-dev',
    api: 'http://localhost:3333',
  },
  homologacao: {
    nome: 'Feirinha (teste)',
    id: 'app.feirinha.teste',
    esquema: 'feirinha-teste',
    api: 'https://teste.api.feirinha.app',
  },
  producao: {
    nome: 'Feirinha',
    id: 'app.feirinha',
    esquema: 'feirinha',
    api: 'https://api.feirinha.app',
  },
};

const pedido = process.env.APP_ENV ?? 'desenvolvimento';
if (!(pedido in ambientes)) throw new Error(`APP_ENV desconhecido: ${pedido}`);
const ambiente = ambientes[pedido as Ambiente];

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: ambiente.nome,
  slug: 'feirinha',
  scheme: ambiente.esquema,
  ios: { ...config.ios, bundleIdentifier: ambiente.id },
  android: { ...config.android, package: ambiente.id },
  extra: { ...config.extra, ambiente: pedido, api: ambiente.api },
});
```

O `scheme` também muda. Ele é o começo dos [links que abrem o aplicativo](/conceitos/deep-links-e-links-universais-no-react-native). Com o mesmo nos três, o celular não saberia qual abrir.

Confira sem montar nada:

```bash
APP_ENV=homologacao npx expo config --type public
```

E com o nome errado, que é o caso perigoso:

```text APP_ENV=prod npx expo config
APP_ENV desconhecido: prod
```

Sem aquela linha do `throw`, o `prod` cairia em um valor padrão qualquer. O pacote sairia com o servidor errado, e ninguém veria um aviso.

## Ler o ambiente dentro do aplicativo

```ts src/infra/ambiente.ts
import Constants from 'expo-constants';

const extra = Constants.expoConfig?.extra as { ambiente?: string; api?: string } | undefined;

if (!extra?.api) throw new Error('Configuração do ambiente não encontrada');

export const API = extra.api;
export const AMBIENTE = extra.ambiente ?? 'desconhecido';
```

Só este arquivo conhece o `expo-constants`. O resto do projeto importa `API`. No `AMBIENTE`, uma faixa colorida no alto da tela cumpre o papel do colete: quem testa bate o olho e sabe onde está.

## O outro jeito: variáveis `EXPO_PUBLIC_`

O Expo também troca `process.env.EXPO_PUBLIC_API` pelo valor, na hora de empacotar. Serve para o que o JavaScript lê. Não serve para o identificador e o nome, que são da parte nativa.

Nos dois jeitos o valor viaja **dentro** do aplicativo, e qualquer pessoa consegue abrir o pacote e ler. O nome `PUBLIC` é um aviso. Senha e chave secreta ficam no servidor, como explica [chaves que não podem ir no aplicativo](/conceitos/chaves-que-nao-podem-ir-no-aplicativo-no-react-native).

## O que se esquece

- **Avisos, mapas e login** são registrados pelo identificador. O aplicativo de teste precisa de registro próprio em cada um.
- **Gerar o projeto nativo de novo.** O identificador vai para dentro das pastas `android` e `ios`. Trocou o `APP_ENV`, rode o `prebuild` outra vez.
- **Dados de verdade na homologação.** Copiar o banco de produção leva junto nome e telefone de cliente. Crie pessoas inventadas.

> [!sim] Três servidores, um roteiro
>
> Homologação só vale se imitar a produção: mesma versão do servidor, mesmas regras, dados do mesmo tamanho. Uma feira com três frutas não mostra a lista que trava com duas mil.

> [!nao] Trocar o servidor por um menu escondido
>
> Um botão secreto que troca o endereço vai parar na mão do público. Além disso, mistura no mesmo celular o banco local de um ambiente com o servidor do outro.

> [!atencao] Produção é escolha, nunca sobra
>
> No nosso arquivo, a falta da variável leva ao desenvolvimento. Esquecer algo deve cair no lugar inofensivo.
