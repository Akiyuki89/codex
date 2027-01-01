> [!definicao]
>
> O **TypeScript** foi criado na Microsoft, por uma equipe liderada por Anders Hejlsberg, que já havia criado o C#. O código é aberto desde o primeiro dia. Ele cresceu junto com o JavaScript: quando um recurso novo entra na linguagem, o TypeScript também passa a entendê-lo.

> [!analogia] O conferente que trocou de ferramenta
>
> Por anos, o conferente do Téo leu etiquetas **a olho**, uma por vez. O trabalho era bom, mas o galpão cresceu, e a fila também. Em 2026 ele ganhou um **leitor de código de barras** e três colegas. As regras são as mesmas. O que mudou foi a velocidade.

```animacao
conferente-ganha-leitor-ts
```

## A linha do tempo

| Quando | O que houve |
| --- | --- |
| Outubro de 2012 | Primeira versão pública, a 0.8 |
| Abril de 2014 | Versão 1.0 |
| 2016 | Versão 2.0, com a conferência de `null` e `undefined` |
| Março de 2026 | Versão 6.0: muda os padrões e avisa o que vai sair |
| Julho de 2026 | Versão 7.0: o compilador reescrito em Go |
| Dezembro de 2026 | Versão 7.1, a usada nesta trilha |

Confira a sua versão no terminal:

```bash
npx tsc --version
```

```text saída
Version 7.1.2
```

## Por que reescrever

Até a versão 6, o compilador era escrito em TypeScript e rodava no Node.js, uma tarefa por vez. A versão 7 é um programa feito em **Go**, uma linguagem que vira código de máquina e usa vários núcleos do processador.

Segundo a equipe, a maioria dos projetos grandes passou a compilar de 8 a 12 vezes mais rápido. No dia a dia, isso aparece como **um editor que responde na hora**.

A linguagem que você escreve é a mesma. Só a ferramenta mudou.

## O que mudou nos padrões

Tutoriais antigos falam de um mundo diferente. Estas são as diferenças que mais confundem:

| Assunto | Até a versão 5 | Agora |
| --- | --- | --- |
| `strict` (modo rigoroso) | Desligado, era preciso ligar | Ligado |
| JavaScript gerado | Bem antigo (ES5) | Moderno (ES2026 na 7.1) |
| Tipos do Node.js | Entravam sozinhos | É preciso citá-los em `types` |
| `target: es5` | Aceito | Removido |
| `moduleResolution: node` | Aceito | Removido |
| `baseUrl` | Aceito | Removido |

Uma opção removida não é ignorada. O compilador para e avisa:

```text saída
error TS5108: Option 'target=ES5' has been removed. Please remove it from your configuration.
```

## Cada versão pode trazer erros novos

Em muitas bibliotecas, mudar de 5.8 para 5.9 não quebra nada, por uma regra chamada **versionamento semântico**. O TypeScript **não segue essa regra**. Uma versão menor pode ficar mais esperta e acusar um erro que já estava lá.

Por isso a versão fica anotada no projeto, e a equipe atualiza quando decide, e não por acaso.

## E o JavaScript, vai ganhar tipos?

Há uma proposta no comitê do JavaScript, o TC39, para que os motores **ignorem** anotações de tipo, como ignoram comentários. Ela está no começo do caminho. Enquanto isso, o Node.js já faz algo parecido por conta própria: apaga os tipos e roda o arquivo `.ts`.

> [!nao] Algumas ferramentas ainda usam a versão 6
>
> O novo compilador tem um jeito diferente de conversar com outros programas. Ferramentas que dependiam do jeito antigo, como o typescript-eslint, ainda pediam a versão 6 em janeiro de 2027. As duas podem conviver no mesmo projeto.

> [!atencao] Olhe a data do tutorial
>
> Se o texto manda escrever `"target": "es5"` ou `"moduleResolution": "node"`, ele é anterior à versão 7. As ideias sobre tipos continuam valendo, mas a configuração precisa ser atualizada.
