## O que são microservices?

> [!definicao]
>
> Na arquitetura de **microservices**, o sistema é dividido em serviços pequenos, cada um dono de uma parte do negócio, com **banco e deploy próprios**.

O Node combina com esse modelo: os processos são leves, sobem rápido e passam a maior parte do tempo esperando a rede, que é o que o event loop faz melhor.

## Como os serviços conversam

### Síncrona

HTTP ou gRPC. Quem chama **espera** a resposta. Simples de entender, mas, se um serviço cai, quem depende dele sente.

### Assíncrona

Filas e eventos. Quem envia **não espera**. O sistema aguenta melhor as falhas, mas o resultado não é imediato.

---

Use a síncrona quando você precisa da resposta para continuar. Nos outros casos, prefira a assíncrona.

## Uma chamada que não derruba o sistema

A rede falha. Toda chamada entre serviços precisa, no mínimo, de um **limite de tempo**:

```js
export async function buscarEstoque(produtoId) {
  const url = new URL(`/estoque/${produtoId}`, process.env.ESTOQUE_URL);

  const resposta = await fetch(url, {
    signal: AbortSignal.timeout(2000), // desiste depois de 2 s
  });

  // O fetch não lança erro em 404 ou 500: confira sempre
  if (!resposta.ok) throw new Error(`Estoque respondeu ${resposta.status}`);
  return resposta.json();
}
```

Além do timeout, há três proteções comuns:

- **Retry com espera crescente:** tenta de novo, com intervalos maiores. Só em operações que podem se repetir sem efeito duplicado.
- **Circuit breaker:** depois de várias falhas, para de chamar por um tempo e deixa o outro serviço se recuperar.
- **Fallback:** uma resposta alternativa, como o último valor em cache.

## As peças em volta

- **API Gateway:** a porta de entrada. Cuida de rotas, autenticação e limites.
- **Rastreamento distribuído:** segue uma requisição por todos os serviços. Sem ele, investigar um erro é adivinhação.
- **Health checks:** informam ao orquestrador se o serviço está pronto.
- **Contratos:** testes que avisam quando uma mudança quebra quem consome a API.

## O preço

Você troca um problema por outro. A complexidade sai do código e vai para a rede. Uma transação que era um `COMMIT` passa a envolver vários bancos, e os dados ficam consistentes **com o tempo**, não na hora.

> [!nao] Não comece por aqui
>
> Se a equipe é pequena e o negócio ainda está sendo descoberto, faça um **monólito modular**. Dividir em serviços depois é mais fácil do que juntar serviços divididos no lugar errado.

> [!sim] Quando dividir
>
> Equipes diferentes esperam umas pelas outras para publicar, ou uma parte do sistema precisa escalar de forma muito diferente do resto.

## Aprofunde

Veja a [Introdução à Arquitetura de Microsserviços](/conceitos/monolito-e-microsservicos), a [Estrutura base](/conceitos/estrutura-base-dos-microsservicos) e os [Conceitos](/conceitos/conceitos-dos-microsservicos).
