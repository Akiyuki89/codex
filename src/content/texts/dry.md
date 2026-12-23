> [!definicao]
>
> **DRY** significa **Don’t Repeat Yourself**: não repita a mesma regra, lógica ou conhecimento em vários pontos do sistema.

---

> [!atencao]
>
> Ele **não é um Design Pattern**, mas um **princípio de desenvolvimento** que influencia como você aplica patterns e organiza a arquitetura.

Humanos adoram copiar e colar código até a primeira alteração virar uma caça ao tesouro.

## Exemplo ruim

> [!nao] A mesma regra em dois lugares
>
> ```ts
> const finalPrice = price - price * 0.1;
>
> // Em outro serviço
> const total = product.price - product.price * 0.1;
> ```

A regra de desconto de 10% está duplicada. Quando mudar para 15%, alguém inevitavelmente esquecerá um dos lugares.

## Aplicando DRY

> [!sim] A regra em um lugar só
>
> ```ts
> export class DiscountCalculator {
>   private readonly percentage = 0.1;
>
>   calculate(price: number): number {
>     return price - price * this.percentage;
>   }
> }
> ```
>
> ```ts
> const finalPrice = discountCalculator.calculate(price);
>
> // Em outro serviço
> const total = discountCalculator.calculate(product.price);
> ```

Agora existe **uma única fonte da verdade** para a regra de desconto:

```ramos
DiscountCalculator
finalPrice
total
```

## DRY no NestJS

Você pode centralizar comportamentos repetidos usando:

- **Services** para regras de negócio compartilhadas.
- **Guards** para autorização e autenticação.
- **Interceptors** para logs, cache e transformação de resposta.
- **Pipes** para validação e transformação.
- **Decorators** para metadados reutilizáveis.
- **Modules** para encapsular funcionalidades.
- **Factories** para criação de objetos complexos.

> [!sim] Exemplo com um guard:
>
> ```ts
> @Injectable()
> export class RolesGuard implements CanActivate {
>   canActivate(context: ExecutionContext): boolean {
>     const request = context.switchToHttp().getRequest();
>
>     return request.user?.role === 'admin';
>   }
> }
> ```

> [!nao] Em vez de repetir isso em cada controller:
>
> ```ts
> if (request.user.role !== 'admin') {
>   throw new ForbiddenException();
> }
> ```

## Relação com Design Patterns

Alguns patterns ajudam a aplicar DRY:

- **[Strategy](/conceitos/strategy):** centraliza variações de um mesmo comportamento.
- **[Factory](/conceitos/factory-method):** centraliza a criação de objetos.
- **[Decorator](/conceitos/decorator):** adiciona comportamentos sem duplicar classes.
- **[Template Method](/conceitos/template-method):** mantém um fluxo comum e permite pequenas variações.
- **[Adapter](/conceitos/adapter):** evita espalhar conversões de interfaces pelo código.
- **[Facade](/conceitos/facade):** concentra integrações complexas atrás de uma interface simples.

## Cuidado: DRY não significa eliminar qualquer repetição

Duas partes parecidas do código não necessariamente representam a mesma regra.

> [!nao] Criar uma abstração cedo demais pode gerar um serviço genérico, cheio de parâmetros e condicionais:
>
> ```ts
> execute(type, mode, context, options, flags);
> ```
>
> Isso não é uma boa aplicação de DRY. É apenas duplicação escondida dentro de uma abstração ruim.

A regra prática é:

> [!sim] Duplique código temporariamente
>
> quando ainda não estiver claro se ele representa o mesmo conhecimento.

> [!sim] Abstraia
>
> quando a repetição for real e mudar pelos mesmos motivos.

---

> [!definicao]
>
> Portanto, DRY não é simplesmente **“não repetir linhas”**. É **não espalhar a mesma decisão ou regra de negócio pelo sistema**.
