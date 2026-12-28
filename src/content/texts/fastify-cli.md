> [!definicao]
>
> O **fastify-cli** é o programa de terminal oficial do Fastify. Ele **cria** um projeto com pastas já organizadas e **liga** esse projeto, com recarga automática enquanto você programa.

> [!analogia] O apartamento mobiliado
>
> Você pode entrar num apartamento vazio e decidir onde fica cada prateleira. Ou pode alugar um **já mobiliado**: há uma gaveta para talheres, um armário para roupas, e você só guarda as suas coisas. Dá para mudar os móveis depois. O `generate` entrega as chaves do mobiliado.

```animacao
apartamento-mobiliado-fastify
```

## Criar o projeto

```bash
npx fastify-cli generate padaria --lang=ts --esm
cd padaria
npm install
```

O `--lang=ts` escolhe TypeScript, e o `--esm`, os módulos com `import`. Quem prefere responder na linha do npm usa `npm init fastify`, que chama o mesmo gerador.

## O que vem dentro

```arvore
padaria/
├── src/
│   ├── app.ts  # junta tudo
│   ├── plugins/  # o que todos usam: banco, login, utilidades
│   │   ├── sensible.ts
│   │   └── support.ts
│   └── routes/  # os endereços da API
│       ├── root.ts  # responde em /
│       └── example/
│           └── index.ts  # responde em /example
├── test/  # os testes, com a mesma divisão
├── package.json
└── tsconfig.json
```

A regra é curta: **o que é de todos vai em `plugins`**, e **o que é endereço vai em `routes`**. Uma pasta dentro de `routes` vira parte do caminho. Quem faz essa mágica é o [autoload](/conceitos/autoload-no-fastify), que varre as pastas e registra o que encontra.

## O arquivo que não escuta

O `app.ts` gerado não tem `listen`. Ele **exporta um plugin**, e o comando `fastify start` cria o servidor em volta dele. A menor versão possível é assim:

```ts app.ts
import { type FastifyPluginAsync } from 'fastify'

const app: FastifyPluginAsync = async (fastify, opcoes) => {
  fastify.get('/', async () => ({ padaria: 'aberta' }))
  fastify.get('/produtos', async () => ['pão francês', 'sonho'])
}

export default app
```

Escreva os **dois parâmetros**, mesmo sem usar o segundo: o comando recusa uma função `async` com um só. Para ligar com recarga ao salvar e diário visível:

```bash
npx fastify start --watch --log-level info app.ts
```

| Opção | Curta | Faz o quê |
| --- | --- | --- |
| `--watch` | `-w` | Reinicia quando um arquivo muda |
| `--log-level` | `-l` | Nível do diário. O padrão é `fatal`, quase mudo |
| `--pretty-logs` | `-P` | Diário colorido, para ler na tela |
| `--port` | `-p` | Porta. O padrão é 3000 |
| `--address` | `-a` | Endereço em que escuta |
| `--options` | `-o` | Usa as opções exportadas pelo arquivo |

> [!atencao] Silêncio não é defeito
>
> Sem `-l info`, o comando sobe o servidor e não escreve nada. Muita gente acha que travou. Faça um pedido antes de se preocupar.

## Ver as rotas

Em um projeto com muitas pastas, este comando responde “essa rota existe mesmo?”:

```bash
npx fastify print-routes app.ts
```

```text
└── / (GET, HEAD)
    └── produtos (GET, HEAD)
```

O `HEAD` aparece junto porque o Fastify cria um para cada `GET`. É o [mesmo pedido, sem o corpo](/conceitos/rotas-no-fastify). Existe também o `print-plugins`, que mostra a árvore de [plugins](/conceitos/plugins-do-fastify).

## Usar ou não usar

> [!sim] Use quando
>
> O projeto vai crescer e o time quer uma divisão conhecida, ou quando você quer um ponto de partida com testes.

> [!nao] Dispense quando
>
> É um serviço pequeno ou um estudo. Um `servidor.ts` com `listen` é um projeto completo.

Nesta trilha, quase todos os exemplos usam o arquivo próprio com `listen`, porque assim dá para ver tudo de uma vez.

> [!atencao] As opções do servidor
>
> Como quem cria a instância é o comando, opções como `trustProxy` precisam ser **exportadas** do `app.ts` com o nome `options` e ligadas com `-o`. Sem o `-o`, elas são ignoradas em silêncio.
