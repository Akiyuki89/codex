> [!definicao]
>
> **Estado** é tudo o que o aplicativo **precisa lembrar**: a aba aberta, o carrinho, quem entrou, a lista que veio do servidor. Gerenciar estado é decidir **onde** cada uma dessas coisas mora e **quem** pode mudá-la.

> [!analogia] Onde ficam as chaves
>
> A chave do carro fica no seu bolso. A da casa, num gancho perto da porta, porque **todos usam**. O documento importante, numa pasta. Pôr tudo no mesmo pote parece prático, até o dia em que ninguém acha nada.

```animacao
onde-ficam-as-chaves-angular
```

## Quatro casas para um dado

| O dado é… | Mora em | Exemplo |
| --- | --- | --- |
| De uma tela só | Um [signal](/conceitos/signals-no-angular) no componente | Menu aberto, texto digitado |
| De várias telas | Um [serviço](/conceitos/servicos-no-angular) | Carrinho, pessoa logada |
| Compartilhável por link | O [endereço](/conceitos/filtros-na-url-com-angular) | Filtro, página, aba |
| Do servidor | Um [httpResource](/conceitos/http-resource-no-angular) | Lista de consultas |

Comece pelo mais perto e **suba só quando precisar**. Um signal local que outra tela passou a usar vira um serviço em cinco minutos.

## O serviço com signals

Este é o desenho que cobre a maior parte dos projetos:

```ts fila.ts
import { Service, computed, signal } from '@angular/core';

export interface Espera {
  id: number;
  pet: string;
  urgente: boolean;
}

@Service()
export class Fila {
  private readonly _pets = signal<Espera[]>([]);

  readonly pets = this._pets.asReadonly();
  readonly urgentes = computed(() => this._pets().filter((p) => p.urgente).length);
  readonly proximo = computed(() => this._pets().find((p) => p.urgente) ?? this._pets()[0]);

  entrar(pet: Espera) {
    this._pets.update((fila) => [...fila, pet]);
  }

  chamar() {
    const vez = this.proximo();
    this._pets.update((fila) => fila.filter((p) => p !== vez));
    return vez;
  }
}
```

São três regras simples de seguir:

1. O estado que muda é **privado**.
2. O que se calcula é **`computed`**, e nunca guardado em dobro.
3. Mudar só por **métodos** com nome de ação: `entrar`, `chamar`.

Com isso, quando algo aparece errado, só há dois métodos para investigar.

> [!nao] Guardar o total num signal separado
>
> Alguém vai esquecer de atualizá-lo. Tudo o que se **calcula** a partir de outro dado deve ser `computed`.

## Dado do servidor é diferente

A lista de consultas que está na sua tela é uma **cópia**, tirada há alguns minutos. Outra pessoa pode ter mudado o original. As perguntas são outras: está velha? está carregando? falhou?

O `httpResource` responde a essas três. Copiar o resultado para um signal seu joga essas respostas fora.

> [!nao] Buscar no componente e copiar para o serviço
>
> Ficam duas cópias, e uma envelhece. Ponha o próprio `httpResource` **dentro do serviço**, e todos leem dele.

## Preciso de uma biblioteca?

| Sinal | Escolha |
| --- | --- |
| Poucos serviços, cada um claro | Serviço com signals |
| Vários serviços com a mesma receita de lista, carregando e erro | [SignalStore](/conceitos/signal-store) |
| Muitas pessoas, muitas telas reagindo ao mesmo acontecimento, histórico de mudanças | [NgRx Store](/conceitos/ngrx-store) |
| O problema é cache de servidor | [TanStack Query](/conceitos/tanstack-query), que tem versão para Angular |

> [!sim] Comece sem
>
> Adicionar depois é fácil, porque os componentes já falam com um serviço. O que muda é o que há **dentro** dele.

> [!nao] Escolher pelo tamanho do futuro
>
> “Vamos crescer” não é motivo. Uma biblioteca de estado cobra em arquivos e em gente nova para treinar.

> [!atencao] Quem morre com quem
>
> Um serviço de `@Service()` vive até a página fechar. Ao sair da conta, **limpe** o que é da pessoa. Senão, a próxima que entrar no mesmo computador vê o carrinho da anterior.
