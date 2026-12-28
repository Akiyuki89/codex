> [!definicao]
>
> Uma **bilheteria on-line** com lugares marcados. A pessoa abre o mapa do teatro, reserva um assento por cinco minutos, paga e recebe um ingresso que não dá para falsificar.

> [!analogia] Portão aberto às dez em ponto
>
> Às 9h59 há uma multidão na calçada. Às 10h o portão abre e **todos correm** para a mesma cadeira da primeira fila. A bilheteria boa mantém a calma: atende rápido, entrega cada cadeira a **uma** pessoa e diz logo “essa já foi” para as outras.

```animacao
portao-das-dez-node
```

## Os quatro perigos

Vender ingresso parece um cadastro comum. O que complica é acontecer tudo junto:

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Disputa | Duas pessoas compram a mesma cadeira | Ler, conferir e gravar sem ninguém no meio |
| Pagamento que falha | O cliente é cobrado duas vezes | Uma chave por reserva e novas tentativas com pausa |
| Mapa pesado | Todos recarregam 5.000 cadeiras sem parar | Mapa pronto na memória e avisos ao vivo |
| Conta demorada | Assinar um ingresso trava o servidor | Outra *thread* faz a conta |

## O caminho de uma compra

**Do mapa ao ingresso**

```fluxo
Abrir o mapa: GET /mapa
Reservar: POST /assentos/F1-1/reserva
Pagar: POST /assentos/F1-1/compra
O banco aprova a cobrança
O assento muda para vendido
Outra thread assina o ingresso
Todos com o mapa aberto veem a mudança
```

A reserva vale **cinco minutos**. Se a pessoa desistir, ninguém precisa limpar nada: a reserva vencida é tratada como cadeira livre.

## As pastas

```arvore
bilheteria/
├── package.json
├── Dockerfile
├── src/
│   ├── dominio/
│   │   └── assento.ts  # as regras
│   ├── aplicacao/
│   │   ├── portas.ts  # o que a regra precisa do mundo
│   │   └── bilheteria.ts  # reservar e comprar
│   ├── infra/  # banco, pagamento, mapa, threads
│   ├── http/
│   │   └── servidor.ts
│   ├── montar.ts  # encaixa as peças
│   └── main.ts  # liga
├── testes/
└── carga/  # mede antes e depois
```

O projeto usa `node:http`, `node:sqlite`, `node:worker_threads` e `node:test`. **Não há pacote para instalar.** Você precisa do Node.js 24 ou mais novo, que executa TypeScript direto quando os tipos podem ser simplesmente apagados.

```json package.json
{
  "name": "bilheteria",
  "private": true,
  "type": "module",
  "engines": { "node": ">=24" },
  "scripts": {
    "start": "node src/main.ts",
    "test": "node --test 'testes/*.test.ts'",
    "carga": "node carga/carga.ts"
  }
}
```

## Aonde queremos chegar

Montamos duas versões com as **mesmas regras**. A “ingênua” usa a primeira ideia que vem à cabeça. A “rápida” é a deste projeto. Medidas na mesma máquina, com cem pessoas ao mesmo tempo:

| Situação | Ingênua | Rápida |
| --- | --- | --- |
| Mapas entregues por segundo | cerca de 250 | cerca de 25.000 |
| Reservas por segundo | cerca de 2.300 | mais de 21.000 |
| Tempo que o servidor fica sem atender ninguém durante as compras (p99) | 2,3 s | 6 ms |

Os números mudam de máquina para máquina. [No artigo de desempenho](/conceitos/bilheteria-em-nodejs-desempenho) você roda a medição na sua.

> [!atencao] Leia na ordem
>
> Cada artigo resolve um perigo e mostra os arquivos inteiros. Copie todos para as pastas acima e, no fim, você terá o sistema funcionando.
