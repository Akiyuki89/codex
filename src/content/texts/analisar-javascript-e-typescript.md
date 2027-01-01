> [!definicao]
>
> Para analisar **JavaScript** ou **TypeScript**, você cria o `sonar-project.properties` na raiz e roda o **scanner**. Ele lê o código, sem executar nada, e manda o que achou para o servidor.

> [!analogia] A revisão com o manual
>
> O mecânico experiente acha muita coisa só de olhar. Com o **manual do carro** aberto, ele acha mais: sabe que aquele parafuso deveria ser de aço. No TypeScript, o manual são os **tipos**. Sem eles, o analisador olha; com eles, confere.

```animacao
mecanico-com-manual-sonar
```

## O arquivo

```properties sonar-project.properties
sonar.projectKey=oficina-site
sonar.sources=src
sonar.tests=testes
```

`sources` é o código que vai para o ar. `tests` são os testes. Um arquivo não pode estar nos dois lados: o scanner para e avisa.

## Um código com um defeito escondido

```ts src/precos.ts
export function doMaisBarato(precos: number[]): number[] {
  return precos.sort()
}

export function temDesconto(total: number): boolean {
  if (total > 100) {
    return true
  } else {
    return true
  }
}
```

```json tsconfig.json
{ "compilerOptions": { "strict": true, "module": "nodenext", "target": "es2024" }, "include": ["src"] }
```

O TypeScript aceita as duas funções. O SonarQube, não:

```bash
export SONAR_HOST_URL=http://localhost:9000
export SONAR_TOKEN=cole-aqui-o-seu-token
npx @sonar/scan
```

```text o que ele achou
src/precos.ts:2  typescript:S2871  RELIABILITY HIGH
    Provide a compare function to avoid sorting elements alphabetically.
src/precos.ts:5  typescript:S3516  MAINTAINABILITY BLOCKER
    Refactor this function to not always return the same value.
src/precos.ts:6  typescript:S3923  RELIABILITY MEDIUM
    Remove this conditional structure or edit its code blocks so that they're not all the same.
```

O primeiro é dos bons. `sort()` sem nada compara **como texto**, e o 100 vem antes do 20:

```bash
node -e 'console.log([20, 100, 3].sort())'
```

```text saída
[ 100, 20, 3 ]
```

Ele só tem certeza disso porque o tipo diz `number[]`. É o manual do carro trabalhando.

## Ajudar o analisador

| Faça | Por quê |
| --- | --- |
| `npm ci` antes da análise | Os tipos das bibliotecas moram em `node_modules` |
| Deixe o `tsconfig.json` cobrindo todo o `src` | Arquivo de fora dele é lido com menos informação |
| Aponte outro, se o nome for diferente | `sonar.typescript.tsconfigPaths=tsconfig.app.json` |
| Não analise a pasta `dist` | É código gerado: ninguém vai corrigir lá |

A pasta `node_modules` já fica de fora sem você pedir.

## Como chamar o scanner

| Jeito | Bom para |
| --- | --- |
| `npx @sonar/scan` | Projetos Node: nada a instalar |
| Imagem `sonarsource/sonar-scanner-cli` | CI, ou máquina sem Node |
| `sonar-scanner` instalado | Quem analisa muitas linguagens |

Os três leem o mesmo arquivo e mandam o mesmo relatório. As saídas deste módulo vieram da imagem.

```ramos
Achou menos do que você esperava
O aviso fala em tsconfig -> Veja o caminho, e se o include cobre o src
Há arquivos que nem aparecem -> Confira sonar.sources
Ele não reclama de código claramente ruim -> O perfil de um servidor novo é enxuto: troque pelo completo
```

> [!atencao] Abra o manual
>
> Um arquivo na raiz, `npm ci`, e o scanner. Com os tipos na mão, ele acha o parafuso errado.
