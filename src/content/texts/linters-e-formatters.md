> [!definicao]
>
> O **formatter** cuida da **aparência**: aspas, espaços, quebras de linha. O **linter** cuida dos **erros prováveis**: a Promise esquecida, a variável que ninguém usa.

> [!analogia] O corretor e o editor
>
> O corretor arruma a vírgula, sem discutir. O editor avisa que o personagem morreu no capítulo 3 e reaparece no 7.

## Por que automatizar

```animacao
revisao-sobre-aspas
```

A atenção de quem revisa é cara. Gaste com a regra de negócio, e deixe o estilo com a máquina.

## Quem faz o quê

| Ferramenta | Faz |
| --- | --- |
| **Prettier** | Formata. Quase sem opções, de propósito |
| **ESLint** | Encontra problemas, e entende os tipos |
| **oxlint** | O mesmo papel, muito mais rápido. É o padrão dos projetos novos do Nest 12 |
| **`tsc --noEmit`** | Verifica os tipos. Nenhum linter o substitui |

## Na prática

```bash
npm i -D eslint @eslint/js typescript-eslint eslint-config-prettier prettier
```

```js eslint.config.mjs
import eslint from '@eslint/js';
import prettier from 'eslint-config-prettier';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
  { ignores: ['dist', 'coverage', '*.config.*'] },
  eslint.configs.recommended,
  tseslint.configs.recommendedTypeChecked,
  { languageOptions: { parserOptions: { projectService: true } } },
  {
    rules: {
      // Uma Promise sem await falha em silêncio
      '@typescript-eslint/no-floating-promises': 'error',
      // Esqueceu um valor novo do enum? Acusa aqui
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
      // Módulos do Nest são classes vazias com um decorator
      '@typescript-eslint/no-extraneous-class': 'off',
      'no-console': 'error', // use o Logger
    },
  },
  prettier, // por último: desliga o que é aparência
);
```

```json package.json
{
  "scripts": {
    "lint": "eslint . --max-warnings 0",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "typecheck": "tsc --noEmit"
  }
}
```

### O que ele encontra

```ts orders.service.ts
export class OrdersService {
  constructor(private readonly mailer: { send(to: string): Promise<void> }) {}

  create(email: string) {
    // no-floating-promises: se falhar, ninguém fica sabendo
    this.mailer.send(email);
    return { ok: true };
  }
}
```

O TypeScript aceita esse código. A revisão costuma deixar passar. Em produção, a rejeição sem tratamento **derruba o processo**.

> [!atencao] Cuidado com `consistent-type-imports`
>
> Ela troca `import { X }` por `import type { X }`. No Nest, o tipo do construtor precisa existir **em execução**, porque é por ele que a injeção encontra o provider. Se for ligar essa regra, confira se ela respeita os decorators do projeto.

## Quando rodar

```fluxo
No editor, ao salvar: formata
No commit: só os arquivos mudados
No CI: tudo, e bloqueia
```

O gancho do commit é uma cortesia, e pode ser pulado. Quem **garante** é o CI.

## Convenções que a máquina não decide

Escreva em uma página, no repositório:

- **Nomes de arquivos:** `orders.service.ts`, `create-order.dto.ts`.
- **Pastas:** por [módulo](/conceitos/modulos-do-nestjs), não por tipo de arquivo.
- **Idioma do código:** um só.
- **Onde vai a regra:** no use case, nunca no controller.

Se uma convenção gera discussão toda semana, tente transformá-la em regra do linter. Os limites entre pastas, por exemplo, viram `no-restricted-imports`, como em [Clean Architecture](/conceitos/clean-architecture-no-nestjs).

## Em um projeto que já existe

Ligar tudo gera três mil erros, e o time desiste. Em vez disso:

1. **Formate tudo** em um único commit, sem mais nada nele.
2. Registre esse commit em `.git-blame-ignore-revs`, para não estragar o histórico.
3. Ligue **uma regra** por vez, começando pelas que pegam defeitos.

## Erros comuns

### 1. Regra como aviso

Aviso que não bloqueia vira paisagem. Ou é erro, ou desligue.

### 2. `eslint-disable` sem motivo

Exija a explicação ao lado. Sem ela, ninguém terá coragem de remover.

### 3. O linter formatando

ESLint e Prettier brigam pela mesma linha. Cada um no seu papel.
