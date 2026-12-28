> [!definicao]
>
> O **Expo Go** é um aplicativo pronto, da loja, que abre qualquer projeto Expo simples. A **development build** (versão de desenvolvimento) é o **seu** aplicativo, montado com o menu e as ferramentas de quem programa. Nos dois, o JavaScript vem do seu computador.

> [!analogia] O videogame com jogos na memória
>
> Alguns videogames vêm com vinte jogos gravados. É ligar e brincar. Só que não há onde encaixar um cartucho: se o jogo que você quer não está entre os vinte, **não vai rodar**. A development build é o console com **entrada para cartuchos**. Dá um pouco mais de trabalho para montar, e aceita o que você quiser.

```animacao
videogame-com-cartuchos-rn
```

## Por que existe um limite

O seu JavaScript viaja pela rede. O **código nativo** não: ele é compilado e precisa estar **dentro** do aplicativo instalado, no dia em que ele foi montado.

O Expo Go foi montado pela equipe do Expo, com câmera, mapas, áudio e mais algumas dezenas de recursos. Se a Feirinha instala uma biblioteca de impressora, o JavaScript dela chega ao celular, procura a parte nativa e não encontra. O erro costuma citar um *native module* que não existe.

| | Expo Go | Development build |
| --- | --- | --- |
| De onde vem | Loja oficial | Você monta |
| Bibliotecas nativas | Só as que já vêm nele | Todas |
| Ícone e nome | Os do Expo Go | Os seus |
| Configuração do `app.json` | Em boa parte ignorada | Vale |
| Aviso vindo do servidor (*push*) | Não recebe | Recebe |
| Versão do SDK | Só a mais nova | A do seu projeto |
| Para quê | Aprender, mostrar uma ideia | Trabalhar |

## Criar a sua

Primeiro, o pacote que traz as ferramentas:

```bash
npx expo install expo-dev-client
```

Depois, escolha onde montar.

**No seu computador**, com o Android Studio instalado (ou o Xcode, em um Mac):

```bash
npx expo run:android
npx expo run:android --device   # em um celular ligado no cabo
```

O comando gera a pasta `android` se ela não existir, compila, instala e liga o servidor. A primeira vez demora vários minutos. As seguintes aproveitam o que já foi feito.

**Na nuvem**, sem instalar nada nativo, com uma conta Expo:

```bash
npm install --global eas-cli
eas login
eas build --platform android --profile development
```

No fim, aparece um QR Code para baixar e instalar. É também o caminho para montar versão de iPhone sem ter um Mac. Para um iPhone de verdade, ele pede a conta paga da Apple.

Daí em diante, o dia a dia é igual: `npx expo start`, e o seu aplicativo, com o seu ícone, conecta.

## Quando montar de novo

```ramos
O que você mudou?
Tela, estilo, regra, texto: só salvar
Biblioteca sem código nativo, como Zustand: só salvar
Biblioteca com código nativo: montar de novo
app.json (ícone, permissão, plugin): montar de novo
Versão do SDK: montar de novo
```

Se você já tem as pastas nativas no projeto, apague e gere outra vez antes de montar:

```bash
npx expo prebuild --clean
npx expo run:android
```

> [!nao] Instalar a biblioteca e só recarregar
>
> O JavaScript novo roda sobre o aplicativo velho, sem a parte nativa. O erro parece ser da biblioteca, e muita gente perde a tarde nisso. A pergunta é: **montei depois de instalar?**

> [!sim] Uma build para o time inteiro
>
> Ela só muda quando a parte nativa muda. Uma pessoa monta, todas instalam, e cada uma conecta no próprio computador.

## Quando trocar

Fique no Expo Go enquanto estiver aprendendo telas, listas e navegação: é o que os primeiros módulos desta trilha pedem. Troque no dia em que instalar a primeira biblioteca nativa de fora, precisar de push ou quiser ver o seu ícone.

> [!atencao] O Expo Go acompanha só o SDK mais novo
>
> Saiu um SDK, o Expo Go da loja passa a abrir apenas ele, e o seu projeto de ontem para de abrir sem você ter mudado nada. Uma development build não tem esse problema: ela é sua, e fica na versão que você deixou.
