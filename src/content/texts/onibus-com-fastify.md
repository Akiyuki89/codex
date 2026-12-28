> [!definicao]
>
> Um **coletor de telemetria** recebe medidas de muitos aparelhos, sem parar. Aqui, cada ônibus manda onde está e a que velocidade anda. O servidor confere, guarda e mostra a quem espera no ponto.

> [!analogia] A família na estrada
>
> Cinco carros da família viajam juntos, e cada um manda a localização no grupo. A avó, em casa, quer saber **onde eles estão agora**. O tio curioso quer ver **por onde passaram**. E sempre há um primo que passa num túnel, some e depois manda vinte mensagens de uma vez. Troque cinco carros por cinco mil ônibus, e nasce este projeto.

```animacao
familia-na-estrada-fastify
```

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Volume | Cada pedido grava no disco, e a fila cresce | Gravação em levas, numa *thread* só para isso |
| Dado torto | O GPS diz que o ônibus está no meio do oceano | Schema compilado na porta e regra no domínio |
| Disco lento | As posições se acumulam na memória até o servidor cair | Sala de espera com limite, e recusa educada quando lota |
| Consulta enorme | Um dia de um ônibus são 86 mil pontos | Resposta em páginas, conforme a rede aguenta |
| Plateia lenta | Um celular em conexão ruim enche a memória do servidor | Um quadro por segundo, e uma foto para quem se atrasou |

## A decisão que muda tudo

Numa [API que recebe pagamentos](/conceitos/idempotencia-no-express), perder um registro é inaceitável. Aqui, **não**. O ônibus manda outra posição daqui a pouco.

Por isso o servidor responde assim que a posição entra na memória, **antes** de ela chegar ao disco. Ficamos muito mais rápidos. O preço é claro: se a máquina desligar de repente, o último décimo de segundo se perde. Num desligamento normal, nada se perde.

O status `202` avisa isso ao aparelho: “aceitei, vou guardar”.

## O caminho de uma posição

**Do ônibus ao celular**

```fluxo
O ônibus envia: POST /posicoes
O Fastify confere a chave e o formato
O domínio descarta teleporte e relógio errado
A posição entra na sala de espera, e o ônibus recebe 202
Uma vez por segundo, quem acompanha a linha recebe as mudanças
A cada décimo de segundo, uma leva vai para o disco
```

## As pastas

```arvore
rastreador/
├── package.json
├── Dockerfile
├── src/
│   ├── dominio/
│   │   ├── posicao.ts  # distância, salto e hora impossíveis
│   │   └── frota.ts  # onde cada ônibus está
│   ├── aplicacao/
│   │   ├── portas.ts
│   │   └── coletor.ts  # recebe, junta e recusa
│   ├── infra/
│   │   ├── gravador.worker.ts  # a thread do disco
│   │   ├── historico.ts
│   │   └── ao-vivo.ts
│   ├── http/
│   │   ├── schemas.ts
│   │   ├── coleta.ts  # plugin dos ônibus
│   │   ├── consulta.ts  # plugin dos passageiros
│   │   └── app.ts
│   ├── montar.ts  # encaixa as peças
│   └── main.ts  # liga
├── testes/
└── carga/  # mede antes e depois
```

São três pacotes: o **Fastify**, o **TypeBox**, que descreve o formato dos dados, e a ponte entre os dois. O banco é o SQLite do próprio Node.js, e os arquivos TypeScript rodam direto.

```json package.json
{
  "name": "rastreador",
  "private": true,
  "type": "module",
  "engines": { "node": ">=24" },
  "scripts": {
    "start": "node src/main.ts",
    "test": "node --test 'testes/*.test.ts'",
    "carga": "node carga/carga.ts",
    "tipos": "tsc"
  },
  "dependencies": {
    "@fastify/type-provider-typebox": "^6.3.1",
    "fastify": "^5.12.10",
    "typebox": "^1.4.13"
  },
  "devDependencies": {
    "@types/node": "^26.6.12",
    "typescript": "^7.1.2"
  }
}
```

```bash
npm install
```

## Aonde queremos chegar

Duas versões com as **mesmas rotas e regras**, medidas na mesma máquina:

| Situação | Ingênua | Rápida |
| --- | --- | --- |
| Posições aceitas por segundo | 4.500 a 10.000 | 26.000 a 35.000 |
| Mapas de uma linha por segundo | 460 a 750 | 7.900 a 12.300 |
| Processador gasto com 300 pessoas olhando | perto de 75% de um núcleo | perto de 8% |
| Disco por milhão de posições | 100 MB | 28 MB |

Os números mudam de máquina para máquina. No [artigo de desempenho](/conceitos/onibus-com-fastify-desempenho) você roda a medição na sua.

> [!nao] Começar pelo banco mais famoso para séries temporais
>
> Primeiro descubra quanto você precisa. Cinco mil ônibus mandando a cada dez segundos são **500** posições por segundo. Um arquivo SQLite dá conta com sobra, e você ganha tempo para o que importa.

> [!atencao] Privacidade
>
> A posição de um ônibus é, também, a posição de um motorista. Quem guarda isso precisa de um motivo, de um prazo para apagar e de controle sobre quem consulta. O mapa daqui é público, mas a história de um veículo, em produção, não deveria ser.
