> [!definicao]
>
> Existem **duas versões** de decoradores. A **antiga**, criada pelo TypeScript em 2015, é ligada com **`experimentalDecorators`**. A **padrão**, definida com a equipe do JavaScript, é a que vale **sem opção nenhuma**, desde o TypeScript 5.0. As duas usam a mesma arroba e **não se misturam**.

> [!analogia] Duas tomadas iguais por fora
>
> O galpão tem tomadas de 110 e de 220, com o **mesmo formato**. Um aparelho de 110 ligado na outra não funciona. Não há como ver olhando a tomada: é preciso ler a **etiqueta do quadro de luz**. Aqui, o quadro de luz é o tsconfig.

```animacao
duas-voltagens-ts
```

## O mesmo decorador, dos dois jeitos

**Antigo:** três argumentos, e mexe em um "descritor".

```ts antigo.ts
function registrar(alvo: object, nome: string, descritor: PropertyDescriptor) {
  const original = descritor.value
  descritor.value = function (...args: unknown[]) {
    console.log('->', nome, ...args)
    return original.apply(this, args)
  }
}

class Balanca {
  @registrar
  pesar(codigo: string) {
    return codigo.length
  }
}

new Balanca().pesar('A1')
```

```bash
npx tsc --experimentalDecorators --outDir saida antigo.ts
node saida/antigo.js
```

```text saída
-> pesar A1
```

**Sem a opção**, o mesmo arquivo não compila:

```text saída
antigo.ts:10:3 - error TS1241: Unable to resolve signature of method decorator when called as an expression.
  The runtime will invoke the decorator with 2 arguments, but the decorator expects 3.

10   @registrar
     ~~~~~~~~~~

  antigo.ts:1:48 - An argument for 'descritor' was not provided.
    1 function registrar(alvo: object, nome: string, descritor: PropertyDescriptor) {
                                                     ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
```

"O programa vai chamar o decorador com 2 argumentos, mas ele espera 3." Quando vir essa mensagem, é **isto**: um decorador antigo em um projeto configurado para o padrão.

## Comparando

| | Antigo | Padrão |
| --- | --- | --- |
| Como ligar | `experimentalDecorators: true` | Não precisa |
| O decorador recebe | Alvo, nome e descritor | O original e um contexto |
| Decora parâmetros | Sim | Não |
| `emitDecoratorMetadata` | Sim | Não |
| Palavra `accessor` com decorador | Não é o foco | Sim |
| Quem usa | NestJS, Angular, TypeORM e código até 2023 | Bibliotecas novas |

## O que são os metadados

Com **`emitDecoratorMetadata`**, o `tsc` faz algo que não faz em nenhum outro lugar: ele **deixa os tipos no JavaScript**, como dados.

```ts meta.ts
function injetavel(_alvo: unknown) {}

class Banco {}

@injetavel
class Servico {
  constructor(banco: Banco, nome: string) {}
}
```

```bash
npx tsc --experimentalDecorators --emitDecoratorMetadata --outDir saida meta.ts
tail -4 saida/meta.js
```

```text saída
Servico = __decorate([
    injetavel,
    __metadata("design:paramtypes", [Banco, String])
], Servico);
```

Ali está a lista: `Banco` e `String`. Com ela, um framework descobre sozinho o que o construtor precisa. Uma **interface** não apareceria: sairia `Object`, porque ela some.

## Nem toda ferramenta faz isso

O esbuild, e por isso o `tsx`, converte decoradores antigos e novos, mas **não gera os metadados**. Para isso, é preciso o `tsc` ou o SWC. Projetos NestJS que trocam o compilador por um mais rápido costumam tropeçar aqui.

## Qual usar

```ramos
Em qual versão estou?
Projeto NestJS ou Angular -> Antiga, como o framework pede
Projeto novo, decoradores seus -> Padrão
Biblioteca que serve aos dois -> Publique as duas ou evite decoradores
Herdei um projeto e não sei -> Procure experimentalDecorators no tsconfig
```

> [!nao] No TypeScript 7
>
> O compilador novo mantém as duas versões. Os comandos deste artigo rodaram nele.

> [!atencao] Não ligue a opção só para calar um erro
>
> `experimentalDecorators` vale para o **projeto inteiro**. Ligá-la por causa de um arquivo quebra os decoradores padrão de todos os outros.
