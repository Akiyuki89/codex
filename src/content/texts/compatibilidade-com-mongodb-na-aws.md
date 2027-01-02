> [!definicao]
>
> O **Amazon DocumentDB** é um banco de **documentos** da AWS que aceita os programas feitos para o **MongoDB**. Ele não é o MongoDB: a AWS escreveu outro motor que entende os mesmos comandos. Quase tudo funciona igual. O que interessa é o **quase**.

> [!analogia] O fogão que aceita as mesmas panelas
>
> Você troca o fogão a gás por um de **indução**. As panelas são as mesmas, a comida também. Mas uma ou outra panela **não esquenta**, porque o fogão novo funciona de outro jeito por dentro. Ninguém descobre isso no meio do jantar, se testar as panelas antes da mudança.

```animacao
fogao-de-inducao-aws
```

## Três caminhos para quem usa MongoDB

| Caminho | O que é | Quem cuida |
|---|---|---|
| **DocumentDB** | motor da AWS, com a API do MongoDB | a AWS |
| **MongoDB Atlas** | o MongoDB de verdade, da empresa que o faz, rodando na AWS | a MongoDB |
| **MongoDB no EC2** | você instala e opera | você |

O Atlas pode ser contratado pelo AWS Marketplace, e a cobrança vem na mesma fatura.

## Como ele é por dentro

Segue a ideia do [Aurora](/conceitos/como-o-aurora-guarda-os-dados): os servidores não guardam os dados. Quem guarda é um volume com seis cópias, em três [zonas](/conceitos/zonas-de-disponibilidade-na-aws).

| | DocumentDB |
|---|---|
| Versões da API | 3.6, 4.0, 5.0 e 8.0 |
| Tamanho do cluster | até 128 TiB; na versão 8.0, 256 TiB |
| Tamanho do documento | 16 MB, como no MongoDB |
| Réplicas de leitura | até 15 |
| Voltar no tempo | até 35 dias |
| Sem servidor | sim, de 0,5 a 256 DCU |
| São Paulo | sim |

Uma consequência boa: uma réplica nova fica pronta em minutos, porque não precisa copiar dados.

No modo sem servidor, o mínimo é meia **DCU**. Ele encolhe, mas **não desliga**.

## Conectar

```text a linha de conexão
mongodb://loja:SENHA@quitanda-docs.cluster-xxxx.sa-east-1.docdb.amazonaws.com:27017/
  ?tls=true&tlsCAFile=global-bundle.pem
  &replicaSet=rs0&readPreference=secondaryPreferred&retryWrites=false
```

(Ela é uma linha só; está quebrada para caber.) Dois pedaços costumam fazer falta:

- `tls=true` com o arquivo `global-bundle.pem`: a cifra vem **ligada**, e o certificado é da AWS. Baixe-o na página da documentação;
- `retryWrites=false`: o programa do MongoDB tenta de novo sozinho quando uma gravação falha, e os exemplos oficiais do DocumentDB desligam isso. A nova tentativa fica por sua conta.

E um terceiro, que não está na linha: o cluster só atende **dentro da VPC**.

## O que falta

Mesmo na versão 8.0, em janeiro de 2027, a documentação listava como **não aceitos**, entre outros:

| Falta | Para que serve no MongoDB |
|---|---|
| `$where`, `$accumulator` | rodar JavaScript dentro da consulta |
| `$densify`, `$fill` | preencher buracos em séries de tempo |
| coleções limitadas (*capped*) | guardar só os últimos registros |
| índice *hashed* | espalhar por uma conta sobre a chave |
| índice `2d` e buscas por `$center` e `$polygon` | mapas planos antigos |

A lista **encolhe** a cada versão: `$facet` e `$graphLookup`, que faltaram por anos, chegaram à 8.0. Leia a sua versão na [página de diferenças](https://docs.aws.amazon.com/documentdb/latest/developerguide/mongo-apis.html).

## Procurar no seu código antes de mudar

Este pequeno programa passa pelos arquivos e aponta o que não vai funcionar:

```py confere.py
import pathlib, re

FALTAM = {
    r"\$where\b": "JavaScript na consulta",
    r"\$accumulator\b": "JavaScript na agregação",
    r"\$densify\b|\$fill\b": "preenchimento de série",
    r"capped\s*:\s*true": "coleção limitada",
    r":\s*['\"]hashed['\"]": "índice hashed",
}

achados = 0
for arquivo in sorted(pathlib.Path("loja").rglob("*.js")):
    for n, linha in enumerate(arquivo.read_text().splitlines(), 1):
        for padrao, motivo in FALTAM.items():
            if re.search(padrao, linha):
                achados += 1
                print(f"{arquivo}:{n}  {motivo}\n    {linha.strip()}")
print(f"\n{achados} ponto(s) para reescrever")
```

```text saída em um projeto de exemplo
loja/pedidos.js:5  JavaScript na consulta
    db.collection("pedidos").find({ $where: "this.total < this.cheio" }).toArray();
loja/preparo.js:2  coleção limitada
    await db.createCollection("avisos", { capped: true, size: 1048576 });
loja/preparo.js:4  índice hashed
    await db.collection("visitas").createIndex({ sessao: "hashed" });

3 ponto(s) para reescrever
```

Cada um tem saída. O `$where` vira `$expr: { $lt: ["$total", "$cheio"] }`. A coleção limitada vira um índice com prazo (TTL). O índice `hashed` vira um comum.

O teste de verdade é outro: rodar **os seus testes** contra um cluster pequeno. Uma consulta pode ser aceita e ficar lenta, porque a forma de escolher os índices é outra. Aqui não rodamos um DocumentDB: o que está dito sobre ele vem da documentação.

## Migrar com a loja aberta

**Do MongoDB para o DocumentDB**

```fluxo
Conferir | procurar operadores que faltam e rodar os testes
Criar os índices | antes de copiar os dados
Copiar e seguir | o DMS copia tudo e continua levando as mudanças
Comparar | contar documentos e sortear alguns
Virar | trocar o endereço em um horário calmo
```

O **DMS** é o serviço de migração de bancos da AWS. Guarde o MongoDB antigo ligado por uns dias.

## Quando não usar

- **Você usa o que há de mais novo** no MongoDB. O Atlas recebe antes.
- **É um projeto novo** e documento não é exigência: compare com o [DynamoDB](/conceitos/documentdb-ou-dynamodb) e com uma coluna `jsonb` no PostgreSQL.
- **O projeto é minúsculo.** O cluster cobra por hora, mesmo parado. Veja a [página de preços](https://aws.amazon.com/documentdb/pricing/).

> [!atencao] "Compatível com 8.0" não quer dizer igual
>
> O número é o da **língua** que ele entende, e não o do programa que roda. Uma biblioteca que confere a versão e usa um recurso novo pode falhar só naquele caminho pouco usado, meses depois. Teste o relatório de fim de mês, e não só a tela de entrada.
