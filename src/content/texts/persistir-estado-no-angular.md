> [!definicao]
>
> Os signals vivem na **memória**: recarregou a página, sumiu tudo. Para o carrinho sobreviver, grave uma cópia no **`localStorage`**, um pequeno armário de textos que o navegador guarda por site.

> [!analogia] O marcador de página
>
> Você fecha o livro no meio do capítulo. Sem marcador, amanhã começa do zero. Com ele, abre **exatamente onde parou**. Só que alguém pode ter arrancado folhas nesse tempo, então vale conferir se a página ainda existe.

```animacao
marcador-de-pagina-angular
```

## Uma função que serve para todos

```ts lembrado.ts
import { DOCUMENT, WritableSignal, effect, inject, signal } from '@angular/core';

export function lembrado<T>(
  chave: string,
  inicial: T,
  confere: (cru: unknown) => cru is T,
): WritableSignal<T> {
  const janela = inject(DOCUMENT).defaultView;
  const valor = signal(ler());

  function ler(): T {
    try {
      const cru: unknown = JSON.parse(janela?.localStorage.getItem(chave) ?? 'null');
      return confere(cru) ? cru : inicial;
    } catch {
      return inicial;
    }
  }

  effect(() => {
    const texto = JSON.stringify(valor());
    try {
      janela?.localStorage.setItem(chave, texto);
    } catch {
      // Armário cheio ou bloqueado: a tela segue funcionando sem lembrar.
    }
  });

  return valor;
}
```

```ts preferencias.ts
import { Service } from '@angular/core';
import { lembrado } from './lembrado';

const ehTema = (v: unknown): v is 'claro' | 'escuro' => v === 'claro' || v === 'escuro';

@Service()
export class Preferencias {
  readonly tema = lembrado<'claro' | 'escuro'>('bicho-bom:tema', 'claro', ehTema);
}
```

Quem usa o `tema` nem percebe: é um signal comum. Mudou, gravou.

## Cada cuidado tem um motivo

| Trecho | Protege de |
| --- | --- |
| `confere(cru)` | Dado gravado por uma versão antiga, com outro formato |
| O `try` da leitura | Texto que não é JSON, e navegador que bloqueia o armário |
| O `try` da gravação | Armário cheio |
| `janela?.` | [Renderização no servidor](/conceitos/ssr-no-angular), onde não existe janela |
| O prefixo `bicho-bom:` | Outra parte do site usar a mesma chave |

> [!nao] Usar `localStorage` direto num projeto com SSR
>
> No servidor, `defaultView` do [DOCUMENT](/conceitos/tokens-de-injecao-no-angular) pode ser `null`, e o acesso solto quebra a página. O `?.` evita os dois.

> [!nao] `JSON.parse` com `as Carrinho`
>
> O `as` não confere nada. Publicou uma versão nova, e quem tinha o carrinho antigo abre uma tela quebrada, que só ela vê. Confira o formato.

## Duas abas abertas

O navegador avisa as **outras** abas quando o armário muda, com o evento `storage`:

```ts entre-abas.ts
import { DestroyRef, DOCUMENT, inject } from '@angular/core';

export function aoMudarEmOutraAba(chave: string, fazer: (texto: string | null) => void) {
  const janela = inject(DOCUMENT).defaultView;
  const ouvir = (e: StorageEvent) => {
    if (e.key === chave) fazer(e.newValue);
  };
  janela?.addEventListener('storage', ouvir);
  inject(DestroyRef).onDestroy(() => janela?.removeEventListener('storage', ouvir));
}
```

Assim, trocar o tema numa aba muda a outra.

## Qual armário

| Lugar | Dura | Tamanho | Bom para |
| --- | --- | --- | --- |
| `localStorage` | Até alguém apagar | Poucos megabytes | Tema, rascunho, carrinho |
| `sessionStorage` | Até fechar a aba | Poucos megabytes | Passo a passo em andamento |
| IndexedDB | Até alguém apagar | Bem maior | Listas grandes, uso sem internet |
| Servidor | Enquanto existir a conta | O que você decidir | Tudo que não pode se perder |

## O que não guardar

> [!nao] Senha, token de acesso, dado de saúde
>
> Qualquer script que rode na página lê o `localStorage`. Uma única falha de segurança entrega tudo. Veja [autenticação](/conceitos/autenticacao-no-angular).

> [!nao] O que o servidor já tem
>
> Uma lista copiada envelhece, e ninguém percebe. Busque de novo.

> [!atencao] No SignalStore
>
> O mesmo efeito cabe num bloco `withHooks`: leia no `onInit` e grave com um `effect`. Vire isso numa [feature](/conceitos/entidades-e-features-no-signal-store), e todo store ganha memória com uma linha.
