> [!definicao]
>
> Um **plugin** é um arquivo `.jar` que acrescenta algo ao SonarQube: uma linguagem, um pacote de regras, a tradução das telas. Alguns são feitos pela Sonar. Muitos, por voluntários.

> [!analogia] A peça paralela
>
> Há peça paralela **excelente**, feita por quem entende. E há a que serve até a próxima revisão do fabricante, quando o encaixe muda e o carro **não liga**. O problema não é ser paralela. É instalar sem saber quem fez, sem nota, e descobrir o nome da peça no dia do guincho.

```animacao
peca-paralela-sonar
```

## Quais estão instalados

```bash
curl -s -u "$SONAR_TOKEN:" "$SONAR/api/plugins/installed" |
  jq -r '.plugins[] | "\(.type)  \(.key)  \(.organizationName)"' | sort | head -8
```

```text os primeiros desta instalação
BUNDLED  csharp  SonarSource
BUNDLED  flex  SonarSource
BUNDLED  go  SonarSource
BUNDLED  iac  SonarSource
BUNDLED  jacoco  SonarSource
BUNDLED  java  SonarSource
BUNDLED  javascript  SonarSource
BUNDLED  kotlin  SonarSource
...
BUNDLED: 14
```

`BUNDLED` veio de fábrica. `EXTERNAL` foi alguém que instalou. Em um servidor recém-criado não há nenhum externo.

## Como se instala

**Com Docker**

```fluxo
Baixe o .jar da página de versões do projeto
Confira qual versão do SonarQube ele aceita
Coloque em extensions/plugins, no volume
Reinicie o servidor
Leia o log: o plugin aparece na lista de carregados
```

A tela também tem um **Marketplace**, em Administration. Antes de usá-lo, o servidor pede que alguém aceite o risco, porque o código é de terceiros.

## O risco, sem exagero

| Risco | Por quê |
| --- | --- |
| Segurança | O plugin lê tudo o que o servidor lê: código, tokens, usuários |
| Atualização travada | Plugin incompatível impede o servidor de subir |
| Abandono | O autor parou, e você ficou preso em uma versão antiga |
| Resultado diferente | Regras dele mudam as notas de todos os projetos |

## Um caso famoso

Existe um plugin da comunidade que promete análise de **branches e pull requests** na edição gratuita. Ele mexe em partes internas do servidor, não é da Sonar e costuma quebrar a cada versão. Quem o usa fica sem poder atualizar quando precisa, inclusive quando sai correção de segurança.

Se você precisa de pull requests, compare com calma: a edição Developer, o SonarQube Cloud ou um linter no CI. Veja [analisar branches e pull requests](/conceitos/analisar-branches-e-pull-requests).

```ramos
Instalo este plugin?
É da Sonar -> Provavelmente já veio instalado
Última versão há mais de um ano -> Não
Só serve para traduzir a tela -> Risco baixo, mas confira a versão
Muda como o servidor funciona por dentro -> Não em um servidor importante
Dá para fazer com um relatório importado -> Prefira o relatório
```

> [!nao] Ensaie a atualização com os plugins
>
> Antes de atualizar o servidor de verdade, suba uma cópia com os mesmos plugins. Se ela não subir, você descobriu na terça à tarde, e não na sexta à noite. Veja [planejar a atualização](/conceitos/planejar-a-atualizacao-do-sonarqube).

> [!atencao] Saiba quem fez a peça
>
> Peça paralela boa existe. Instale poucas, anote a origem e confira o encaixe antes de cada revisão.
