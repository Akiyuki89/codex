> [!definicao]
>
> Uma **dependência** é código de outra pessoa rodando dentro do seu projeto. Ela pode ter uma **falha** descoberta depois, ou ser **trocada** por alguém mal-intencionado. Cuidar disso é saber o que entrou, travar a versão e atualizar com calma.

> [!analogia] A comida dos convidados
>
> Na festa em que cada um leva um prato, ninguém cozinha sozinho, e isso é ótimo. Mas você serve aos **seus** filhos o que veio de fora. Então pergunta quem fez, olha se está bem fechado e guarda a **lista de quem trouxe o quê**. Se alguém passar mal, a lista diz qual prato tirar da mesa.

```animacao
pratos-rn
```

## Quantos pratos há na mesa

No projeto em que testamos esta trilha, escolhemos **119** pacotes. O npm instalou **1.786**. O resto veio junto.

```bash
npm explain stream-json
```

O comando responde “quem trouxe este aqui?”. É o primeiro a rodar quando aparece um aviso. No nosso caso, a resposta foi `expo-atlas`, que só usamos no computador.

## Hábito 1: travar

O `package.json` pede “4.4 ou mais nova”. O `package-lock.json` anota **exatamente** o que foi instalado, com um código que confere o conteúdo. Guarde os dois no Git.

```bash
npm ci
```

Use `npm ci` no robô e ao trocar de máquina. Ele instala o que está anotado e **falha** se os dois arquivos discordarem. O `npm install`, ao contrário, pode mudar versões.

## Hábito 2: não rodar o que você não aprovou

Um pacote pode trazer um script que roda **na instalação**, com acesso ao seu computador. É a porta preferida de quem ataca. Criamos um pacote de teste que tentava gravar um arquivo ao ser instalado. O npm 12 respondeu:

```text Saída do npm 12.2.3 (trecho)
npm warn install-scripts 1 package had install scripts blocked because they are not covered by allowScripts:
npm warn install-scripts   lib-curiosa@1.0.0 (postinstall: node -e "...")
npm warn install-scripts Run `npm install-scripts ls` to review, or `npm install-scripts approve <pkg>` to allow.
```

O arquivo **não** foi criado. Muitos textos ainda dizem que o npm roda tudo; isso valia para versões antigas. Para liberar um pacote de confiança:

```bash
npm install-scripts ls
npm install-scripts approve lib-curiosa
```

A aprovação fica anotada em `allowScripts`, no `package.json`, à vista de quem revisa. Só depois dela o arquivo apareceu.

## Hábito 3: esperar

Muito pacote sequestrado é descoberto pouco depois de sair. Quem não instala no primeiro dia tem mais chance de escapar. O npm tem um ajuste para isso:

```text .npmrc
min-release-age=7
```

Ele ignora versões lançadas há menos de 7 dias. Testamos com um número absurdo, e a instalação parou com `No versions available`. Se você precisar de um conserto urgente de segurança, passe `--min-release-age=0` **naquela** instalação.

## Hábito 4: ler o audit

```bash
npm audit
```

No nosso projeto de testes, ele achou 37 avisos, 7 de gravidade alta. Antes do susto, duas perguntas:

```ramos
O aviso importa para mim?
Pacote com falha
├── Vai dentro do aplicativo? Veja se a parte com falha é usada
├── Roda só no meu computador: risco menor, atualize com calma
└── Recebe dado de fora (rede, arquivo, link)? Prioridade
```

E cuidado com o conserto automático. Para um dos avisos, o npm sugeriu:

```text Saída do npm audit (trecho)
fix available via `npm audit fix --force`
Will install expo-atlas@0.0.6, which is a breaking change
```

Nós tínhamos a versão **0.5.0**. O “conserto” era **voltar** para uma versão de muito antes, sem a falha e sem os recursos. O `--force` faz isso com vários pacotes de uma vez.

> [!nao] Rodar npm audit fix --force em projeto Expo
>
> O React Native e os pacotes do Expo andam em versões combinadas. O comando não sabe disso e pode trocar uma delas. Prefira `npx expo install --fix`, que ajusta ao que o SDK espera.

## O lado nativo

Um pacote com código nativo pode mais do que um só de JavaScript: ele pede permissões. Depois de instalar, veja o que mudou:

```bash
npx expo config --type introspect | grep -i permission
```

Apareceu uma permissão que você não esperava? Procure de quem é, antes de publicar. A loja vai perguntar.

## Antes de aceitar um pacote novo

- O nome está certo, letra por letra? Há cópias com um erro de digitação de propósito.
- Teve versão no último ano? Funciona com a versão atual do React Native?
- Quantos pacotes ele traz junto?
- Vale mais que as vinte linhas que você escreveria?

> [!sim] Atualize aos poucos, toda semana
>
> Dez atualizações pequenas são dez conferências rápidas. Um ano de atraso vira um mês de trabalho, justo quando aparece uma falha grave. O [Dependabot](/conceitos/dependabot) abre os pedidos por você.

> [!atencao] Zero avisos não é seguro
>
> O `audit` só conhece falha **já publicada**. Um pacote trocado hoje não tem aviso nenhum. É por isso que os hábitos 2 e 3 vêm antes dele.
