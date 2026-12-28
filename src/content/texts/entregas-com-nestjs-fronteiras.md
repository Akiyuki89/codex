> [!definicao]
>
> Uma **fronteira** é o combinado do que um módulo mostra e do que ele esconde. O que aparece fica no **contrato**. O resto pode mudar à vontade, porque ninguém de fora depende dele.

> [!analogia] As barracas da feira
>
> Na feira, você pede o tomate **no balcão**. Não entra na barraca, não mexe na caixa registradora, não pega direto do caminhão. O feirante pode reorganizar tudo lá atrás, e o seu pedido continua igual. O balcão é o contrato.

```animacao
barracas-da-feira-nestjs
```

## Os contratos

Há dois tipos de mensagem. A **ordem** pede algo a um módulo, como `Cobrar`. A **notícia** conta o que já aconteceu, como `PagamentoAprovado`.

```ts src/pagamentos/contrato.ts
/** O que os outros módulos podem saber de pagamentos. */
export class Cobrar {
  static readonly tipo = 'pagamentos.cobrar';
  constructor(readonly pedido: string, readonly centavos: number) {}
}
export class Estornar {
  static readonly tipo = 'pagamentos.estornar';
  constructor(readonly pedido: string) {}
}
export class PagamentoAprovado {
  static readonly tipo = 'pagamentos.aprovado';
  constructor(readonly pedido: string) {}
}
export class PagamentoRecusado {
  static readonly tipo = 'pagamentos.recusado';
  constructor(readonly pedido: string) {}
}
```

```ts src/cozinha/contrato.ts
/** O que os outros módulos podem saber da cozinha. */
export class Preparar {
  static readonly tipo = 'cozinha.preparar';
  constructor(readonly pedido: string, readonly restaurante: string) {}
}
export class CancelarPreparo {
  static readonly tipo = 'cozinha.cancelar-preparo';
  constructor(readonly pedido: string) {}
}
export class PreparoAceito {
  static readonly tipo = 'cozinha.aceito';
  constructor(readonly pedido: string) {}
}
export class PreparoRecusado {
  static readonly tipo = 'cozinha.recusado';
  constructor(readonly pedido: string) {}
}
```

```ts src/entregadores/contrato.ts
export type Lugar = { x: number; y: number };

/** O que os outros módulos podem saber dos entregadores. */
export class ChamarEntregador {
  static readonly tipo = 'entregadores.chamar';
  constructor(readonly pedido: string, readonly destino: Lugar, readonly rodada = 1) {}
}
export class DispensarEntregador {
  static readonly tipo = 'entregadores.dispensar';
  constructor(readonly pedido: string) {}
}
export class EntregadorACaminho {
  static readonly tipo = 'entregadores.a-caminho';
  constructor(readonly pedido: string, readonly nome: string) {}
}
export class SemEntregador {
  static readonly tipo = 'entregadores.ninguem';
  constructor(readonly pedido: string) {}
}
export class EntregaConcluida {
  static readonly tipo = 'entregadores.concluida';
  constructor(readonly pedido: string) {}
}
```

```ts src/pedidos/contrato.ts
/** O que os outros módulos podem saber dos pedidos. */
export class PedidoSaiu {
  static readonly tipo = 'pedidos.saiu';
  constructor(readonly pedido: string) {}
}
```

O `tipo` é o nome que fica gravado no banco. Ele não depende do nome da classe: renomear a classe não estraga as mensagens que já estão a caminho.

Compare o tamanho destes arquivos com o do módulo inteiro. É só isso que os outros precisam aprender.

## Quem junta tudo

```ts src/app.module.ts
import { type DynamicModule, Module, StandardSchemaValidationPipe } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import type { Config } from './comum/banco.js';
import { ComumModule } from './comum/comum.module.js';
import { CozinhaModule } from './cozinha/cozinha.module.js';
import { EntregadoresModule } from './entregadores/entregadores.module.js';
import { PagamentosModule } from './pagamentos/pagamentos.module.js';
import { PedidosModule } from './pedidos/pedidos.module.js';

/** O único arquivo que conhece todos os módulos. */
@Module({})
export class AppModule {
  static com(config: Config): DynamicModule {
    return {
      module: AppModule,
      imports: [ComumModule.com(config), PedidosModule, PagamentosModule, CozinhaModule, EntregadoresModule],
      providers: [{ provide: APP_PIPE, useClass: StandardSchemaValidationPipe }],
    };
  }
}
```

```ts src/comum/comum.module.ts
import { type DynamicModule, Module } from '@nestjs/common';
import { DiscoveryModule } from '@nestjs/core';
import { Banco, Config } from './banco.js';
import { Correio } from './correio.js';

@Module({})
export class ComumModule {
  static com(config: Config): DynamicModule {
    return {
      module: ComumModule,
      global: true,
      imports: [DiscoveryModule],
      providers: [{ provide: Config, useValue: config }, Banco, Correio],
      exports: [Config, Banco, Correio],
    };
  }
}
```

O `ComumModule` é **global** e oferece duas peças: o banco e o correio. Os quatro módulos de negócio não têm `exports`. No Nest, isso significa que injetar `Cozinha` dentro de `Pedidos` dá erro ao ligar o programa. O próprio framework segura metade da fronteira.

## A outra metade

O Nest não impede um `import` de tipo nem um `SELECT` na tabela alheia. Um teste impede:

```ts testes/fronteiras.test.ts
import assert from 'node:assert/strict';
import { globSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { test } from 'node:test';

const MODULOS = ['pedidos', 'pagamentos', 'cozinha', 'entregadores', 'comum'];
const arquivos = globSync('src/*/**/*.ts').map((arquivo) => {
  const texto = readFileSync(arquivo, 'utf8');
  const imports = [...texto.matchAll(/from '([^']+)'/g)].map(([, alvo]) =>
    alvo.startsWith('.') ? relative('src', join(dirname(arquivo), alvo)) : alvo,
  );
  return { arquivo, texto, modulo: relative('src', arquivo).split('/')[0], imports };
});

test('um módulo só conhece o contrato do outro', () => {
  for (const { arquivo, modulo, imports } of arquivos)
    for (const alvo of imports) {
      const [outro, ...resto] = alvo.split('/');
      if (!MODULOS.includes(outro) || outro === modulo || outro === 'comum') continue;
      assert.notEqual(modulo, 'comum', `${arquivo}: o que é comum não pode conhecer ${outro}`);
      assert.equal(resto.join('/'), 'contrato.js', `${arquivo} entra por dentro de ${outro}`);
    }
});

test('o domínio não importa nada de fora', () => {
  for (const { arquivo, imports } of arquivos.filter((a) => a.arquivo.includes('/dominio/')))
    assert.deepEqual(imports.filter((i) => !i.includes('/dominio/')), [], arquivo);
});

test('cada módulo só mexe nas próprias tabelas', () => {
  for (const { arquivo, texto, modulo } of arquivos)
    for (const [, tabela] of texto.matchAll(/\b(?:FROM|INTO|UPDATE|JOIN|EXISTS|ON) (?!json_)([a-z]+_[a-z_]+)/g))
      assert.ok(tabela.startsWith(modulo === 'comum' ? 'correio_' : `${modulo}_`), `${arquivo} mexe em ${tabela}`);
});
```

São três regras, lidas direto dos arquivos:

| Regra | O que ela evita |
| --- | --- |
| De outro módulo, só `contrato.js` | Depender de um detalhe que o vizinho pode mudar |
| O domínio não importa nada de fora | Regra de negócio presa a framework |
| Tabela alheia, nem para ler | Uma coluna que ninguém mais tem coragem de alterar |

Para ver o teste trabalhando, trocamos um import de `contrato.js` por `pagamentos.module.js` na saga. A resposta veio na hora:

```text
✖ um módulo só conhece o contrato do outro
```

## A arquitetura na medida

O módulo `pedidos` tem domínio, aplicação e infraestrutura separados, porque é nele que mora a regra difícil. A cozinha e os entregadores cabem em um arquivo cada. Dividir em cinco pastas um módulo de quarenta linhas atrapalharia a leitura.

O que **todos** respeitam é a fronteira. Se a cozinha crescer, ela se organiza por dentro, e os outros nem ficam sabendo.

> [!nao] Uma pasta “compartilhado” que vira depósito
>
> Quando `comum` começa a ter `calcularTaxa` ou `StatusDoPedido`, os módulos voltam a se misturar por ali. A regra do teste ajuda: o que é comum não pode conhecer nenhum módulo.

> [!atencao] O preço
>
> Mostrar o nome da entregadora na tela do pedido exigiu uma mensagem com o nome dentro, em vez de um `JOIN`. É mais trabalho hoje, em troca de módulos que mudam sozinhos amanhã. Num sistema de uma pessoa só, talvez não valha.
