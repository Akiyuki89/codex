> [!definicao]
>
> O **Playground** é uma página do site oficial do TypeScript, em `typescriptlang.org/play`. Você escreve de um lado e vê, do outro, o JavaScript gerado e os erros. Não é preciso instalar nada nem criar conta.

> [!analogia] A bancada de testes
>
> No canto do galpão há uma **bancada** com fita, balança e etiquetas de sobra. Quando alguém tem dúvida ("esta etiqueta serve para vidro?"), testa ali, longe da esteira. Se der errado, ninguém perdeu encomenda. O Playground é essa bancada.

```animacao
bancada-de-testes-ts
```

## O que há na tela

| Parte | Para que serve |
| --- | --- |
| Lado esquerdo | Onde você escreve |
| Aba .JS | O JavaScript gerado, sem os tipos |
| Aba .D.TS | Só as etiquetas, sem o código |
| Aba Errors | A lista de erros |
| Aba Logs | O que o `console.log` mostrou, depois de Run |
| Menu de configuração | As opções do `tsconfig`, como caixinhas de marcar |
| Menu da versão | Trocar a versão do TypeScript |

Os nomes das abas são os do site em inglês e podem mudar com o tempo.

## Um primeiro teste

Cole isto no lado esquerdo:

```ts teste.ts
type Caixa = { peso: number; fragil: boolean }

const caixa: Caixa = { peso: 3, fragil: true }
//    ^?

const aviso = caixa.fragil ? 'cuidado' : 'normal'
//    ^?

console.log(aviso)
```

O comentário `// ^?` é um truque do Playground. Ele aponta para o nome **logo acima** e mostra o tipo ali mesmo, sem precisar do mouse. É a mesma marca que usamos nesta trilha.

Rodando o mesmo código no nosso laboratório, os dois tipos são:

```text saída
const caixa: Caixa
const aviso: "cuidado" | "normal"
```

O segundo resultado é curioso. O conferente não disse "é um texto". Disse "é **um destes dois** textos". Mais adiante isso ganha nome: união de literais.

E o JavaScript gerado, que no site aparece na aba .JS:

```text saída
"use strict";
const caixa = { peso: 3, fragil: true };
//    ^?
const aviso = caixa.fragil ? 'cuidado' : 'normal';
//    ^?
console.log(aviso);
```

## Para que ele é bom

- **Tirar uma dúvida** de dez linhas sem abrir um projeto.
- **Pedir ajuda**: o botão de compartilhar copia um endereço com o seu código dentro.
- **Comparar versões**: o mesmo código no TypeScript 5 e no 7.
- **Aprender**: o site tem uma coleção de exemplos prontos.

## Para que ele não serve

| Precisa de | Use |
| --- | --- |
| Vários arquivos que se importam | Um projeto de verdade |
| Ler arquivos do computador | Node.js |
| Guardar o trabalho | Git |

```ramos
Onde testar esta ideia?
Dez linhas, sem biblioteca -> Playground
Precisa do Node.js ou de arquivos -> Pasta de testes no computador
Vai virar parte do projeto -> Direto no projeto, com um teste
```

> [!atencao] O endereço carrega o seu código
>
> O Playground guarda o texto **dentro do próprio link**. Quem receber o link lê tudo. Não cole senhas, chaves nem código da empresa.
