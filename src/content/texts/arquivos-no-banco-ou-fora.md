> [!definicao]
>
> Um **serviço de arquivos** (*object storage*), como o Amazon S3 ou o Cloudflare R2, guarda arquivos e os entrega por um endereço. O caminho mais comum é pôr o arquivo lá, e **só o endereço** no MongoDB.

> [!analogia] Guarda-volumes
>
> O balcão da loja é pequeno e disputado. A mala vai para o **guarda-volumes**, e no balcão fica só a **ficha com o número**. Ninguém atende clientes em cima de uma pilha de malas.

```animacao
guarda-volumes-mongodb
```

## Por que fora

| | No banco | Em um serviço de arquivos |
| --- | --- | --- |
| Preço por GB | Alto: é disco rápido, copiado em três servidores | Baixo |
| Memória | Cada foto lida ocupa o lugar de mil fichas | Não encosta no banco |
| Cópia de segurança | Cresce junto, e demora | Separada |
| Entrega perto da pessoa | Passa pelo seu servidor | Direto, com CDN |

## A ficha

```js mongosh
db.produtos.insertOne({
  _id: "caneca",
  nome: "Caneca",
  foto: { chave: "produtos/caneca/7f3a.webp", tipo: "image/webp", bytes: 48210, largura: 800, altura: 800 }
})
db.produtos.findOne({}, { foto: 1 })
```

O resultado:

```text resposta
{ acknowledged: true, insertedId: 'caneca' }
{
  _id: 'caneca',
  foto: {
    chave: 'produtos/caneca/7f3a.webp',
    tipo: 'image/webp',
    bytes: 48210,
    largura: 800,
    altura: 800
  }
}
```

Guarde a **chave** (o caminho), e não o endereço completo. O domínio muda, e aí seriam um milhão de fichas para corrigir.

Largura e altura ajudam a página a reservar o espaço certo antes de a foto chegar.

## O caminho do envio

**O arquivo não passa pelo seu servidor**

```fluxo
Navegador pede para enviar -> Servidor confere e devolve um endereço assinado -> Navegador envia direto -> Servidor grava a ficha
```

O **endereço assinado** vale por alguns minutos e para um arquivo só. Assim, 500 MB de vídeo não passam pela sua API.

## Dois lugares, duas falhas

Não há transação entre o banco e o serviço de arquivos. Escolha a ordem que deixa a falha **menos feia**:

```ramos
O que fazer primeiro?
Criar -> O arquivo, depois a ficha. Se falhar, sobra um arquivo que ninguém vê
Apagar -> A ficha, depois o arquivo. Se falhar, sobra um arquivo que ninguém vê
Trocar -> Envie com um nome novo, mude a ficha, apague o antigo
```

De vez em quando, uma tarefa lista os arquivos sem ficha e os apaga.

## As exceções

- **Muito pequeno**: um ícone de 2 KB, ou uma assinatura. Cabe na ficha, como binário.
- **Precisa andar junto**: um sistema instalado em um lugar só, com poucos arquivos, em que uma cópia única do banco resolve tudo. O [GridFS](/conceitos/gridfs) serve.
- **Regras de acesso idênticas** às do banco, sem outro serviço autorizado.

> [!nao] Foto em Base64 na ficha
>
> O texto fica um terço **maior** que o arquivo, e toda listagem de produtos carrega todas as fotos. É a causa clássica de "o MongoDB está lento".

> [!atencao] Já está no banco?
>
> Dá para mudar aos poucos: grave as novas fora, leia dos dois lugares e mova as antigas em lotes. É a mesma receita de [migrar sem parar](/conceitos/migrar-formato-sem-parar).
