## O que é o Nest?

> [!definicao]
>
> O **NestJS** é um framework Node.js para construir **APIs e serviços de back-end** com uma arquitetura bem organizada (opinativa), inspirado em ideias de frameworks corporativos, como Angular e Spring, mas no ecossistema Node.

O core da parada:

- **Modules:** agrupam responsabilidades (feature modules).
- **Controllers:** recebem requests (HTTP, RPC etc.).
- **Providers (services):** guardam a lógica de negócio e as integrações.
- **Dependency Injection (DI):** você injeta dependências em vez de instanciar na mão.
- **Decorators:** são metadados para declarar “o que é” cada classe ou método.

O que ele resolve de verdade:

- **Escalabilidade da codebase:** o time cresce, e o projeto vira um monstro.
- **Padronização:** todo mundo segue o mesmo mapa.
- **Testabilidade:** a DI facilita mocks e testes.
- **Abstração de transporte:** HTTP hoje, gRPC ou filas amanhã, sem reescrever o domínio.

> [!sim] Quando ele brilha
>
> - APIs médias e grandes, microsserviços, BFF, backoffice e projetos com vários módulos.
> - Times que precisam de padrão, observabilidade, validação e segurança bem feitas.

> [!nao] Quando pode ser overkill
>
> - API minúscula ou PoC que vai morrer em duas semanas.

## Node.js + TypeScript no Nest

O Nest nasceu para TypeScript: o framework usa **tipos**, **decorators** e **metadata reflection** para fazer DI e validação com ergonomia. Dá para usar JavaScript puro, mas é tipo andar de Ferrari em primeira marcha.

Pontos essenciais:

- `emitDecoratorMetadata` e `experimentalDecorators` no `tsconfig`, para a DI via decorators funcionar.
- Compilação de TS para JS, com `tsc` ou `swc`, dependendo do setup.
- Tipagem forte nos DTOs, services e controllers.

## ESM vs. CJS — isso aqui dá treta em projeto real

**CJS (CommonJS)** é o padrão histórico do Node. **ESM (ECMAScript Modules)** é o padrão moderno. No Nest, você encontra os dois no mundo real:

- **Projetos “clássicos”:** TypeScript com saída em CJS, o formato mais compatível com bibliotecas antigas.
- **Projetos novos:** cada vez mais ESM, o que exige atenção com ferramentas e bibliotecas.

> [!atencao] O que mudou no Nest 12
>
> Os pacotes do próprio Nest agora são ESM, mas funcionam também em projetos CJS a partir do Node 20.19 ou 22.12. O `nest new` pergunta qual formato você quer.

Como isso aparece na prática:

| | CJS | ESM |
| --- | --- | --- |
| **Importar** | `const x = require('x')` | `import x from 'x'` |
| **Exportar** | `module.exports = ...` | `export default ...` |
| **`package.json`** | sem `type`, ou `"type": "commonjs"` | `"type": "module"` |
| **`module` no `tsconfig`** | `commonjs` ou `nodenext` | `nodenext` |

No TypeScript, você escreve `import` nos dois casos. O que muda é o JavaScript gerado.

> [!nao] Armadilhas comuns, para você não tomar na cara
>
> - Bibliotecas que exportam de um jeito em ESM e de outro em CJS (o default import fantasma).
> - Extensão de arquivo em runtime: em ESM, o import relativo precisa dela, como em `./app.module.js`.
> - Jest com ESM: os testes ficam mais chatinhos de configurar. Nos projetos ESM, o `nest new` já vem com Vitest.
> - `__dirname` e `__filename` não existem em ESM. Use `import.meta.dirname` e `import.meta.filename`.

> [!sim] Recomendação prática (vida real)
>
> - Quer **zero dor**? TypeScript com saída em **CommonJS** ainda é o mais suave.
> - Quer ir de **ESM**? Vai, mas de forma consciente, com build, testes e lint alinhados.

## tsconfig — o que importa de verdade

Estes campos são os “motores” que mais afetam o seu Nest:

| Campo | O que faz |
| --- | --- |
| `target` | Define a versão do JS gerado. O Node moderno aceita um target alto. |
| `module` | `nodenext` serve para CJS e ESM: quem decide é o `type` do `package.json`. Projetos antigos usam `commonjs`. |
| `moduleResolution` | Acompanha o `module`: `nodenext` com `nodenext`. |
| `experimentalDecorators` | **true**, porque o Nest usa decorators. |
| `emitDecoratorMetadata` | **true**, porque a DI e as validações leem os tipos. |
| `strict` | Idealmente **true**: você quer erros cedo, não em produção. |
| `paths` | Permite imports bonitos (`@app/...`). |

> [!atencao] O `paths` só vale para o TypeScript
>
> Em runtime, alguém precisa resolver esses caminhos: o build, um bundler ou o `tsconfig-paths` em desenvolvimento.

Bônus: `esModuleInterop` ajuda na compatibilidade com imports de pacotes CJS.

## Decorators — o “idioma” do Nest

Decorators são “anotações” em classes, métodos e parâmetros. No Nest, eles descrevem intenção.

| Decorator | O que ele diz |
| --- | --- |
| `@Module()` | “Isso aqui é um módulo; aqui estão imports, controllers e providers.” |
| `@Controller()` | “Isso aqui recebe requests.” |
| `@Get()` e `@Post()` | “Rota X, verbo Y.” |
| `@Injectable()` | “Isso aqui é um provider e pode ser injetado.” |
| `@Body()`, `@Param()` e `@Query()` | “Pega um dado da request.” |
| `@UseGuards()` e `@UseInterceptors()` | “Aplica cross-cutting aqui.” |

> [!definicao] O ponto-chave
>
> Decorators viram **metadata**, e o Nest usa isso para:
>
> - montar o contêiner de DI;
> - construir o roteamento;
> - aplicar pipes, guards e interceptors de forma declarativa.

## CLI do Nest

O comando `nest`:

- cria o projeto (`nest new`);
- faz o build e inicia a aplicação (`nest build` e `nest start`);
- gera código padronizado com os generators (schematics).

Isso é importante porque mantém o projeto “com cara de Nest”, sem cada pessoa inventar uma arquitetura freestyle.

## Estrutura de projeto — o básico que você vai ver sempre

```arvore
src/
├── main.ts # cria a aplicação com NestFactory.create() e sobe o servidor HTTP
├── app.module.ts # módulo raiz: junta os módulos do sistema
├── app.controller.ts # exemplo inicial
└── app.service.ts # exemplo inicial
```

Normalmente, você apaga os dois exemplos depois e cria módulos de verdade.

### Onde o projeto “cresce” direito

Em `src/modules/<feature>` ou `src/<feature>`, conforme o padrão do time:

- `<feature>.module.ts`
- `<feature>.controller.ts`
- `<feature>.service.ts`
- `dto/`, `entities/`, `repositories/` etc., conforme a arquitetura

### Quando vira back-end sério

- `src/config/`: configuração
- `src/common/`: pipes, guards, interceptors, filters, decorators e utils
- `src/infra/`: banco, clientes HTTP e adapters
- `src/domain/` e `src/application/`: se você estiver em DDD ou Clean

## Generators — os que você vai usar no dia a dia

Os principais:

```bash
nest g module <name>
nest g controller <name>
nest g service <name>
nest g resource <name> # módulo + controller + service + CRUD base
```

Outros úteis:

```bash
nest g guard <name>
nest g interceptor <name>
nest g pipe <name>
nest g filter <name>
nest g middleware <name>
```

> [!sim] Por que isso importa?
>
> - Cria os arquivos no padrão.
> - Registra módulos, controllers e services no módulo certo. Guards, pipes, interceptors, filters e middlewares, você mesmo aplica.
> - Reduz erro humano e acelera o onboarding de dev novo.
