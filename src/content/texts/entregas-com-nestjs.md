> [!definicao]
>
> Um **monólito modular** é um programa só, com um banco só, dividido por dentro em módulos que se respeitam. Você ganha a organização de vários serviços sem o custo de manter vários servidores.

> [!analogia] O telefone da dona Cida
>
> Dona Cida recebe pedidos de marmita pelo telefone. Ela confirma o pagamento, avisa a cozinha e chama um motoboy. Se não há motoboy, ela **volta atrás**: manda parar a marmita e devolve o dinheiro. Tudo passa por ela, mas cada um faz a sua parte. Este projeto é a dona Cida atendendo três mil telefonemas ao mesmo tempo.

```animacao
telefone-da-dona-cida-nestjs
```

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Falha no meio | Cobrou, e o servidor caiu antes de avisar a cozinha | Correio interno gravado no banco |
| Resposta atrasada | O cliente cancela, e a aprovação do cartão chega depois | Roteiro que sabe desfazer cada passo |
| Corrida | Dois pedidos chamam a mesma entregadora | Escolher e ocupar em um comando só |
| Módulos misturados | A cozinha lê a tabela de pagamentos, e ninguém mais consegue mudar nada | Contratos e um teste que vigia as fronteiras |
| Tela lenta | “Meus pedidos” junta dados de quatro módulos a cada visita | Uma tela pronta, atualizada a cada mudança |

## A viagem de um pedido

**Quando tudo dá certo**

```fluxo
O cliente pede: PUT /pedidos/:id
Pedidos grava e manda pagamentos cobrar
Pagamentos responde: aprovado
Pedidos manda a cozinha preparar
Cozinha responde: aceito
Pedidos chama um entregador
Entregadores responde: Bia está a caminho
```

Quando algo dá errado, a viagem **volta**. Sem entregador? A cozinha para, e o dinheiro é devolvido. Essa viagem com volta tem nome: [saga](/conceitos/sagas).

## As pastas

```arvore
entregas/
├── package.json
├── tsconfig.json
├── src/
│   ├── comum/  # banco e correio
│   ├── pedidos/
│   │   ├── contrato.ts  # o que os outros podem ver
│   │   ├── dominio/
│   │   │   └── pedido.ts  # o roteiro da viagem
│   │   ├── aplicacao/  # comandos, consultas e saga
│   │   ├── infra/  # SQLite
│   │   ├── pedidos.controller.ts
│   │   └── pedidos.module.ts
│   ├── pagamentos/
│   ├── cozinha/
│   ├── entregadores/
│   ├── app.module.ts  # junta os módulos
│   └── main.ts
├── testes/
├── ferramentas/  # um bairro de exemplo
└── carga/  # mede antes e depois
```

```json package.json
{
  "name": "entregas",
  "private": true,
  "type": "module",
  "engines": { "node": ">=24" },
  "scripts": {
    "build": "tsc",
    "start": "node dist/src/main.js",
    "exemplo": "tsc && node dist/ferramentas/exemplo.js",
    "test": "tsc && node --test dist/testes/",
    "carga": "tsc && node dist/carga/carga.js"
  },
  "dependencies": {
    "@nestjs/common": "^12.7.6",
    "@nestjs/core": "^12.7.6",
    "@nestjs/cqrs": "^12.2.0",
    "@nestjs/platform-express": "^12.7.6",
    "reflect-metadata": "^0.2.2",
    "rxjs": "^7.8.2",
    "zod": "^4.6.7"
  },
  "devDependencies": {
    "@types/node": "^26.6.12",
    "typescript": "^7.1.2"
  }
}
```

O Nest usa *decorators*, e eles precisam ser compilados. Por isso há um `tsconfig.json` e um `tsc` antes de rodar:

```json tsconfig.json
{
  "compilerOptions": {
    "target": "es2024",
    "lib": ["esnext"],
    "module": "nodenext",
    "strict": true,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "skipLibCheck": true,
    "types": ["node"],
    "rootDir": ".",
    "outDir": "dist"
  },
  "include": ["src", "testes", "carga", "ferramentas"]
}
```

As duas opções com `Decorator` permitem ao Nest descobrir, pelo tipo do construtor, qual peça entregar a cada classe. O projeto usa **módulos ESM**, e por isso os `import` terminam em `.js`, mesmo escritos em TypeScript.

O banco é o SQLite do próprio Node.js. Com o projeto completo, um comando liga um bairro de exemplo, com uma cantina, duas entregadoras e uma maquininha que falha às vezes:

```bash
npm install
npm run exemplo
```

## Aonde queremos chegar

Comparamos com uma versão em que a rota faz tudo enquanto o cliente espera. A maquininha de cartão demora 80 ms, e cem pessoas pedem ao mesmo tempo:

| Situação | Tudo na rota | Com o correio |
| --- | --- | --- |
| Tempo de resposta do meio da fila | 270 a 330 ms | 14 a 37 ms |
| Pedidos prontos por segundo | 270 a 350 | 610 a 1.100 |
| Erros em 500 pedidos com a maquininha caindo 5% das vezes | 24 a 26 | 0 |
| Um pedido sozinho, do começo ao fim | 85 a 89 ms | 88 a 105 ms |

A última linha é honesta: para **um** pedido, não ficou mais rápido. O [artigo de desempenho](/conceitos/entregas-com-nestjs-desempenho) explica por quê.

> [!nao] Começar com quatro serviços separados
>
> Quatro servidores, quatro bancos e uma rede no meio, antes de saber onde ficam as fronteiras. Se você errar a divisão, mover código entre serviços dói muito. Entre pastas, é uma tarde.

> [!atencao] Quando separar de verdade
>
> Quando um módulo precisar crescer sozinho, ou quando um time inteiro cuidar só dele. Como eles já conversam por mensagens, o que muda é o carteiro, e não a regra.
