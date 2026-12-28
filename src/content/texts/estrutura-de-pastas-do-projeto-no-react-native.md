> [!definicao]
>
> Um projeto Expo é uma pasta com **o seu código** (em `src`), **as imagens** (em `assets`) e **as instruções** (na raiz). A pasta `src/app` é especial: nela, **cada arquivo é uma tela**.

> [!analogia] As gavetas da cozinha
>
> Talheres na primeira gaveta, panos na segunda, e aquela gaveta da bagunça que toda casa tem. Quem chega para ajudar abre a certa sem perguntar, porque a ordem é a **de sempre**. Só uma gaveta tem regra rígida: a que fica **ao lado do fogão**, onde só entra o que se usa cozinhando. No projeto, essa é a `src/app`.

```animacao
gavetas-da-cozinha-rn
```

## A árvore

```arvore
feirinha/
├── app.json  # nome, ícone, permissões e plugins do aplicativo
├── package.json  # pacotes e comandos
├── tsconfig.json  # regras do TypeScript e o atalho @/
├── assets/  # imagens, fontes e ícones
├── src/
│   ├── app/  # cada arquivo é uma tela
│   │   ├── _layout.tsx  # a moldura em volta das telas
│   │   ├── index.tsx  # a tela inicial
│   │   ├── sacola.tsx  # a tela /sacola
│   │   └── barraca/
│   │       └── [id].tsx  # a tela de uma barraca qualquer
│   ├── components/  # peças usadas em várias telas
│   ├── hooks/  # hooks próprios
│   └── constants/  # cores, medidas e textos fixos
├── android/  # gerada
├── ios/  # gerada
└── node_modules/  # pacotes baixados
```

## A gaveta com regra

O [Expo Router](/conceitos/expo-router) lê os nomes dos arquivos de `src/app` e monta a navegação:

| Arquivo | Endereço |
| --- | --- |
| `index.tsx` | `/` |
| `sacola.tsx` | `/sacola` |
| `barraca/[id].tsx` | `/barraca/7`, `/barraca/12`… |
| `_layout.tsx` | Nenhum: ele [envolve as telas](/conceitos/layouts-e-grupos-de-rotas-no-react-native) da pasta |

Toda tela é o `export default` do seu arquivo.

> [!nao] Guardar componentes em `src/app`
>
> Um `cartao.tsx` esquecido ali vira a tela `/cartao`, que qualquer link pode abrir. Se não é tela, mora fora. Testes também.

## O arquivo que descreve o aplicativo

O **`app.json`** responde às perguntas do sistema e das lojas:

| Campo | Para quê |
| --- | --- |
| `name` | O nome embaixo do ícone |
| `slug` | O nome do projeto nos serviços do Expo |
| `scheme` | O começo dos [links](/conceitos/deep-links-e-links-universais-no-react-native) que abrem o aplicativo: `feirinha://` |
| `version` | A versão que a pessoa vê |
| `orientation` | Travar em pé ou deixar girar |
| `userInterfaceStyle` | Aceitar [tema escuro](/conceitos/tema-claro-e-escuro-no-react-native) |
| `ios.bundleIdentifier`, `android.package` | A identidade nas lojas. **Não muda** depois de publicar |
| `plugins` | Ajustes que as bibliotecas fazem na parte nativa |

Precisa calcular algo, como um nome diferente para testes? Troque por um `app.config.ts`, que é o mesmo conteúdo escrito em código.

Mudou esse arquivo? Quase sempre é preciso [montar o aplicativo de novo](/conceitos/expo-go-e-development-build): ele alimenta a parte nativa.

## O atalho @/

Em vez de contar pontinhos, como em `../../../components/cartao`, o projeto já vem com um apelido para `src`:

```json tsconfig.json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "paths": {
      "@/*": ["./src/*"],
      "@/assets/*": ["./assets/*"]
    }
  }
}
```

Assim, `import { Cartao } from '@/components/cartao'` funciona de qualquer pasta, e continua funcionando quando você muda o arquivo de lugar.

## O que é gerado

`android` e `ios` nascem do `app.json` pelo `npx expo prebuild`. O projeto novo já as deixa fora do Git, no [`.gitignore`](/conceitos/gitignore). O mesmo vale para `node_modules` e `.expo`.

> [!nao] Editar a pasta `android` à mão
>
> Na próxima geração, a mudança some. Peça a mudança pelo `app.json` ou por um [config plugin](/conceitos/config-plugins-e-prebuild-no-react-native).

## Quando o projeto cresce

`components` com cinquenta arquivos deixa de ajudar: para mexer na sacola, você abre três gavetas distantes. A saída é agrupar **por assunto**:

```arvore
src/
├── app/  # telas finas, que só chamam as funcionalidades
├── funcionalidades/
│   ├── barracas/
│   ├── sacola/
│   └── retirada/
└── compartilhado/  # botões, cores, datas
```

O artigo sobre [pastas por funcionalidade](/conceitos/pastas-por-funcionalidade-no-react-native) mostra como chegar lá sem parar o time.

> [!atencao] Nome de arquivo em minúsculas
>
> Use `cartao-da-barraca.tsx`. O Mac e o Windows não diferenciam maiúsculas de minúsculas em nomes de arquivo; o Linux diferencia. Um `import` de `./Cartao` para o arquivo `cartao.tsx` funciona na sua máquina e quebra no servidor que monta o aplicativo.
