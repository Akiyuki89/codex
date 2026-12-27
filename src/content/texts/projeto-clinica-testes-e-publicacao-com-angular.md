> [!definicao]
>
> A aplicação funciona **na sua tela, hoje**. Falta garantir que continue funcionando depois da próxima mudança, e pôr num endereço que a clínica possa abrir.

> [!analogia] A vistoria
>
> O engenheiro abre cada torneira, acende cada luz e puxa cada descarga, com uma **lista na mão**. Não é desconfiança. É que, depois da mudança, descobrir um vazamento atrás do armário sai muito mais caro.

## Passo 1: os testes

Como a API é um interceptador, o teste sobe a configuração **de verdade**, e nada precisa de dublê:

```ts app.spec.ts
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { appConfig } from './app.config';

async function abrir(endereco: string) {
  TestBed.configureTestingModule({ providers: appConfig.providers });
  const visita = await RouterTestingHarness.create();
  await visita.navigateByUrl(endereco);
  const tela = () => visita.routeNativeElement!;

  return {
    tela,
    texto: () => tela().textContent!,
    endereco: () => TestBed.inject(Router).url,
    escrever(rotulo: string, valor: string) {
      const campo = [...tela().querySelectorAll('label')]
        .find((l) => l.textContent!.includes(rotulo))!
        .querySelector('input')!;
      campo.value = valor;
      campo.dispatchEvent(new Event('input', { bubbles: true }));
    },
    clicar(nome: string) {
      [...tela().querySelectorAll<HTMLElement>('button, a')]
        .find((b) => (b.ariaLabel ?? b.getAttribute('aria-label') ?? b.textContent!).includes(nome))!
        .click();
    },
  };
}

describe('agenda', () => {
  it('mostra o dia e filtra pelo tutor', async () => {
    const { tela, texto, escrever } = await abrir('/');
    await vi.waitFor(() => expect(texto()).toContain('3 na agenda'));
    escrever('Filtrar', 'marina');
    await vi.waitFor(() => expect(texto()).toContain('2 na agenda'));
    expect(tela().querySelectorAll('li')).toHaveLength(2);
  });

  it('recusa o horário ocupado', async () => {
    const { texto, escrever, clicar, endereco } = await abrir('/marcar');
    escrever('Pet', 'Biscoito');
    escrever('Tutor', 'Lia');
    escrever('Hora', '09:00');
    clicar('Marcar');
    await vi.waitFor(() => expect(texto()).toContain('Este horário já foi.'));
    expect(endereco()).toBe('/marcar');
  });

  it('marca e volta para a agenda', async () => {
    const { texto, escrever, clicar, endereco } = await abrir('/marcar');
    escrever('Pet', 'Biscoito');
    escrever('Tutor', 'Lia');
    escrever('Hora', '11:00');
    clicar('Marcar');
    await vi.waitFor(() => expect(endereco()).toBe('/'));
    await vi.waitFor(() => expect(texto()).toContain('11:00 Biscoito, de Lia'));
  });
});
```

O **`vi.waitFor`** repete a conferência até ela dar certo, ou desiste depois de um segundo. É a espera certa aqui, porque a API de mentira demora 300 milissegundos.

```bash
ng test --no-watch
```

```text Saída
 Test Files  1 passed (1)
      Tests  3 passed (3)
```

## Passo 2: quebrar de propósito

Apague a linha `this.lista.reload()` do `marcar` e rode de novo. O terceiro teste **precisa** falhar. Um teste que passa com o código quebrado não protege nada. Depois, desfaça.

## Passo 3: a conferência automática

```yaml .github/workflows/conferir.yml
name: conferir
on: [push, pull_request]
jobs:
  conferir:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npx ng test
      - run: npx ng build
```

No servidor existe a variável `CI`, e por isso o `ng test` roda uma vez e termina. Cada linha que falha **para** o resto. Mais em [GitHub Actions](/conceitos/deploy-com-github-actions).

## Passo 4: no ar

Crie o arquivo que ensina a Netlify a devolver o `index.html` em `/marcar`:

```text public/_redirects
/*  /index.html  200
```

| Campo na hospedagem | Valor |
| --- | --- |
| Comando de build | `npx ng build` |
| Pasta publicada | `dist/clinica/browser` |

> [!sim] Confira no endereço final
>
> Abra `/marcar` direto, e aperte F5. Se aparecer o formulário, o [redirecionamento](/conceitos/deploy-do-angular) está certo.

## Passo 5: a API de verdade

Quando ela existir, apague o interceptador do `app.config.ts`:

```ts app.config.final.ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners(), provideRouter(routes)],
};
```

Nenhuma tela muda. Se a API morar em outro domínio, ponha o endereço num [ambiente](/conceitos/build-do-angular). Os testes continuam com a API de mentira.

## O que a trilha não pediu, e um sistema real pede

- [Login](/conceitos/autenticacao-no-angular), e o servidor conferindo **quem** desmarca.
- Aviso quando duas pessoas mexem na mesma consulta.
- Um lugar que receba os [erros](/conceitos/tratamento-de-erros-no-angular) de quem está usando.
- [Acessibilidade](/conceitos/acessibilidade-no-angular) conferida só com o teclado, do começo ao fim.

> [!atencao] Guarde este projeto
>
> Ele é pequeno e tem de tudo um pouco. Quando sair uma ideia nova no Angular, teste aqui primeiro.
