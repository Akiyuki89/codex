> [!definicao]
>
> **Estratégia de testes** é decidir **qual** teste prova **o quê**, pelo menor preço. A pergunta não é “quantos testes temos?”. É “o que pode quebrar sem ninguém perceber?”.

> [!analogia] As redes do trapezista
>
> Uma rede fina e perto segura quase tudo. Uma grande, lá embaixo, segura o resto.
>
> Só a de baixo deixa a queda longa demais. Só a de cima tem buraco.

## A pirâmide, com bom senso

```animacao
piramide-invertida
```

| | Unitário | Integração | E2E |
| --- | --- | --- | --- |
| **Prova** | A regra | A conversa com a tecnologia | O caminho inteiro |
| **Demora** | Milissegundos | Dezenas de ms, com o container no ar | Mais, e varia |
| **Quando falha** | Diz a linha | Diz a consulta | Diz que **algo** quebrou |
| **Quantidade** | Muitos | Alguns | Poucos |

A proporção depende do **risco**. Uma API que só lê e grava tem pouca regra e precisa de mais integração. Um motor de preços é o contrário.

## Qual teste pega qual defeito

Comece pelo que você tem medo de quebrar:

| Defeito | Quem pega | Mais barato que |
| --- | --- | --- |
| O desconto passou de 100% | [Unitário](/conceitos/testes-unitarios-no-nestjs) | Qualquer outro |
| Dois compraram a última peça | [Integração](/conceitos/testes-de-integracao), em paralelo | E2E |
| A lista virou [N+1](/conceitos/performance-de-consultas-no-nestjs) | Integração, contando consultas | Teste de carga |
| Um campo mudou de nome | [Contrato](/conceitos/testes-de-contrato) | E2E com os dois times |
| Uma empresa vê o dado da outra | [E2E](/conceitos/testes-e2e) | Um incidente |
| A rota ficou sem guard | Um teste que lista as rotas | Um E2E por rota |
| A migration falha | Integração, rodando as migrations | O deploy |

Essa penúltima linha merece um exemplo. Em vez de lembrar de testar cada rota, teste **todas de uma vez**:

```ts routes-are-protected.spec.ts
import {
  DiscoveryModule,
  DiscoveryService,
  MetadataScanner,
  Reflector,
} from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { expect, it } from 'vitest';
import { AppModule } from './app.module';
import { IS_PUBLIC } from './public.decorator';

// Pública é decisão, não esquecimento: entrar aqui exige revisão
const ALLOWED = ['AuthController.login', 'HealthController.live'];

it('só as rotas combinadas são públicas', async () => {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule, DiscoveryModule],
  }).compile();
  const reflector = moduleRef.get(Reflector);
  const scanner = moduleRef.get(MetadataScanner);

  const publicRoutes = moduleRef
    .get(DiscoveryService)
    .getControllers()
    .flatMap(({ metatype, instance }) =>
      scanner
        .getAllMethodNames(Object.getPrototypeOf(instance))
        .filter((name) =>
          reflector.getAllAndOverride<boolean>(IS_PUBLIC, [instance[name], metatype!]),
        )
        .map((name) => `${metatype!.name}.${name}`),
    );

  expect(publicRoutes.sort()).toEqual(ALLOWED);
});
```

Ele supõe um guard global, com `@Public()` nas exceções, como em [autenticação no NestJS](/conceitos/autenticacao-no-nestjs).

## Cobertura útil

A cobertura mostra o que **não** foi testado. Ela não prova que o resto foi bem testado:

> [!nao] 100% e não testa nada
>
> `await service.pay(order)`
>
> Executou todas as linhas. Não verificou nenhuma.

> [!sim] Verifica o resultado
>
> `expect(order.status).toBe('paid')`
>
> Se alguém inverter a regra, ele falha.

Use como alarme: **não deixe cair**, e exija mais nas pastas onde está o dinheiro. Para saber se os testes pegam defeitos, a prova é o **mutation testing**, com o Stryker: ele estraga o código de propósito e vê se alguém reclama.

## Deterministas, sempre

Mesma entrada, mesmo resultado. O que costuma atrapalhar:

| Vilão | Solução |
| --- | --- |
| Relógio | Injete um `Clock` |
| UUID e números aleatórios | Injete o gerador |
| Serviço externo | Um de mentira, na fronteira |
| Dados do teste anterior | Limpe **antes** de cada um |
| A ordem dos itens | `ORDER BY`, ou compare sem ordem |

E crie os dados com uma função que já devolve algo **válido**: `buildOrder({ status: 'open' })`. O teste mostra só o que importa para ele.

## No CI: do rápido ao lento

```yaml .github/workflows/ci.yml
name: ci
on: [pull_request]
jobs:
  fast:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 24, cache: npm }
      - run: npm ci
      - run: npm run lint
      - run: npm run typecheck
      - run: npm run test
  slow:
    needs: fast # não gasta com o lento se o rápido falhou
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 24, cache: npm }
      - run: npm ci
      - run: npm run test:integration # inclui rodar as migrations
      - run: npm run test:contract
      - run: npm run test:e2e
  security:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm audit --omit=dev --audit-level=high
```

Meta: menos de dez minutos. Mais que isso, as pessoas param de esperar e começam a juntar mudanças.

## Erros comuns

### 1. Tudo em E2E

Quarenta minutos, falha às vezes, e ninguém sabe o motivo. Desça cada teste para o nível mais baixo que ainda prova a mesma coisa.

### 2. Corrigir sem escrever o teste

Se o defeito passou uma vez, passa de novo. Escreva o teste que falha, e só depois corrija.

### 3. Meta de cobertura

Peça 90%, e você terá 90%. Com testes que não verificam nada.
