> [!definicao]
>
> O **build** transforma dezenas de arquivos TypeScript, templates e estilos em poucos arquivos **pequenos** que o navegador entende. É o `ng build`, e o resultado vai para a pasta `dist`.

> [!analogia] O caldo reduzido
>
> Vão para a panela cenoura, osso, cebola, água. Horas depois, sai um **caldo grosso** que cabe num pote e tem o sabor de tudo. Ninguém serve a panela. E do caldo não dá para tirar a cenoura de volta.

```animacao
caldo-reduzido-angular
```

## O que acontece

**Dentro do ng build**

```fluxo
Os templates são conferidos e viram JavaScript
O que ninguém usa é jogado fora
Tudo é juntado e separado por rota
Nomes encurtados, espaços removidos
Cada arquivo ganha um código no nome
```

O código no nome, como `main-FB4S7FNB.js`, sai do **conteúdo**. Mudou uma linha, muda o nome. Por isso o navegador pode guardar o arquivo por um ano, sem medo de ficar com um velho.

## Configurações

O `angular.json` traz duas:

| | `production` | `development` |
| --- | --- | --- |
| Usada por | `ng build` | `ng serve` |
| Encolhe o código | Sim | Não |
| Mapa para depurar | Não | Sim |
| Confere os [orçamentos](/conceitos/tamanho-do-pacote-no-angular) | Sim | Não |

Escolha outra com `ng build --configuration development`, ou `-c`.

## Um endereço para cada ambiente

```bash
ng generate environments
```

```ts src/environments/environment.ts
export const environment = {
  api: 'https://api.bichobom.example',
};
```

```ts src/environments/environment.development.ts
export const environment = {
  api: 'http://localhost:3000',
};
```

O código importa sempre o **primeiro**:

```ts pets.ts
import { httpResource } from '@angular/common/http';
import { Service } from '@angular/core';
import { environment } from '../environments/environment';

@Service()
export class Pets {
  readonly lista = httpResource<{ nome: string }[]>(() => `${environment.api}/pets`);
}
```

Na configuração `development`, o build **troca um arquivo pelo outro**. Para um ambiente de homologação, crie `environment.staging.ts` e uma configuração:

```json angular.json
{
  "staging": {
    "fileReplacements": [
      {
        "replace": "src/environments/environment.ts",
        "with": "src/environments/environment.staging.ts"
      }
    ]
  }
}
```

```bash
ng build -c production,staging
```

As duas valem, na ordem, e a última ganha.

> [!nao] Senha ou chave secreta aqui
>
> O valor fica **escrito** dentro do JavaScript. Abra o `main` e procure: está lá.

> [!nao] `process.env.API`
>
> Não existe no navegador. O Angular não lê arquivo `.env`. Para um valor que vem do terminal, há o `--define`, que troca um nome por um texto durante o build.

## Um build para todos os lugares

Com `environment`, cada ambiente tem o seu build, e o que foi testado em homologação **não é** o arquivo que vai para produção. Se isso incomodar, leia o endereço na abertura:

```ts app.config.ts
import { ApplicationConfig, inject, provideAppInitializer } from '@angular/core';
import { Service, signal } from '@angular/core';

@Service()
export class Ajustes {
  readonly api = signal('');

  async ler() {
    const resposta = await fetch('/ajustes.json');
    this.api.set((await resposta.json()).api);
  }
}

export const appConfig: ApplicationConfig = {
  providers: [provideAppInitializer(() => inject(Ajustes).ler())],
};
```

O mesmo pacote serve para todos, e cada servidor tem o seu `ajustes.json`. Custa um pedido a mais antes da primeira tela.

> [!atencao] Ver o código original no erro
>
> Ligue `"sourceMap": { "scripts": true, "hidden": true }`. O mapa é gerado, e o arquivo final não aponta para ele. Envie-o à sua ferramenta de erros e **não** o publique.
