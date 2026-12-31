> [!definicao]
>
> O **`mongod`** é o programa servidor do MongoDB. Ele escuta a porta 27017, recebe pedidos, trabalha com os dados na memória e guarda tudo no disco.

> [!analogia] A cozinha do restaurante
>
> O garçom traz o pedido. O cozinheiro usa o que já está **na bancada**. Se falta algo, vai à despensa e traz. Antes de cozinhar, anota o pedido em um **caderno**: se a luz cair, ninguém esquece o que foi pedido.

```animacao
cozinha-do-restaurante-mongodb
```

## O caminho de um pedido

**Você pede uma ficha**

```fluxo
Seu programa envia o pedido pela rede, na porta 27017
O mongod confere quem você é e o que pode fazer
Ele escolhe o caminho: usar um índice ou ler tudo
Procura a ficha na memória
Se não está lá, busca no disco e deixa na memória
Devolve a ficha
```

Na segunda vez que alguém pede a mesma ficha, ela já está na bancada. Por isso a memória pesa tanto no desempenho.

## As peças

| Peça | O que faz | Na cozinha |
| --- | --- | --- |
| `mongod` | O servidor | A cozinha inteira |
| Memória (cache) | Onde estão os dados em uso | A bancada |
| Arquivos no disco | Onde tudo fica guardado | A despensa |
| *Journal* | Diário das escritas recentes | O caderno de pedidos |
| Índice | Atalho para achar fichas | A lista colada na porta da despensa |
| `mongosh` | Programa para digitar comandos | O balcão de pedidos |

Quem cuida de memória, disco e diário é o motor de armazenamento, chamado [WiredTiger](/conceitos/wiredtiger).

## Espiar o servidor

```js mongosh
const s = db.serverStatus()
print("versão:", s.version)
print("programa:", s.process)
print("motor:", s.storageEngine.name)
```

O resultado:

```text resposta
versão: 8.3.18
programa: mongod
motor: wiredTiger
```

## Uma máquina só não basta

Em produção, o normal é ter **três** servidores com a mesma informação: um [replica set](/conceitos/replica-set). Um recebe as escritas e os outros copiam. Se o primeiro cai, outro assume em segundos.

> [!nao] Confundir `mongod` com `mongosh`
>
> `mongod` é o servidor: fica ligado esperando. `mongosh` é o cliente: você abre, digita e fecha. Se o `mongosh` diz que não conseguiu conectar, quase sempre o `mongod` está desligado ou em outro endereço.

> [!atencao] E se a luz cair?
>
> As escritas vão primeiro para o diário. Ao religar, o `mongod` lê o diário e refaz o que faltou gravar. Os detalhes estão em [journal e checkpoints](/conceitos/journal-e-checkpoints).
