> [!definicao]
>
> O **Firestore** é um banco de **documentos** sem servidor para configurar. Ele cresce sozinho, funciona até sem internet no celular e **avisa** os aplicativos quando um dado muda.

> [!analogia] Fichas em caixas
>
> Cada **documento** é uma ficha, com os campos que precisar. As fichas ficam em **caixas** com nome: as coleções. E há um detalhe mágico: dá para pedir "**me avise** quando alguém mexer nesta caixa".

```animacao
ficha-que-avisa
```

## Gravar e ler

```ts pedidos.ts
import { FieldValue, Firestore } from "@google-cloud/firestore";

const banco = new Firestore();

// cria, com um nome sorteado
const novo = await banco.collection("pedidos").add({
  cliente: "ana",
  situacao: "novo",
  itens: [{ produto: "camiseta", quantidade: 2 }],
  criadoEm: FieldValue.serverTimestamp(),
});

// baixa o estoque sem dois clientes levarem a última peça
const produto = banco.doc("produtos/camiseta");
await banco.runTransaction(async (t) => {
  const estoque = Number((await t.get(produto)).get("estoque") ?? 0); // lê primeiro
  if (estoque < 2) throw new Error("sem estoque");
  t.update(produto, { estoque: estoque - 2 }); // grava depois
});

// fica escutando
const parar = banco
  .collection("pedidos")
  .where("situacao", "==", "novo")
  .onSnapshot((resultado) => console.log(`${resultado.size} pedidos novos`));

console.log(novo.id);
parar();
```

## Modelar ao contrário

No banco relacional, evita-se repetir. Aqui, **repete-se de propósito** o que a tela mostra. O pedido leva o nome do cliente dentro dele, para a lista não precisar de uma leitura extra por linha.

| Guarde dentro do documento | Guarde em uma subcoleção |
| --- | --- |
| Poucos itens, lidos junto | Lista que cresce sem fim, como mensagens |

Um documento tem até **1 MiB** na edição Standard.

## Criar

```hcl firestore.tf
resource "google_firestore_database" "loja" {
  name             = "(default)"
  location_id      = "southamerica-east1" # não muda depois
  type             = "FIRESTORE_NATIVE"
  database_edition = "STANDARD"

  point_in_time_recovery_enablement = "POINT_IN_TIME_RECOVERY_ENABLED"
  delete_protection_state           = "DELETE_PROTECTION_ENABLED"
}

# filtro por um campo e ordem por outro pedem um índice composto
resource "google_firestore_index" "por_cliente" {
  database   = google_firestore_database.loja.name
  collection = "pedidos"

  fields {
    field_path = "cliente"
    order      = "ASCENDING"
  }
  fields {
    field_path = "criadoEm"
    order      = "DESCENDING"
  }
}

resource "google_firestore_backup_schedule" "diario" {
  database  = google_firestore_database.loja.name
  retention = "604800s" # 7 dias
  daily_recurrence {}
}
```

## As duas edições

| | Standard | Enterprise |
| --- | --- | --- |
| Índices | Cria sozinho, para cada campo | Você escolhe |
| Consulta | Simples, sempre com índice | Mais de 180 operações, até junções |
| Compatível com MongoDB | Não | **Sim** |
| Documento | Até 1 MiB | Até 16 MiB |

> [!atencao] Cobra por leitura, e não por consulta
>
> Uma tela que lista mil pedidos faz **mil leituras**. Aberta por cem pessoas, cem mil. Pagine, e use `count()` para contar, em vez de baixar tudo.

> [!atencao] Contador muito disputado
>
> Um documento atualizado muitas vezes por segundo começa a falhar por disputa. Para curtidas de um vídeo famoso, divida em dez contadores e some na leitura.

> [!nao] Regras abertas "só para testar"
>
> Se o aplicativo fala direto com o banco, `allow read, write: if true` publica **todos** os dados. Qualquer pessoa encontra o endereço no código do aplicativo. Escreva a regra antes da primeira tela.

> [!dominio]
>
> As bibliotecas de **servidor**, como a do exemplo, ignoram as regras de segurança e obedecem só ao IAM. As de aplicativo e navegador fazem o contrário. Um teste no servidor que passa não prova nada sobre as regras: teste-as com o emulador, fingindo ser cada tipo de usuário.
