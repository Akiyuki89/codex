> [!definicao]
>
> Um **serviço** é uma classe com o que **várias telas** precisam: dados compartilhados, regras do negócio, conversa com o servidor. Existe **um exemplar só** para o aplicativo inteiro, e cada componente pede acesso a ele.

> [!analogia] A caixa d'água do prédio
>
> Cada apartamento tem suas torneiras, mas a caixa d'água é **uma só**, lá em cima. Ninguém constrói uma caixa por cômodo. Abriu a torneira do quarto, a água vem do mesmo lugar que a da cozinha. O serviço é a caixa; os componentes são as torneiras.

```animacao
caixa-dagua-do-predio-angular
```

## Criar

```bash
ng generate service carrinho
```

O arquivo sai como `carrinho.ts`, com a classe `Carrinho`, sem a palavra “service” no nome.

```ts carrinho.ts
import { Service, computed, signal } from '@angular/core';

export interface Item {
  nome: string;
  preco: number;
}

@Service()
export class Carrinho {
  private readonly _itens = signal<Item[]>([]);

  readonly itens = this._itens.asReadonly();
  readonly total = computed(() => this._itens().reduce((soma, i) => soma + i.preco, 0));

  adicionar(item: Item) {
    this._itens.update((atual) => [...atual, item]);
  }
}
```

O signal que pode mudar é **privado**. Para fora vai só a versão de leitura, com `asReadonly()`. Assim, quem quer mudar passa pelo método, e existe **um único lugar** para procurar quando algo sai errado.

## Usar em dois componentes

```ts vitrine.ts
import { Component, inject } from '@angular/core';
import { Carrinho } from './carrinho';

@Component({
  selector: 'app-vitrine',
  template: `<button (click)="comprar()">Comprar ração</button>`,
})
export class Vitrine {
  private readonly carrinho = inject(Carrinho);

  protected comprar() {
    this.carrinho.adicionar({ nome: 'Ração', preco: 80 });
  }
}
```

```ts topo.ts
import { Component, inject } from '@angular/core';
import { Carrinho } from './carrinho';

@Component({
  selector: 'app-topo',
  template: `<p>{{ carrinho.itens().length }} itens, R$ {{ carrinho.total() }}</p>`,
})
export class Topo {
  protected readonly carrinho = inject(Carrinho);
}
```

Os dois não se conhecem. Um clique na vitrine muda o topo, porque ambos leem a mesma caixa.

> [!nao] `new Carrinho()`
>
> Funciona, e cria uma caixa **separada**, que ninguém mais enxerga. O total do topo ficaria em zero. Sempre peça com `inject`.

## O que vai num serviço

> [!sim] Dados de mais de uma tela
>
> Carrinho, pessoa logada, preferências.

> [!sim] Conversa com o servidor
>
> Um serviço por assunto: pets, consultas, pagamentos.

> [!nao] O que é só daquela tela
>
> Uma aba aberta ou um texto digitado fica no [componente](/conceitos/signals-no-angular).

> [!nao] Uma função pura
>
> `calcularIdade(data)` não guarda nada. Uma função exportada basta.

## @Service e @Injectable

O **`@Service()`** chegou na versão 22. Ele é o atalho de `@Injectable({ providedIn: 'root' })`, que você verá em quase todo código existente.

| | `@Service()` | `@Injectable()` |
| --- | --- | --- |
| Exemplar único sem configurar | Sim | Só com `providedIn: 'root'` |
| `inject()` | Sim | Sim |
| Pedir pelo construtor | Não | Sim |
| Trocar por `useClass`, `useValue` e parentes | Na lista de `providers` | Também dentro do decorador |

Os dois podem conviver no mesmo projeto. Para trocar em massa, existe `ng generate @angular/core:service`.

## Quando ele nasce e morre

O serviço nasce no **primeiro pedido**, e não quando o aplicativo abre. Se nenhuma parte do código o usa, ele nem entra no pacote final. E vive até a página fechar: ao recarregar, os dados somem, e para guardá-los existe o [localStorage](/conceitos/persistir-estado-no-angular).

> [!atencao] Serviço também pede serviço
>
> `inject` funciona dentro deles. Um `Pagamento` pode pedir o `Carrinho`. Só evite a roda: se o carrinho também pedir o pagamento, o Angular acusa **dependência circular**, o erro `NG0200`.
