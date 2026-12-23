> [!definicao]
>
> **YAGNI** significa **You Aren’t Gonna Need It**: você provavelmente não vai precisar disso.

---

> [!atencao]
>
> Não é um Design Pattern, mas um **princípio de desenvolvimento** que combate funcionalidades, abstrações e estruturas criadas para um futuro hipotético.

O clássico “vamos deixar preparado” costuma significar “vamos pagar manutenção agora por um problema que talvez nunca exista”.

## Exemplo ruim

Imagine que seu sistema possui apenas pagamento via Pix:

> [!nao] Três estratégias, um só pagamento real
>
> ```ts
> interface PaymentStrategy {
>   pay(amount: number): Promise<void>;
> }
>
> class PixPaymentStrategy implements PaymentStrategy {
>   async pay(amount: number): Promise<void> {
>     console.log(`Pagamento Pix: ${amount}`);
>   }
> }
>
> class CreditCardPaymentStrategy implements PaymentStrategy {
>   async pay(amount: number): Promise<void> {
>     throw new Error('Ainda não implementado');
>   }
> }
>
> class CryptoPaymentStrategy implements PaymentStrategy {
>   async pay(amount: number): Promise<void> {
>     throw new Error('Ainda não implementado');
>   }
> }
> ```

```ramos
PaymentStrategy
Pix: em uso
Cartão: não implementado
Cripto: não implementado
```

Foram criadas estratégias para cartão e criptomoeda sem existir requisito real. Isso adiciona interfaces, arquivos, testes e decisões inúteis.

## Aplicando YAGNI

> [!sim] Só o pagamento que existe
>
> ```ts
> @Injectable()
> export class PixPaymentService {
>   async pay(amount: number): Promise<void> {
>     console.log(`Pagamento Pix: ${amount}`);
>   }
> }
> ```

Quando cartão realmente entrar no escopo, você refatora para [Strategy](/conceitos/strategy). Antes disso, é só arquitetura fazendo cosplay de planejamento.

## YAGNI no NestJS

> [!nao] Aplicar YAGNI significa evitar:
>
> - criar microsserviços antes de existir necessidade de escala ou isolamento;
> - adicionar Kafka porque “um dia pode ter muitos eventos”;
> - criar interfaces para classes com uma única implementação;
> - implementar cache antes de identificar gargalos;
> - adicionar multi-tenancy sem requisito de múltiplos clientes;
> - construir feature flags para funcionalidades que ainda nem existem;
> - criar módulos genéricos para casos que só aconteceram uma vez.

## Relação com Design Patterns

YAGNI não diz para nunca usar patterns. Ele diz:

> [!atencao]
>
> Não implemente um pattern antes de existir um problema que justifique sua existência.

Por exemplo, use:

- **[Strategy](/conceitos/strategy)** quando houver mais de um comportamento real.
- **[Factory](/conceitos/factory-method)** quando existir variação real na criação.
- **[Observer](/conceitos/observer)** quando houver múltiplos interessados em eventos.
- **[Adapter](/conceitos/adapter)** quando uma integração incompatível realmente surgir.

> [!nao]
>
> Não crie abstrações apenas porque talvez possam ser úteis depois.

## YAGNI não significa ignorar o futuro

Esse é o erro comum. YAGNI não defende código descartável nem arquitetura irresponsável.

> [!sim] Você ainda deve:
>
> - manter baixo acoplamento;
> - separar responsabilidades;
> - escrever testes;
> - usar nomes claros;
> - evitar decisões difíceis de reverter;
> - preparar pontos naturais de evolução.

A diferença é que você **permite evolução**, mas não implementa antecipadamente tudo que poderia existir.

## Diferença entre YAGNI, KISS e DRY

- **YAGNI:** não construa o que ainda não é necessário.
- **[KISS](/conceitos/kiss):** implemente o necessário da forma mais simples possível.
- **[DRY](/conceitos/dry):** não espalhe a mesma regra em vários lugares.

Uma sequência saudável seria:

1. Implementar apenas o requisito atual com **YAGNI**.
2. Resolver da forma mais simples com **KISS**.
3. Remover duplicações reais com **DRY**.

---

> [!definicao]
>
> Em resumo: **YAGNI evita gastar tempo, código e manutenção com problemas imaginários. Construa para o que existe, deixando o sistema capaz de evoluir quando a necessidade for real.**
