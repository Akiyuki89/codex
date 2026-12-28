> [!definicao]
>
> Uma **API de pagamentos** fica entre a loja e a operadora do cartão. A loja pede a cobrança, a operadora cobra, e a API garante que cada pedido vire **uma** cobrança, com o dinheiro anotado no lugar certo.

> [!analogia] O tesoureiro da vaquinha
>
> A turma juntou dinheiro para o churrasco, e uma pessoa ficou de tesoureira. Ela precisa notar quando alguém manda o **mesmo Pix duas vezes**, desconfiar de comprovante falso, anotar tudo e, no fim, bater a lista com o **extrato do banco**. Este projeto é essa pessoa, com milhares de vaquinhas ao mesmo tempo.

```animacao
tesoureiro-da-vaquinha-express
```

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Pedido repetido | A rede cai, a loja insiste, e o cliente paga duas vezes | Uma chave por pedido, gravada junto com a cobrança |
| Queda no meio | O servidor morre depois de aceitar e antes de cobrar | Uma caixa de saída no próprio banco de dados |
| Aviso falso | Alguém inventa que a cobrança foi paga | Assinatura com hora, conferida nos bytes que chegaram |
| Conta que não fecha | Um centavo some no arredondamento | Livro de partidas dobradas, em que tudo soma zero |
| Aviso perdido | A operadora cobrou, e o aviso nunca chegou | Conciliação com o extrato |

## O caminho de uma cobrança

**Do pedido ao aviso**

```fluxo
A loja pede: POST /cobrancas
A API grava a cobrança, a chave e um recado para a operadora
A loja recebe 202: anotado, o resultado vem depois
O entregador leva o recado à operadora
A operadora cobra e avisa: POST /webhooks/operadora
A API anota o dinheiro no livro e deixa um recado para a loja
O entregador avisa a loja
```

A palavra **recado** aparece duas vezes, e ela é o coração do projeto. O servidor nunca fala com outra empresa enquanto alguém espera a resposta. Ele anota o que precisa ser dito, e o entregador diz.

O status `202` quer dizer isso: “aceitei, ainda não terminei”.

## As pastas

```arvore
cobrancas/
├── package.json
├── Dockerfile
├── src/
│   ├── dominio/
│   │   ├── cobranca.ts  # o que uma cobrança pode virar
│   │   ├── livro.ts  # partidas dobradas
│   │   └── conciliacao.ts  # comparar duas listas
│   ├── aplicacao/
│   │   ├── portas.ts
│   │   ├── cobrancas.ts  # cobrar e concluir
│   │   ├── entregador.ts  # esvazia a caixa de saída
│   │   └── conciliar.ts
│   ├── infra/  # SQLite, HTTP para fora, assinaturas
│   ├── http/
│   │   └── app.ts  # o Express mora só aqui
│   ├── montar.ts  # encaixa as peças
│   ├── config.ts
│   ├── main.ts  # liga o servidor
│   ├── cadastrar.ts  # cria uma loja
│   └── conciliar.ts  # roda uma vez por dia
├── ferramentas/  # uma operadora de mentira
├── testes/
└── carga/  # mede antes e depois
```

Duas bibliotecas bastam: o **Express**, para as rotas, e o **Zod**, para conferir o que chega. O banco é o SQLite que já vem no Node.js 26, e os arquivos TypeScript rodam direto, sem compilar.

```json package.json
{
  "name": "cobrancas",
  "private": true,
  "type": "module",
  "engines": { "node": ">=26" },
  "scripts": {
    "start": "node src/main.ts",
    "cadastrar": "node src/cadastrar.ts",
    "conciliar": "node src/conciliar.ts",
    "test": "node --test 'testes/*.test.ts'",
    "carga": "node carga/carga.ts",
    "tipos": "tsc"
  },
  "dependencies": {
    "express": "^5.3.0",
    "zod": "^4.6.7"
  },
  "devDependencies": {
    "@types/express": "^5.0.6",
    "@types/node": "^26.6.12",
    "typescript": "^7.1.2"
  }
}
```

```bash
npm install
```

## Aonde queremos chegar

São duas versões com as **mesmas regras**. A “ingênua” usa a primeira ideia que vem à cabeça. A “rápida” é a deste projeto:

| Situação | Ingênua | Rápida |
| --- | --- | --- |
| Cobranças aceitas por segundo | 1.300 a 2.300 | 15.500 a 17.700 |
| Avisos entregues por segundo | 43 | 5.400 a 6.500 |
| Consultar o saldo de uma loja | 10 ms | 0,01 ms |
| Memória extra para conferir 200 mil cobranças | cerca de 110 MB | cerca de 18 MB |

Os números mudam de máquina para máquina. No [artigo de desempenho](/conceitos/cobrancas-com-express-desempenho) você roda a medição na sua e vê também o que **não** melhorou.

> [!nao] Cobrar dentro da rota
>
> A ideia mais comum é chamar a operadora no meio do `POST` e responder com o resultado. Se o servidor cair entre a cobrança e a gravação, o dinheiro saiu, e ninguém sabe. Aqui, a gravação vem **antes** de qualquer conversa.

> [!atencao] É um projeto de estudo
>
> Cobrar cartão de verdade exige contrato com uma operadora e regras de segurança do setor, como o PCI DSS. Este sistema nunca vê o número do cartão, e uma operadora de mentira faz o outro lado.
