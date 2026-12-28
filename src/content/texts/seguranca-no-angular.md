> [!definicao]
>
> O ataque mais comum num site é o **XSS**: alguém escreve um **código** num campo de texto, e o site o executa no navegador de outra pessoa. O Angular desconfia de **todo valor** que vai para a tela, e o limpa por padrão.

> [!analogia] O detector de metais
>
> No aeroporto, ninguém pergunta se você parece perigoso. **Todo mundo** passa pelo detector. A tesoura fica na bandeja, e a mala segue. Quem libera um passageiro por fora, porque “é conhecido”, assume a culpa.

```animacao
detector-de-metais-angular
```

## A limpeza acontecendo

Um tutor escreve isto no campo de observações:

```ts observacao.ts
import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-observacao',
  template: `
    <p class="texto">{{ recado() }}</p>
    <p class="html" [innerHTML]="recado()"></p>
    <a [href]="site()">Site do tutor</a>
  `,
})
export class Observacao {
  protected readonly recado = signal('Gosta de <b>sachê</b><img src=x onerror="alert(1)">');
  protected readonly site = signal('javascript:alert(1)');
}
```

O que chegou à tela:

| Onde | Resultado |
| --- | --- |
| `{{ recado() }}` | O texto cru, com os sinais `<` e `>` à vista |
| `[innerHTML]` | `Gosta de <b>sachê</b><img src="x">`: o `onerror` sumiu |
| `[href]` | `unsafe:javascript:alert(1)`, que não faz nada |

Você não escreveu uma linha para isso.

## Os três jeitos de estragar

> [!nao] `bypassSecurityTrustHtml(recado)`
>
> O nome já avisa: “passar por fora da segurança”. Com texto de outra pessoa, você **reabre** a porta do XSS. Só serve para conteúdo que você mesmo escreveu.

> [!nao] `elemento.nativeElement.innerHTML = recado`
>
> Mexer no HTML à mão não passa pelo detector. Use o template.

> [!nao] Montar um template juntando texto do usuário
>
> O template é **código**. Nunca faça isso.

Um uso justo é um vídeo num `<iframe>`, em que só o **código** do vídeo vem de fora:

```ts video.ts
import { Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

@Component({
  selector: 'app-video',
  template: `<iframe [src]="endereco()" title="Vídeo da clínica"></iframe>`,
})
export class Video {
  readonly codigo = input.required<string>();
  private readonly limpeza = inject(DomSanitizer);

  protected readonly endereco = computed(() => {
    const seguro = encodeURIComponent(this.codigo());
    return this.limpeza.bypassSecurityTrustResourceUrl(`https://www.youtube.com/embed/${seguro}`);
  });
}
```

O domínio é **fixo**, e o pedaço de fora passa pelo `encodeURIComponent`.

## O que nenhum framework protege

> [!nao] Chave secreta no `environment.ts`
>
> O arquivo vai para o navegador. Qualquer pessoa abre e lê. Segredo mora no **servidor**.

> [!nao] Esconder o botão de excluir
>
> Quem quiser chama a API direto. A tela esconde por educação; quem **barra** é o servidor.

> [!nao] Validar só no formulário
>
> O pedido pode vir sem formulário nenhum. Valide de novo do outro lado.

## A segunda tranca

A **CSP** é um cabeçalho em que o servidor diz de onde o navegador pode carregar código. Se um XSS passar, ele não roda. O mínimo para o Angular:

```text Content-Security-Policy
default-src 'self'; style-src 'self' 'nonce-VALOR'; script-src 'self' 'nonce-VALOR';
```

O `VALOR` é sorteado a cada resposta e repetido no HTML, em `<app-root ngCspNonce="VALOR">`. Numa hospedagem de arquivos, que não sorteia nada, há a opção `"autoCsp": true`, em `security`, no `angular.json`: o build calcula a assinatura de cada script.

O **Trusted Types** vai um passo além, e proíbe até o seu código de escrever HTML cru. O Angular é compatível, com a política `angular`.

## Pedido forjado

Com sessão em [cookie](/conceitos/cookies-sessions-e-csrf), outro site pode tentar enviar pedidos em seu nome. O `HttpClient` ajuda: se o servidor mandar um cookie `XSRF-TOKEN`, ele devolve o valor no cabeçalho `X-XSRF-TOKEN`, nos pedidos que alteram dados. O servidor precisa **conferir**.

> [!atencao] Mantenha em dia
>
> As falhas são publicadas junto com o conserto. Rode `npm audit` na integração, e fique numa [versão com suporte](/conceitos/ng-update).
